import mongoose from "mongoose";
import Keys from "./Keys.js";


const connectDB = async () => {
  const mongoURI = Keys.MONGO_URI;
  try {
    await mongoose.connect(mongoURI);
    console.log("✅ Database mongodb connected");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

export default connectDB;