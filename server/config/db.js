import mongoose from "mongoose"


const connectDB = async()=>{
    try {        
        const conn = await mongoose.connect(process.env.Mongo_URI);
        console.log("DB connected Successfully");
        
    } catch (error) {
        console.error("Failed to connect DB");
        // throw error;              //server doesnot start if mongoDB is unavialable.
    }
};

export default connectDB;