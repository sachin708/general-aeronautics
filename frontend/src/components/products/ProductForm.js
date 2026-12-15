"use client";

import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Field";
import FormError from "@/components/ui/FormError";
import { useToast } from "@/context/ToastContext";
import { useForm } from "@/hooks/useForm";

const emptyProduct = {
  sku: "",
  name: "",
  category: "",
  description: "",
  price: "",
  quantity: "",
  lowStockThreshold: "10",
};

function validate(v) {
  const errors = {};
  if (v.sku.trim().length < 2) errors.sku = "SKU is required";
  if (v.name.trim().length < 2) errors.name = "Name is required";
  if (v.category.trim().length < 2) errors.category = "Category is required";
  if (!(Number(v.price) > 0)) errors.price = "Price must be greater than 0";
  if (!Number.isInteger(Number(v.quantity)) || v.quantity === "" || Number(v.quantity) < 0) {
    errors.quantity = "Enter a whole number, 0 or more";
  }
  if (!Number.isInteger(Number(v.lowStockThreshold)) || Number(v.lowStockThreshold) < 0) {
    errors.lowStockThreshold = "Enter a whole number, 0 or more";
  }
  return errors;
}

// Used by both "Add product" and "Edit product". `onSave` receives the cleaned payload.
export default function ProductForm({ product, onSave, submitLabel }) {
  const router = useRouter();
  const toast = useToast();

  const form = useForm({
    initialValues: product
      ? { ...emptyProduct, ...product, description: product.description ?? "", price: String(product.price) }
      : emptyProduct,
    validate,
    onSubmit: async (v) => {
      await onSave({
        sku: v.sku,
        name: v.name,
        category: v.category,
        description: v.description || null,
        price: Number(v.price),
        quantity: Number(v.quantity),
        lowStockThreshold: Number(v.lowStockThreshold),
      });
      toast.success("Product saved");
      router.push("/products");
    },
  });

  const { values, errors, handleChange } = form;

  return (
    <Card className="mx-auto max-w-2xl">
      <form onSubmit={form.handleSubmit} className="space-y-5 p-6" noValidate>
        <FormError message={form.formError} />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="SKU" name="sku" placeholder="LAP-001" value={values.sku} onChange={handleChange} error={errors.sku} hint="Must be unique" />
          <Input label="Category" name="category" placeholder="Electronics" value={values.category} onChange={handleChange} error={errors.category} />
        </div>

        <Input label="Product name" name="name" placeholder="Business Laptop 14&quot;" value={values.name} onChange={handleChange} error={errors.name} />
        <Textarea label="Description (optional)" name="description" value={values.description} onChange={handleChange} error={errors.description} />

        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Price (USD)" name="price" type="number" step="0.01" min="0" value={values.price} onChange={handleChange} error={errors.price} />
          <Input label="Quantity" name="quantity" type="number" min="0" value={values.quantity} onChange={handleChange} error={errors.quantity} />
          <Input label="Low-stock level" name="lowStockThreshold" type="number" min="0" value={values.lowStockThreshold} onChange={handleChange} error={errors.lowStockThreshold} hint="Alert when stock drops below this" />
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Button variant="secondary" href="/products">
            Cancel
          </Button>
          <Button type="submit" loading={form.submitting}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
