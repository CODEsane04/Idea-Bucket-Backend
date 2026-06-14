console.log("1");

const express = require("express");
console.log("2");

const app = express();

const cors = require("cors");
console.log("3");

const mongoose = require("mongoose");
console.log("4");

require("dotenv").config();
console.log("5");

const { clerkMiddleware } = require("@clerk/express");
console.log("6");

const userRoutes = require("./routes/userRoutes");
console.log("7");

const PORT = 8000;
const mongo_uri = process.env.MONGO_URI;

//middlewares
app.use(cors({
origin: "http://localhost:5173",
credentials: true,
}));

app.use(express.json());
app.use(clerkMiddleware());

app.use('/api/ideas', userRoutes);

//check


//Connect to DB & start the server
mongoose.connect(mongo_uri)
    .then(()=> {
        console.log("conected to mongo DB");
        app.listen(PORT, ()=> {
            console.log(`connectd to port : ${PORT}`);
        })
    })
    .catch((err)=> {
        console.log("error conecting mongo db", err);
    })