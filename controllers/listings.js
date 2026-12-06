const Listing=require("../models/listing.js");
const mbxGeocoding=require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient=mbxGeocoding({accessToken:mapToken})
module.exports.index = async (req, res) => {

    let { search } = req.query;

    let filter = {};

    if (search && search.trim() !== "") {

        filter = {
            $or: [
                { location: { $regex: search, $options: "i" } },
                { country: { $regex: search, $options: "i" } },
                { title: { $regex: search, $options: "i" } }
            ]
        };

    }

    const allListings = await Listing.find(filter);

    res.render("./listings/index.ejs", {
        allListings,
        search
    });

};

module.exports.createform=(req,res)=>{
    res.render("./listings/create.ejs");
}

module.exports.create=async (req,res)=>{
    let response=await geocodingClient
    .forwardGeocode({
        query:req.body.listing.location,
        limit:1
    }).send()

    let url=req.file.path;
    
    let filename=req.file.filename;
   const newListing= new Listing(req.body.listing);
   newListing.owner=req.user._id;
   newListing.image={url,filename};
   if (!response.body.features.length) {
    req.flash("error", "Location not found!");
    return res.redirect("/listings/new");
}

newListing.geometry = response.body.features[0].geometry;
   // console.log(listing);
   let savedListing=await newListing.save();
   req.flash("success","New Listing Created*");
   res.redirect("/listings");
}

module.exports.editform=async(req,res)=>{
        let {id}=req.params;

    const list=await Listing.findById(id);
    let originalurl=list.image.url;
    originalurl=originalurl.replace("/uploads","/uploads/w_250");
    res.render("./listings/edit.ejs",{list,originalurl});
}

module.exports.edit=async(req,res)=>{
    const{id}=req.params;
  let listing= await Listing.findByIdAndUpdate(id,{...req.body.Listing});
  if(typeof req.file !=="undefined"){
  let url=req.file.path;
  let filename=req.file.filename;
  listing.image={url,filename};
  await listing.save();
  }

   req.flash("success","Updated Successfully*");
    res.redirect("/listings");  
}

module.exports.deletes=async(req,res)=>{
    let{id}=req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Deleted Successfully*");
    res.redirect("/listings");
}

module.exports.show= async (req,res)=>{
const {id}=req.params;
const list= await Listing.findById(id).populate({path:"reviews",populate:{path:"author",},}).populate("owner");
if(!list){
    req.flash("error","The page you are trying to look does not exists*")
    res.redirect("/listings");
}
else{
res.render("./listings/find.ejs",{list});
};
}