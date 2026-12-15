"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { ConfirmDialog } from "@/components/ui/Modal";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { Table, Td, Th } from "@/components/ui/Table";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useDebounce } from "@/hooks/useDebounce";
import { useFetch } from "@/hooks/useFetch";
import { formatMoney, isLowStock } from "@/lib/format";
import { productService } from "@/services";

function ProductsContent() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [lowStock, setLowStock] = useState(searchParams.get("lowStock") === "true");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search);

  const query = { page, limit: 8, search: debouncedSearch, category, lowStock: lowStock ? "true" : "" };
  const { data, loading, error, reload } = useFetch(() => productService.list(query), JSON.stringify(query));
  const { data: categoryData } = useFetch(productService.categories);

  // Any filter change goes back to page 1.
  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  async function confirmDelete() {
    setDeleting(true);
    try {
      await productService.remove(toDelete.id);
      toast.success("Product deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  const products = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Everything currently in stock."
        action={
          isAdmin && (
            <Button href="/products/new">
              <Icon name="plus" className="h-4 w-4" /> Add product
            </Button>
          )
        }
      />

      <Card>
        <div className="grid gap-4 border-b border-slate-100 p-5 sm:grid-cols-[1fr_200px_auto] sm:items-end">
          <Input label="Search" placeholder="Search by name or SKU" value={search} onChange={(e) => changeFilter(setSearch)(e.target.value)} />
          <Select label="Category" value={category} onChange={(e) => changeFilter(setCategory)(e.target.value)}>
            <option value="">All categories</option>
            {(categoryData?.data ?? []).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
          <label className="flex items-center gap-2 pb-3 text-sm font-medium text-slate-700">
            <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={lowStock} onChange={(e) => changeFilter(setLowStock)(e.target.checked)} />
            Low stock only
          </label>
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && products.length === 0 && (
          <EmptyState title="No products found" message="Try changing your search or filters." />
        )}

        {!loading && !error && products.length > 0 && (
          <Table>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>SKU</Th>
                <Th>Category</Th>
                <Th>Price</Th>
                <Th>Stock</Th>
                {isAdmin && <Th className="text-right">Actions</Th>}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/60">
                  <Td className="font-medium text-slate-900">{product.name}</Td>
                  <Td className="font-mono text-xs">{product.sku}</Td>
                  <Td>{product.category}</Td>
                  <Td>{formatMoney(product.price)}</Td>
                  <Td>
                    <Badge tone={product.quantity === 0 ? "red" : isLowStock(product) ? "yellow" : "green"}>
                      {product.quantity === 0 ? "Out of stock" : isLowStock(product) ? `Low · ${product.quantity}` : product.quantity}
                    </Badge>
                  </Td>
                  {isAdmin && (
                    <Td>
                      <div className="flex justify-end gap-1">
                        <Button href={`/products/${product.id}/edit`} variant="ghost" size="sm" aria-label="Edit">
                          <Icon name="edit" className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" aria-label="Delete" className="text-rose-600" onClick={() => setToDelete(product)}>
                          <Icon name="trash" className="h-4 w-4" />
                        </Button>
                      </div>
                    </Td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        <Pagination meta={data?.meta} onChange={setPage} />
      </Card>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete product?"
        message={`"${toDelete?.name}" will be removed permanently.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}

// useSearchParams needs a Suspense boundary.
export default function ProductsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ProductsContent />
    </Suspense>
  );
}
