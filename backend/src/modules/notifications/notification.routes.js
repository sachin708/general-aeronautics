import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { idParamSchema } from "../products/product.validation.js";
import * as controller from "./notification.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", controller.list);
router.patch("/read-all", controller.markAllRead);
router.patch("/:id/read", validate({ params: idParamSchema }), controller.markRead);

export default router;
