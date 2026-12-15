"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import ProductForm from "@/components/products/ProductForm";
import PageHeader from "@/components/ui/PageHeader";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { productService } from "@/services";

export default function EditProductPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const router = useRouter();
  const { data, loading, error, reload } = useFetch(() => productService.get(id), id);

  useEffect(() => {
    if (!isAdmin) router.replace("/products");
  }, [isAdmin, router]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Edit product" subtitle={data.data.name} />
      <ProductForm product={data.data} onSave={(values) => productService.update(id, values)} submitLabel="Save changes" />
    </>
  );
}
