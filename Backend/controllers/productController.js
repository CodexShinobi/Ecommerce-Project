import fs from "fs/promises";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js";

const badRequest = (res, message) =>
  res.status(400).json({ success: false, message });

const parseSizes = (value) => {
  try {
    const sizes = JSON.parse(value);
    return Array.isArray(sizes) && sizes.every((s) => typeof s === "string")
      ? sizes
      : [];
  } catch {
    return [];
  }
};

const addProduct = async (req, res) => {
  const files = Object.values(req.files || {}).flat();

  try {
    const { name, description, category, subCategory, bestseller } = req.body;
    const price = Number(req.body.price);
    const sizes = parseSizes(req.body.sizes);

    if (!name || !description || !category || !subCategory) {
      return badRequest(res, "Name, description and category are required.");
    }
    if (!(price > 0)) return badRequest(res, "Enter a price above zero.");
    if (sizes.length === 0) return badRequest(res, "Choose at least one size.");
    if (files.length === 0) return badRequest(res, "Add at least one image.");

    const image = await Promise.all(
      files.map(async (file) => {
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "image",
        });
        return result.secure_url;
      })
    );

    await productModel.create({
      name,
      description,
      category,
      subCategory,
      price,
      sizes,
      image,
      bestseller: bestseller === "true",
      date: Date.now(),
    });

    res.json({ success: true, message: "Product added" });
  } finally {
    await Promise.allSettled(files.map((file) => fs.unlink(file.path)));
  }
};

const listProducts = async (req, res) => {
  const products = await productModel.find({}).sort({ date: -1 }).lean();
  res.json({ success: true, products });
};

const removeProduct = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.body.id)) {
    return badRequest(res, "Unknown product.");
  }
  await productModel.findByIdAndDelete(req.body.id);
  res.json({ success: true, message: "Product removed" });
};

const singleProduct = async (req, res) => {
  const { productId } = req.body;
  if (!mongoose.isObjectIdOrHexString(productId)) {
    return badRequest(res, "Unknown product.");
  }
  const product = await productModel.findById(productId).lean();
  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found." });
  }
  res.json({ success: true, product });
};

export { listProducts, addProduct, removeProduct, singleProduct };
