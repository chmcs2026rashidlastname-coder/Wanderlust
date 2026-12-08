const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.4.4"]);
require("dotenv").config({ path: "../.env" });
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const dbUrl = process.env.MONGO_URL; // Make sure this key name matches your .env file
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

async function main() {
  await mongoose.connect(dbUrl);
  console.log("connected to MongoDB Atlas");
}

const initDB = async () => {
  await main();

  // Finds an existing user in your Atlas DB so 'owner' links properly
  const user = await User.findOne({});
  if (!user) {
    console.log("No user found in Atlas! Sign up one user on your website first, then re-run this.");
    await mongoose.connection.close();
    return;
  }

  await Listing.deleteMany({});

  const listingsWithGeometry = await Promise.all(
    initData.data.map(async (obj) => {
      const response = await geocodingClient
        .forwardGeocode({
          query: `${obj.location}, ${obj.country}`,
          limit: 1,
        })
        .send();

      const geometry = response.body.features.length
        ? response.body.features[0].geometry
        : { type: "Point", coordinates: [0, 0] };

      return {
        ...obj,
        owner: user._id,
        geometry,
      };
    })
  );

  await Listing.insertMany(listingsWithGeometry);
  console.log("data was initialized in MongoDB Atlas");
  await mongoose.connection.close();
};

initDB().catch((err) => {
  console.error(err);
  mongoose.connection.close();
});