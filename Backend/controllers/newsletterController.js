import validator from "validator";
import subscriberModel from "../models/subscriberModel.js";

const subscribe = async (req, res) => {
  const { email } = req.body;

  if (typeof email !== "string" || !validator.isEmail(email.trim())) {
    return res
      .status(400)
      .json({ success: false, message: "Please enter a valid email." });
  }

  try {
    await subscriberModel.create({ email: email.trim() });
  } catch (error) {
    // Already subscribed: same answer, so the form never reveals who signed up.
    if (error.code !== 11000) throw error;
  }

  res.json({ success: true, message: "You're on the list." });
};

export { subscribe };
