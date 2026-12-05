const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const Review=require("./review.js")
const User=require("./user.js");

const ListingSchema=new Schema({
    title:{
        type:String,
        required:true

    },
    description:{
        type:String,
        required:true
    },
    image:{
        filename:String,
        url:String
    },
    price:Number,
    location:String,
    country:String,
    reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"Review",
        }

    ],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User",
    },
    geometry:{
        type:{
            type:String,
            enum:['Point'],
            required:true
        },
        coordinates:{
            type:[Number],
            required:true
        }
    },
    category: {
    type: String,
    enum: [
        "Trending",
        "Rooms",
        "Iconic cities",
        "Mountains",
        "Castle",
        "Amazing Pools",
        "Camping",
        "Farms",
        "Arctic",
        "Domes",
        "Boats"
    ],
    default: "Trending"
}
}

    
);
ListingSchema.post("findOneAndDelete",async (listing)=>{
    if(listing){
    await Review.deleteMany({_id:{$in:listing.reviews}});
    }
})
const Listing=mongoose.model("Listing",ListingSchema);
module.exports=Listing;