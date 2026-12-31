import crypto from "crypto";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const isText = (...values) =>
  values.every((value) => typeof value === "string" && value.trim());

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!isText(email, password)) {
    return fail(res, 400, "Email and password are required.");
  }

  const user = await userModel.findOne({ email: email.trim() });
  const isMatch = user && (await bcrypt.compare(password, user.password));

  if (!isMatch) return fail(res, 401, "Email or password is incorrect.");

  res.json({ success: true, token: createToken(user._id) });
};

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!isText(name, email, password)) {
    return fail(res, 400, "All fields are required.");
  }
  if (!validator.isEmail(email.trim())) {
    return fail(res, 400, "Please enter a valid email.");
  }
  if (password.length < 8) {
    return fail(res, 400, "Use a password with at least 8 characters.");
  }

  try {
    const user = await userModel.create({
      name: name.trim().slice(0, 100),
      email: email.trim(),
      password: await bcrypt.hash(password, 10),
    });
    res.json({ success: true, token: createToken(user._id) });
  } catch (error) {
    if (error.code !== 11000) throw error;
    fail(res, 409, "An account with this email already exists.");
  }
};

const sameText = (a, b) => {
  const hash = (value) => crypto.createHash("sha256").update(value).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
};

const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  const { ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET } = process.env;

  const isAdmin =
    ADMIN_EMAIL &&
    ADMIN_PASSWORD &&
    isText(email, password) &&
    sameText(email, ADMIN_EMAIL) &&
    sameText(password, ADMIN_PASSWORD);

  if (!isAdmin) return fail(res, 401, "Invalid admin credentials.");

  res.json({
    success: true,
    token: jwt.sign({ role: "admin", email }, JWT_SECRET, { expiresIn: "12h" }),
  });
};

export { loginUser, registerUser, adminLogin };
