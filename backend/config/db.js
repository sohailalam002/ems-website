import mongoose from "mongoose";

// Connect to MongoDB with retry logic
const connectDB = async (retryCount = 5) => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    
    if (retryCount > 0) {
      console.log(`🔄 Retrying connection in 5 seconds... (${retryCount} retries left)`);
      setTimeout(() => connectDB(retryCount - 1), 5000);
    } else {
      console.error("‼️ Max retries reached. Please ensure your local MongoDB service is running.");
      console.log("Tip: If the service won't start, I've initialized a local data directory for you.");
      // We don't exit here so the server can still provide health checks or allow code edits
    }
  }
};

export default connectDB;