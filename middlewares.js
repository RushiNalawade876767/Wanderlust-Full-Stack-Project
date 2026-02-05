const Listing=require("./models/listing.js");
const Review=require("./models/review.js");
const{listingSchema , reviewSchema}=require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");
const wrapAsync = require("./utils/wrapAsync.js");
// module.exports.isLoggedIn= (req , res , next)=>{
//     if(!req.isAuthenticated()){
        
//         req.session.urlRedirect = req.orignalUrl;
//         req.flash("success" , "Please Login First");
//         return res.redirect(req.session.redirectUrl);

//     }
//     next();
// };

// module.exports.savedRedirectUrl = (req,res,next)=>{
//     if(req.session.redirectUrl){
//         res.locals.redirectUrl=req.session.redirectUrl;

//     }
//     next();
// }  

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl; // ✅ Fixed typo
        req.flash("error", "Please log in first"); // ✅ Better flash message type
        return res.redirect("/login"); // ✅ Redirect to login
    }
    next();
};

module.exports.savedRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl; // ✅ Clear after using
    }
    next();
};

module.exports.isOwner = async(req,res , next)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error" , "you are not the owner of listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};
module.exports.validateListing=(req,res,next)=>{
    let {error}=listingSchema.validate(req.body);
    
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400, errMsg);//when user does not pass any information
    }
    else{
        next();
    }
}


module.exports.validateReview = (req, res, next) => {
    // console.log("Validating review:", req.body); // Log to see if the review data is present
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();  // Ensure 'next' is called correctly
    }
};


module.exports.isReviewAuthor = async(req,res , next)=>{
    let {reviewId , id} = req.params;
    let review = await Review.findById(reviewId);
    if(!review.owner.equals(res.locals.currUser._id)){
        req.flash("error" , "you are not the owner of listing to delete a review");
        return res.redirect(`/reviews/${id}`);
    }
    next();
};



