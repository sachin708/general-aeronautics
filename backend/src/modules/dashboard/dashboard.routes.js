import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import * as controller from "./dashboard.controller.js";

const router = Router();

router.get("/summary", authenticate, controller.summary);

export default router;
