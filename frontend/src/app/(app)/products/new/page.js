"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import ProductForm from "@/components/products/ProductForm";
import PageHeader from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { productService } from "@/services";

export default function NewProductPage() {
  const { isAdmin } = useAuth();
  const router = useRouter();

  // Only admins may add products (the API enforces this too).
  useEffect(() => {
    if (!isAdmin) router.replace("/products");
  }, [isAdmin, router]);

  return (
    <>
      <PageHeader title="Add product" subtitle="Add a new item to the inventory." />
      <ProductForm onSave={productService.create} submitLabel="Create product" />
    </>
  );
}
