const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync");
const ExpressError = require("../utils/ExpressError.js");
const { reviewSchema } = require("../schema.js");
const Listing = require("../models/listing");
const Review = require("../models/review.js");
const {isLoggedIn ,validateReview, isReviewAuthor}=require("../middlewares.js")

const reviewControllers=require("../controllers/review.js");











//REVIEW ROUTE

router.post("/" ,isLoggedIn, validateReview ,wrapAsync (reviewControllers.CreateReview));

//Delete Review Route

router.delete("/:reviewId" ,isLoggedIn,isReviewAuthor, wrapAsync(reviewControllers.destroyReview));

module.exports = router;