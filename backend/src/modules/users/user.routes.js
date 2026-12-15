import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { idParamSchema } from "../products/product.validation.js";
import * as controller from "./user.controller.js";
import { updateRoleSchema } from "./user.validation.js";

const router = Router();

// Admin only: managing who can do what.
router.use(authenticate, authorize("ADMIN"));

router.get("/", controller.list);
router.patch("/:id/role", validate({ params: idParamSchema, body: updateRoleSchema }), controller.changeRole);

export default router;
