if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}
console.log(process.env.SECRET);



const express= require("express");
const app= express();
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js")
const ejsMate=require("ejs-mate");
const path=require("path");
const Listing=require("./models/listing.js");
const Review=require("./models/review.js");
const{listingSchema , reviewSchema}=require("./schema.js");
const listingsRouter = require("./routes/listing.js")
const reviewsRouter = require("./routes/review.js");
const usersRouter = require("./routes/user.js");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash")
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");




app.engine('ejs' , ejsMate);
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")));


const dbURL = process.env.ATLAS_DB; // Use the correct environment variable name
if (!dbURL) {
    console.error("Error: ATLAS_DB environment variable is not set or invalid.");
    process.exit(1); // Exit the application if the database URL is missing
}
console.log("MongoDB URL:", dbURL); // Log the MongoDB URL for debugging

if (!process.env.SESSION_SECRET) {
    console.error("Error: SESSION_SECRET environment variable is not set.");
    process.exit(1); // Exit the application if the session secret is missing
}





    
main().then((res)=>{console.log("connexted to database");

}).catch((err)=>{console.log(err)});


app.listen(8080 , ()=>{
    console.log("port is listening");
})
// app.get("/",(req,res)=>{
//     res.send("working");
// });
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(express.json());  // For parsing application/json (optional, for APIs)

async function main() {
    await mongoose.connect(dbURL, {
        serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds if no connection
        tls: true, // Ensures a secure connection
    });
    
}

const store = MongoStore.create({
    mongoUrl: dbURL, // Ensure this is the correct MongoDB connection string
    crypto: {
        secret: process.env.SESSION_SECRET
    },
    touchAfter: 24 * 3600,
});

store.on("error",(err)=>{
    console.log("error in mongo session store",err);
})




const sessionOptions = {
    store,
    secret:process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{

        expires:Date.now()+ 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly:true,
    }
};


app.use(session(sessionOptions));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());//one user in one session opening different tabs user will get login once

// use static authenticate method of model in LocalStrategy
passport.use(new LocalStrategy(User.authenticate()));

// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());




app.use((req,res , next)=>{
    res.locals.success = req.flash("success");
    res.locals.currUser = req.user;
    res.locals.error = req.flash("error");
    next();
});

// app.get("/demouser" , async(req,res)=>{
//     let fakeUser = new User({
//         email:"student@gmail.com",
//         username: "sigma-student",

//     });
//     let registeredUser = await User.register(fakeUser , "helloworld");
//     res.send(registeredUser);
// });



app.use((err,req,res,next)=>{
    
    let{statusCode=500 , message="something went wrong"}=err;
    res.status(statusCode).render("listings/error.ejs" , {message,err});

});


app.get("/", (req, res) => {
    res.redirect("/listings"); // Redirects homepage to /listings
});

app.use("/listings" , listingsRouter);
app.use("/listings/:id/reviews" , reviewsRouter);
app.use("/" , usersRouter);

app.all("*",(req,res,next)=>{
    next(new ExpressError(404,"page not found"));
});












