// Fills an EMPTY products collection with the bundled sample catalogue.
// Usage: npm run seed -- https://your-storefront-address
import "dotenv/config";
import fs from "fs/promises";
import mongoose from "mongoose";
import connectDB from "./config/mongodb.js";
import productModel from "./models/productModel.js";

const storefront = process.argv[2]?.replace(/\/$/, "");
if (!storefront || !/^https?:\/\//.test(storefront)) {
  console.error("Usage: npm run seed -- https://your-storefront-address");
  process.exit(1);
}

await connectDB();

if (await productModel.countDocuments()) {
  console.log("Products already exist, so nothing was changed.");
} else {
  const file = new URL("../frontend/src/data/catalog.json", import.meta.url);
  const catalog = JSON.parse(await fs.readFile(file, "utf8"));
  await productModel.insertMany(
    catalog.map(({ _id, image, ...product }) => ({
      ...product,
      image: image.map((path) => storefront + path),
    }))
  );
  console.log(`Added ${catalog.length} products.`);
}

await mongoose.disconnect();
