import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import connectDB from "./config/db.js";

dotenv.config();

const checkUsers = async () => {
  await connectDB();
  const users = await User.find({}, { name: 1, email: 1, role: 1 });
  console.log("Current Users in DB:");
  console.table(users.map(u => ({ name: u.name, email: u.email, role: u.role })));
  process.exit();
};

checkUsers();
