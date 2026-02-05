const express= require("express");
const router =  express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { savedRedirectUrl } = require("../middlewares.js");
const userControllers = require("../controllers/user.js");


router.route("/signup")

.get( userControllers.renderSignupform)
.post( wrapAsync( userControllers.signup));
   
router.
   route("/login" )
   .get(userControllers.renderLoginPage)

   .post(  savedRedirectUrl ,
    
    passport.authenticate("local" ,  {
    failureRedirect:"/login",
    failureFlash:true,

}),
userControllers.loginUser),  



router.get("/logout", userControllers.logoutUser);

module.exports = router;