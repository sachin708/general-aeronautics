import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.coerce.number().int().positive("Invalid product"),
  quantity: z.coerce.number().int("Quantity must be a whole number").min(1, "Quantity must be at least 1"),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name must be at least 2 characters").max(100),
  customerEmail: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  items: z.array(orderItemSchema).min(1, "Add at least one product").max(50),
});

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(["PENDING", "COMPLETED", "CANCELLED"]).optional(),
});
