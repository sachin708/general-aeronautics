import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { idParamSchema } from "../products/product.validation.js";
import * as controller from "./order.controller.js";
import { createOrderSchema, listOrdersQuerySchema } from "./order.validation.js";

const router = Router();

router.use(authenticate);

router.post("/", validate({ body: createOrderSchema }), controller.create);
router.get("/", validate({ query: listOrdersQuerySchema }), controller.list);
router.get("/:id", validate({ params: idParamSchema }), controller.getOne);
router.patch("/:id/complete", validate({ params: idParamSchema }), controller.complete);
router.patch("/:id/cancel", validate({ params: idParamSchema }), controller.cancel);

export default router;
