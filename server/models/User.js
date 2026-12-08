import mongoose from "mongoose";

const userSchema =new mongoose.Schema({
   Name:{
    type:string,
    required:true
   },
   Email 
})