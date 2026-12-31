import crypto from "crypto";
import mongoose from "mongoose";
import Stripe from "stripe";
import Razorpay from "razorpay";
import orderModel from "../models/orderModel.js";
import productModel from "../models/productModel.js";
import userModel from "../models/userModel.js";

const CURRENCY = "inr";
const DELIVERY_CHARGE = 50;
const MAX_QUANTITY = 10;
const ADDRESS_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "street",
  "city",
  "state",
  "zipcode",
  "country",
  "phone",
];
const STATUSES = [
  "Order Placed",
  "Packing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const httpError = (status, message) =>
  Object.assign(new Error(message), { status });

// Created on first use so a missing key only affects its own payment method.
let stripeClient;
const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw httpError(503, "Card payment is not available right now.");
  }
  return (stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY));
};

// RAZOR_PAY_SECRET is the older name used in existing .env files.
const razorpaySecret = () =>
  process.env.RAZORPAY_KEY_SECRET || process.env.RAZOR_PAY_SECRET;

let razorpayClient;
const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !razorpaySecret()) {
    throw httpError(503, "Razorpay is not available right now.");
  }
  return (razorpayClient ??= new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: razorpaySecret(),
  }));
};

const readAddress = (input) => {
  const address = {};
  for (const field of ADDRESS_FIELDS) {
    const value = input?.[field];
    if (typeof value !== "string" || !value.trim()) {
      throw httpError(400, "Please complete every delivery field.");
    }
    address[field] = value.trim().slice(0, 200);
  }
  return address;
};

// Names and prices always come from the database, never from the browser.
const buildOrder = async (req, paymentMethod) => {
  const { items, address } = req.body;

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw httpError(400, "Your cart is empty.");
  }

  const ids = items.map((item) => String(item?._id));
  if (!ids.every((id) => mongoose.isObjectIdOrHexString(id))) {
    throw httpError(400, "Your cart contains an unknown product.");
  }

  const products = await productModel
    .find({ _id: mongoose.trusted({ $in: ids }) })
    .lean();
  const byId = new Map(products.map((product) => [String(product._id), product]));

  const lines = items.map(({ _id, size, quantity }) => {
    const product = byId.get(String(_id));
    if (!product || !product.sizes.includes(size)) {
      throw httpError(400, "An item in your cart is no longer available.");
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw httpError(400, `Choose between 1 and ${MAX_QUANTITY} of each item.`);
    }
    return {
      _id: String(product._id),
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      quantity,
    };
  });

  const subtotal = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0
  );

  return new orderModel({
    userId: req.userId,
    items: lines,
    amount: subtotal + DELIVERY_CHARGE,
    address: readAddress(address),
    paymentMethod,
    payment: false,
    date: Date.now(),
  });
};

const clearCart = (userId) =>
  userModel.updateOne({ _id: userId }, { $set: { cartData: {} } });

const toMinorUnits = (amount) => Math.round(amount * 100);

const placeOrder = async (req, res) => {
  const order = await buildOrder(req, "COD");
  await order.save();
  await clearCart(req.userId);
  res.json({ success: true, message: "Order placed" });
};

const placeOrderStripe = async (req, res) => {
  const stripe = getStripe();
  const order = await buildOrder(req, "Stripe");
  const origin = process.env.FRONTEND_URL || req.headers.origin;

  const lineItem = (name, price, quantity) => ({
    price_data: {
      currency: CURRENCY,
      product_data: { name },
      unit_amount: toMinorUnits(price),
    },
    quantity,
  });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${origin}/verify?success=true&orderId=${order._id}`,
    cancel_url: `${origin}/verify?success=false&orderId=${order._id}`,
    line_items: [
      ...order.items.map((item) =>
        lineItem(item.name, item.price, item.quantity)
      ),
      lineItem("Delivery", DELIVERY_CHARGE, 1),
    ],
  });

  order.paymentRef = session.id;
  await order.save();
  res.json({ success: true, session_url: session.url });
};

const verifyStripe = async (req, res) => {
  const { orderId } = req.body;
  if (typeof orderId !== "string" || !mongoose.isObjectIdOrHexString(orderId)) {
    throw httpError(400, "Unknown order.");
  }

  const order = await orderModel.findOne({
    _id: orderId,
    userId: req.userId,
    paymentMethod: "Stripe",
  });
  if (!order?.paymentRef) throw httpError(404, "Order not found.");

  if (!order.payment) {
    // Stripe is the only source of truth; the URL parameters are not.
    const session = await getStripe().checkout.sessions.retrieve(
      order.paymentRef
    );

    if (session.payment_status !== "paid") {
      return res.json({
        success: false,
        message: "Payment was not completed. Your cart is unchanged.",
      });
    }

    order.payment = true;
    await order.save();
    await clearCart(req.userId);
  }

  res.json({ success: true });
};

const placeOrderRazorpay = async (req, res) => {
  const razorpay = getRazorpay();
  const order = await buildOrder(req, "Razorpay");

  const payment = await razorpay.orders.create({
    amount: toMinorUnits(order.amount),
    currency: CURRENCY.toUpperCase(),
    receipt: String(order._id),
  });

  order.paymentRef = payment.id;
  await order.save();
  res.json({ success: true, order: payment });
};

const verifyRazorpay = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;
  const secret = razorpaySecret();
  if (!secret) throw httpError(503, "Razorpay is not available right now.");

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest();
  const received = Buffer.from(String(razorpay_signature), "hex");

  if (
    received.length !== expected.length ||
    !crypto.timingSafeEqual(received, expected)
  ) {
    throw httpError(400, "Payment could not be verified.");
  }

  const order = await orderModel.findOneAndUpdate(
    {
      paymentRef: String(razorpay_order_id),
      userId: req.userId,
      paymentMethod: "Razorpay",
    },
    { $set: { payment: true } }
  );
  if (!order) throw httpError(404, "Order not found.");

  await clearCart(req.userId);
  res.json({ success: true });
};

const userOrders = async (req, res) => {
  const orders = await orderModel
    .find({ userId: req.userId })
    .sort({ date: -1 })
    .lean();
  res.json({ success: true, orders });
};

const allOrders = async (req, res) => {
  const orders = await orderModel.find({}).sort({ date: -1 }).lean();
  res.json({ success: true, orders });
};

const updateStatus = async (req, res) => {
  const { orderId, status } = req.body;
  if (!mongoose.isObjectIdOrHexString(orderId) || !STATUSES.includes(status)) {
    throw httpError(400, "Invalid order or status.");
  }

  const order = await orderModel.findByIdAndUpdate(orderId, { status });
  if (!order) throw httpError(404, "Order not found.");
  res.json({ success: true, message: "Order status updated" });
};

export {
  placeOrder,
  placeOrderStripe,
  verifyStripe,
  placeOrderRazorpay,
  verifyRazorpay,
  userOrders,
  allOrders,
  updateStatus,
};
