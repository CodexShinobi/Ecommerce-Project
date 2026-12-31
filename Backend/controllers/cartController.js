import mongoose from "mongoose";
import userModel from "../models/userModel.js";

const MAX_QUANTITY = 10;

const isValidLine = (itemId, size) =>
  typeof itemId === "string" &&
  mongoose.isObjectIdOrHexString(itemId) &&
  typeof size === "string" &&
  /^[\w -]{1,12}$/.test(size);

const isValidQuantity = (quantity) =>
  Number.isInteger(quantity) && quantity >= 0 && quantity <= MAX_QUANTITY;

const badRequest = (res) =>
  res.status(400).json({ success: false, message: "Invalid cart item." });

const addToCart = async (req, res) => {
  const { itemId, size } = req.body;
  if (!isValidLine(itemId, size)) return badRequest(res);

  const user = await userModel.findById(req.userId);
  if (!user) return badRequest(res);

  const current = user.cartData?.[itemId]?.[size] || 0;
  await userModel.updateOne(
    { _id: req.userId },
    {
      $set: {
        [`cartData.${itemId}.${size}`]: Math.min(current + 1, MAX_QUANTITY),
      },
    }
  );

  res.json({ success: true, message: "Added to cart" });
};

const updateCart = async (req, res) => {
  const { itemId, size, quantity } = req.body;
  if (!isValidLine(itemId, size) || !isValidQuantity(quantity)) {
    return badRequest(res);
  }

  const field = `cartData.${itemId}.${size}`;
  await userModel.updateOne(
    { _id: req.userId },
    quantity === 0 ? { $unset: { [field]: "" } } : { $set: { [field]: quantity } }
  );

  res.json({ success: true, message: "Cart updated" });
};

// Combines the cart built before logging in with the one saved on the account.
const mergeCart = async (req, res) => {
  const user = await userModel.findById(req.userId);
  if (!user) return badRequest(res);

  const cartData = structuredClone(user.cartData || {});

  for (const [itemId, sizes] of Object.entries(req.body.cartData || {})) {
    for (const [size, quantity] of Object.entries(sizes || {})) {
      if (!isValidLine(itemId, size) || !isValidQuantity(quantity)) continue;
      cartData[itemId] ??= {};
      cartData[itemId][size] = Math.max(cartData[itemId][size] || 0, quantity);
    }
  }

  await userModel.updateOne({ _id: req.userId }, { $set: { cartData } });
  res.json({ success: true, cartData });
};

const getUserCart = async (req, res) => {
  const user = await userModel.findById(req.userId);
  if (!user) return badRequest(res);
  res.json({ success: true, cartData: user.cartData || {} });
};

export { addToCart, updateCart, mergeCart, getUserCart };
