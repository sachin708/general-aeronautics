"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { Table, Td, Th } from "@/components/ui/Table";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import { formatMoney } from "@/lib/format";
import { dashboardService } from "@/services";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(dashboardService.summary);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const summary = data.data;

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(" ")[0]}`} subtitle="Here is what is happening in the warehouse today." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total products" value={summary.totalProducts} icon="box" />
        <StatCard label="Total orders" value={summary.totalOrders} icon="list" />
        <StatCard label="Pending orders" value={summary.pendingOrders} icon="cart" tone="amber" />
        <StatCard label="Completed orders" value={summary.completedOrders} icon="check" tone="green" />
        <StatCard label="Low-stock products" value={summary.lowStockProducts.length} icon="alert" tone="rose" />
        <StatCard label="Total revenue" value={formatMoney(summary.totalRevenue)} icon="money" tone="green" />
      </div>

      <Card
        title="Low-stock products"
        className="mt-8"
        action={
          <Button href="/products?lowStock=true" variant="ghost" size="sm">
            View all
          </Button>
        }
      >
        {summary.lowStockProducts.length === 0 ? (
          <EmptyState title="Everything is well stocked" message="Products show up here when they reach their low-stock level." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>SKU</Th>
                <Th>Category</Th>
                <Th>In stock</Th>
              </tr>
            </thead>
            <tbody>
              {summary.lowStockProducts.map((product) => (
                <tr key={product.id}>
                  <Td className="font-medium text-slate-900">{product.name}</Td>
                  <Td className="font-mono text-xs">{product.sku}</Td>
                  <Td>{product.category}</Td>
                  <Td>
                    <Badge tone={product.quantity === 0 ? "red" : "yellow"}>
                      {product.quantity} left (limit {product.lowStockThreshold})
                    </Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
