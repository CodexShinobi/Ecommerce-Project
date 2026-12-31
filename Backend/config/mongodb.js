import mongoose from "mongoose";

// Wraps operator objects such as { "$ne": null } that arrive in user input.
mongoose.set("sanitizeFilter", true);

let pending = null;

// A URI that already carries options (".../?appName=x") has always used the
// database named in that URI, so its data stays where it is. Set MONGODB_DB to
// choose one explicitly.
const databaseName = () =>
  process.env.MONGODB_DB ||
  (process.env.MONGODB_URI?.includes("?") ? undefined : "e-commerce");

// Reuses one connection across requests and retries after a failed attempt.
const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve();

  pending ??= mongoose
    .connect(process.env.MONGODB_URI, {
      dbName: databaseName(),
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => console.log("DB connected"))
    .finally(() => {
      pending = null;
    });

  return pending;
};

export default connectDB;
