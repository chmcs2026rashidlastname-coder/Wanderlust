require("dotenv").config();

const mongoose = require("mongoose");
const Listing = require("./models/listing.js");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const geocodingClient = mbxGeocoding({
    accessToken: process.env.MAP_TOKEN
});

async function updateCoordinates() {

    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");

    console.log("Connected to MongoDB!");

    const allListings = await Listing.find({});

    console.log("Total listings:", allListings.length);

    let updated = 0;
    let skipped = 0;
    let failed = 0;

    for (let listing of allListings) {

        // Skip listings that already have valid coordinates
        if (
            listing.geometry &&
            Array.isArray(listing.geometry.coordinates) &&
            listing.geometry.coordinates.length === 2 &&
            listing.geometry.coordinates.every(Number.isFinite)
        ) {
            skipped++;
            continue;
        }

        try {

            const query = `${listing.location}, ${listing.country || ""}`;

            const response = await geocodingClient
                .forwardGeocode({
                    query: query,
                    limit: 1
                })
                .send();

            if (!response.body.features.length) {
                console.log("Location not found:", listing.location);
                failed++;
                continue;
            }

            const geometry = response.body.features[0].geometry;

            await Listing.updateOne(
                { _id: listing._id },
                { $set: { geometry: geometry } }
            );

            updated++;

            console.log("Updated:", listing.title);

        } catch (error) {

            console.log("Error:", listing.title, error.message);
            failed++;

        }
    }

    console.log("\nMigration completed!");
    console.log("Updated:", updated);
    console.log("Skipped:", skipped);
    console.log("Failed:", failed);

    await mongoose.connection.close();
}

updateCoordinates().catch(async (error) => {
    console.error("Migration error:", error);
    await mongoose.connection.close();
});