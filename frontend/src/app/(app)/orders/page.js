"use client";

import { useState } from "react";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Modal, { ConfirmDialog } from "@/components/ui/Modal";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/context/ToastContext";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, formatMoney } from "@/lib/format";
import { orderService } from "@/services";

const filters = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function OrdersPage() {
  const toast = useToast();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [toCancel, setToCancel] = useState(null);
  const [working, setWorking] = useState(false);

  const query = { page, limit: 8, status };
  const { data, loading, error, reload } = useFetch(() => orderService.list(query), JSON.stringify(query));
  const orders = data?.data ?? [];

  // Runs an order action, then shows the result and refreshes the list.
  async function runAction(action, successMessage) {
    setWorking(true);
    try {
      await action();
      toast.success(successMessage);
      setToCancel(null);
      setViewing(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setWorking(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Complete history of every order."
        action={
          <Button href="/orders/new">
            <Icon name="plus" className="h-4 w-4" /> New order
          </Button>
        }
      />

      <Card>
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => {
                setStatus(filter.value);
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                status === filter.value ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {loading && <LoadingState />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && orders.length === 0 && (
          <EmptyState title="No orders yet" message="Orders you place will appear here." action={<Button href="/orders/new">Create an order</Button>} />
        )}

        {!loading && !error && orders.length > 0 && (
          <Table>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th>Customer</Th>
                <Th>Date</Th>
                <Th>Total</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/60">
                  <Td className="font-mono text-xs font-semibold text-slate-900">{order.orderNumber}</Td>
                  <Td>{order.customerName}</Td>
                  <Td>{formatDate(order.createdAt)}</Td>
                  <Td className="font-medium">{formatMoney(order.totalAmount)}</Td>
                  <Td>
                    <OrderStatusBadge status={order.status} />
                  </Td>
                  <Td>
                    <div className="flex justify-end">
                      <Button variant="secondary" size="sm" onClick={() => setViewing(order)}>
                        View
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        <Pagination meta={data?.meta} onChange={setPage} />
      </Card>

      <Modal open={Boolean(viewing)} title={viewing?.orderNumber} onClose={() => setViewing(null)}>
        {viewing && (
          <>
            <div className="mb-4 flex items-center justify-between text-sm text-slate-600">
              <span>
                {viewing.customerName}
                {viewing.customerEmail && ` · ${viewing.customerEmail}`}
              </span>
              <OrderStatusBadge status={viewing.status} />
            </div>

            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100 text-sm">
              {viewing.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between px-4 py-3">
                  <span>
                    <span className="font-medium text-slate-900">{item.product.name}</span>
                    <span className="ml-2 text-slate-500">
                      {item.quantity} × {formatMoney(item.unitPrice)}
                    </span>
                  </span>
                  <span className="font-medium">{formatMoney(item.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
              <span>Total</span>
              <span>{formatMoney(viewing.totalAmount)}</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Placed by {viewing.createdBy.name} on {formatDate(viewing.createdAt)}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setViewing(null)}>
                Close
              </Button>
              {viewing.status === "PENDING" && (
                <>
                  <Button variant="danger" onClick={() => setToCancel(viewing)}>
                    Cancel order
                  </Button>
                  <Button loading={working} onClick={() => runAction(() => orderService.complete(viewing.id), "Order completed")}>
                    Mark completed
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancel this order?"
        message="The reserved stock will be added back to inventory."
        confirmLabel="Cancel order"
        loading={working}
        onConfirm={() => runAction(() => orderService.cancel(toCancel.id), "Order cancelled, stock restored")}
        onClose={() => setToCancel(null)}
      />
    </>
  );
}
