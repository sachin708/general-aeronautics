import { z } from "zod";

const productFields = {
  sku: z
    .string()
    .trim()
    .min(2, "SKU must be at least 2 characters")
    .max(40)
    .transform((value) => value.toUpperCase()),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  description: z.string().trim().max(500).optional().nullable(),
  category: z.string().trim().min(2, "Category is required").max(60),
  price: z.coerce.number().positive("Price must be greater than 0").max(10_000_000),
  quantity: z.coerce.number().int("Quantity must be a whole number").min(0, "Quantity cannot be negative"),
  lowStockThreshold: z.coerce.number().int().min(0).default(10),
};

export const createProductSchema = z.object(productFields);

// On update every field is optional, but at least one must be sent.
export const updateProductSchema = z
  .object(productFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Send at least one field to update");

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("Invalid id"),
});

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  lowStock: z.enum(["true", "false"]).optional(),
});
