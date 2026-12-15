import Badge from "@/components/ui/Badge";

const statuses = {
  PENDING: { tone: "yellow", label: "Pending" },
  COMPLETED: { tone: "green", label: "Completed" },
  CANCELLED: { tone: "red", label: "Cancelled" },
};

export default function OrderStatusBadge({ status }) {
  const { tone, label } = statuses[status];
  return <Badge tone={tone}>{label}</Badge>;
}
