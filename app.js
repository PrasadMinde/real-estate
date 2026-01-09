const express=require("express");
const cors=require("cors");

const authRouter=require("./routes/authRoute");
const app=express();

//MIDDLEWARES
app.use(express.urlencoded({extended: true}));
app.use(cors());
app.use(express.json());

//TEST ROUTE(TEMPERORY)
app.use("/api/auth", authRouter)
app.get("/",(req,res)=>{
    res.send("The sample flat backend is running")
});

module.exports=app;