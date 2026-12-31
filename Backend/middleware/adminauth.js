import jwt from "jsonwebtoken";

const adminAuth = (req, res, next) => {
  try {
    const { role, email } = jwt.verify(
      req.headers.token,
      process.env.JWT_SECRET
    );
    if (role !== "admin" || email !== process.env.ADMIN_EMAIL) {
      throw new Error("Not an admin token");
    }
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized. Please log in again." });
  }
  next();
};

export default adminAuth;
