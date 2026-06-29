import mongoose from "mongoose";
//mongoose is a library that gives mongodb a structure/schema
export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);  //it opens one persistant connection using ATLAS connection string
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1); //if fails we exit immediately rather than limping along broken
  }
};
