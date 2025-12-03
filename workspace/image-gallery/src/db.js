import mongoose from "mongoose";

const mongodb_uri = process.env.MONGODB_URI;
const options = { dbName: process.env.DB_NAME };

export async function connectDB() {
  
    await mongoose.connect(mongodb_uri, options);
}