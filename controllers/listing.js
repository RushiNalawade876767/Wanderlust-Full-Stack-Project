const Listing=require("../models/listing.js");

module.exports.index=async (req,res)=>{
    
        const allListings=await Listing.find({});
        
        res.render("listings/index.ejs",{allListings});
}


module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new.ejs")

}

module.exports.showListing= async (req,res)=>{
    let {id}=req.params;
   const listing =await  Listing.findById(id)
   .populate({
    path:"reviews",
    populate: {
        path:"author",
    },
    })
   .populate("owner");
   
    res.render("listings/show.ejs",{listing});
};

module.exports.createnewListing=async (req,res)=>{
    
   let url = req.file.path;
   let filename = req.file.filename;
    
    
    const listing1= new Listing (req.body.listing);
    listing1.owner= req.user._id;
    listing1.image = {url , filename};
    await listing1.save();
    req.flash("success" , "New Listing Created");

    res.redirect("/listings");
};

module.exports.renderEditForm=async(req,res)=>{
    
    let {id}=req.params;
    const listing =await  Listing.findById(id);
   
    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    
    let orignalImg = listing.image.url;
    orignalImg= orignalImg.replace("/upload" , "/upload/w_250 ")
    

    res.render("listings/edit.ejs",{listing , orignalImg});
    };

module.exports.updateListing=async(req,res)=>{
    

    let {id}=req.params;
   let listing= await Listing.findByIdAndUpdate(id,{...req.body.listing});
   if(typeof req.file!=="undefined"){
   let url = req.file.path;
   let filename = req.file.filename;
    listing.image = {url , filename};
    await listing.save();
   }

    req.flash("success" , "New Listing Updated");

    res.redirect(`/listings/${id}`);
    };
module.exports.destroyListing=async(req,res)=>{
    let {id}=req.params;
   let deletedListing= await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success" , " Listing Deleted");
    res.redirect("/listings");
    };