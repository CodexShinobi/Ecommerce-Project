import jwt from "jsonwebtoken";

const authUser = (req, res, next) => {
  try {
    const { id } = jwt.verify(req.headers.token, process.env.JWT_SECRET);
    if (!id) throw new Error("Not a customer token");
    req.userId = id;
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Please log in again." });
  }
  next();
};

export default authUser;
