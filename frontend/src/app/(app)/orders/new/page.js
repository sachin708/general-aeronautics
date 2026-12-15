"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import FormError from "@/components/ui/FormError";
import Icon from "@/components/ui/Icon";
import PageHeader from "@/components/ui/PageHeader";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useToast } from "@/context/ToastContext";
import { useFetch } from "@/hooks/useFetch";
import { formatMoney } from "@/lib/format";
import { orderService, productService } from "@/services";

const emptyLine = { productId: "", quantity: "1" };

export default function NewOrderPage() {
  const router = useRouter();
  const toast = useToast();

  // Large limit so every product can be picked from the dropdown.
  const { data, loading, error, reload } = useFetch(() => productService.list({ limit: 100 }));

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [lines, setLines] = useState([{ ...emptyLine }]);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const products = data.data;
  const findProduct = (id) => products.find((p) => p.id === Number(id));

  const updateLine = (index, changes) =>
    setLines((current) => current.map((line, i) => (i === index ? { ...line, ...changes } : line)));
  const removeLine = (index) => setLines((current) => current.filter((_, i) => i !== index));

  const lineTotal = (line) => {
    const product = findProduct(line.productId);
    return product ? Number(product.price) * (Number(line.quantity) || 0) : 0;
  };
  const orderTotal = lines.reduce((sum, line) => sum + lineTotal(line), 0);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (customerName.trim().length < 2) return setFormError("Enter the customer's name");
    if (lines.some((line) => !line.productId)) return setFormError("Choose a product for every row");
    if (lines.some((line) => !(Number(line.quantity) >= 1))) return setFormError("Quantities must be 1 or more");

    setSubmitting(true);
    try {
      await orderService.create({
        customerName,
        customerEmail,
        items: lines.map((line) => ({ productId: Number(line.productId), quantity: Number(line.quantity) })),
      });
      toast.success("Order placed");
      router.push("/orders");
    } catch (err) {
      // e.g. "Insufficient stock for ..." from the server
      setFormError(err.message);
      reload(); // refresh stock levels shown in the dropdown
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader title="Create order" subtitle="Stock is checked and reserved when you place the order." />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card title="Customer">
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <Input label="Customer name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Acme Corp" />
              <Input label="Email (optional)" type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="buyer@acme.com" />
            </div>
          </Card>

          <Card
            title="Items"
            action={
              <Button type="button" variant="secondary" size="sm" onClick={() => setLines([...lines, { ...emptyLine }])}>
                <Icon name="plus" className="h-4 w-4" /> Add item
              </Button>
            }
          >
            <div className="space-y-4 p-5">
              {lines.map((line, index) => {
                const product = findProduct(line.productId);
                return (
                  <div key={index} className="grid items-end gap-3 sm:grid-cols-[1fr_100px_100px_auto]">
                    <Select label={index === 0 ? "Product" : undefined} value={line.productId} onChange={(e) => updateLine(index, { productId: e.target.value })}>
                      <option value="">Select a product</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                          {p.name} ({p.quantity === 0 ? "out of stock" : `${p.quantity} in stock`})
                        </option>
                      ))}
                    </Select>
                    <Input label={index === 0 ? "Qty" : undefined} type="number" min="1" max={product?.quantity} value={line.quantity} onChange={(e) => updateLine(index, { quantity: e.target.value })} />
                    <p className="pb-3 text-right text-sm font-medium text-slate-700">{formatMoney(lineTotal(line))}</p>
                    <Button type="button" variant="ghost" size="sm" className="mb-1 text-rose-600" disabled={lines.length === 1} onClick={() => removeLine(index)} aria-label="Remove item">
                      <Icon name="x" className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card title="Summary" className="h-fit">
          <div className="space-y-4 p-5">
            <FormError message={formError} />
            <div className="flex justify-between text-sm text-slate-600">
              <span>Items</span>
              <span>{lines.filter((l) => l.productId).length}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-4 text-lg font-bold text-slate-900">
              <span>Total</span>
              <span>{formatMoney(orderTotal)}</span>
            </div>
            <Button type="submit" loading={submitting} className="w-full">
              Place order
            </Button>
          </div>
        </Card>
      </form>
    </>
  );
}
