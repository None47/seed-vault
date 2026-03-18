import { Badge } from "@/components/ui/Badge";

export function OrderStatusBadge({ status }: { status: string }) {
  const tone = status === "DELIVERED" ? "success" : status === "CANCELLED" ? "danger" : status === "DISPATCHED" ? "warning" : "default";
  return <Badge tone={tone}>{status}</Badge>;
}
