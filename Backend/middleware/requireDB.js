import connectDB from "../config/mongodb.js";

// Answers quickly with a clear message instead of hanging when MongoDB is down.
const requireDB = async (req, res, next) => {
  try {
    await connectDB();
  } catch (error) {
    console.error("MongoDB unavailable:", error.message);
    return res.status(503).json({
      success: false,
      message: "The store is temporarily unavailable. Please try again soon.",
    });
  }
  next();
};

export default requireDB;
