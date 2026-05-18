import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import connectDB from "./config/db.js";

dotenv.config();

const fixAdmin = async () => {
  await connectDB();
  const res = await User.findOneAndUpdate(
    { email: "admin@gmail.com" },
    { role: "admin", name: "System Admin" },
    { new: true }
  );
  
  if (res) {
    console.log("Successfully updated admin@gmail.com to role: 'admin'");
  } else {
    console.log("User admin@gmail.com not found. Creating fresh admin...");
    await User.create({
      name: "System Admin",
      email: "admin@gmail.com",
      password: "admin123",
      role: "admin"
    });
    console.log("Admin created.");
  }
  process.exit();
};

fixAdmin();
