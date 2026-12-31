import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import requireDB from "./middleware/requireDB.js";
import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import newsletterRouter from "./routes/newsletterRoute.js";

const app = express();
const port = process.env.PORT || 4000;

connectDB().catch((error) =>
  console.error("MongoDB unavailable:", error.message)
);
connectCloudinary();

// One proxy hop on Vercel, so rate limits see the visitor's address.
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// Set CORS_ORIGINS (comma separated) to accept only your own sites.
const origins = process.env.CORS_ORIGINS?.split(",").map((o) => o.trim());
app.use(cors({ origin: origins || "*" }));

app.use(express.json({ limit: "100kb" }));
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

app.get("/", (req, res) => {
  res.send("api working");
});

app.use("/api", requireDB);
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/newsletter", newsletterRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Not found" });
});

// Express 5 forwards rejected async handlers here. Internal details stay in
// the log; the visitor sees a message only when it was written for them.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  const status =
    error.status || (error.code === "LIMIT_FILE_SIZE" ? 400 : 500);
  if (status >= 500) console.error(error);

  res.status(status).json({
    success: false,
    message:
      status === 500
        ? "Something went wrong. Please try again."
        : error.message,
  });
});

if (!process.env.VERCEL) {
  app.listen(port, () => console.log("Server started on port " + port));
}

export default app;
