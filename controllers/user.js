const User = require("../models/user.js");

module.exports.renderSignupform =  (req,res)=>{
    res.render("users/signup.ejs");
};

module.exports.signup=async(req,res)=>{
    try{
     let  {username , email , password} = req.body;
     const newUser = new User({email , username});
     const registeredUser = await User.register(newUser , password);
     console.log(registeredUser);
     
    
    req.login(registeredUser , (err)=>{
     if(err){
     return next(err);
     }
     req.flash("success" , "Welcome to Wanderlust ");
     res.redirect("/listings");
 
    })}
    catch(e){
        req.flash("error" , e.message);
        res.redirect("/signup");
    
       }
    };

    module.exports.renderLoginPage =  (req,res)=>{
        res.render("users/login.ejs");
    };

    module.exports.loginUser= async(req,res)=>{

   
        if (!req.user) {
            req.flash("error", "Login failed. Try again.");
            return res.redirect("/login");
        }
    
        req.flash("success" , "welcome back"  );
        
        res.redirect(res.locals.redirectUrl || "/listings");
    
    
    };
     
    module.exports.logoutUser=  (req,res,next)=>{
        req.logout((err)=>{
            if(err){
                return next(err);
    
            }
            req.flash("success" , "you are logged out!");
            res.redirect("/listings");
    
        });
    
    };
    