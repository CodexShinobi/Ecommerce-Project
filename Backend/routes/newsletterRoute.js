import express from "express";
import { subscribe } from "../controllers/newsletterController.js";
import { formLimiter } from "../middleware/rateLimit.js";

const newsletterRouter = express.Router();

newsletterRouter.post("/", formLimiter, subscribe);

export default newsletterRouter;
