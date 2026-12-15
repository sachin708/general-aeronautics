import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./product.controller.js";
import {
  createProductSchema,
  idParamSchema,
  listProductsQuerySchema,
  updateProductSchema,
} from "./product.validation.js";

const router = Router();

router.use(authenticate);

// Everyone logged in can read
router.get("/", validate({ query: listProductsQuerySchema }), controller.list);
router.get("/categories", controller.categories);
router.get("/:id", validate({ params: idParamSchema }), controller.getOne);

// Only admins can change the catalogue
router.post("/", authorize("ADMIN"), validate({ body: createProductSchema }), controller.create);
router.put(
  "/:id",
  authorize("ADMIN"),
  validate({ params: idParamSchema, body: updateProductSchema }),
  controller.update
);
router.delete("/:id", authorize("ADMIN"), validate({ params: idParamSchema }), controller.remove);

export default router;
