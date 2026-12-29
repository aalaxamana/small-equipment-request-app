import { Badge } from "@/components/ui/badge"

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  returned: "bg-blue-100 text-blue-800",
  cancelled: "bg-gray-200 text-gray-700",
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge className={`uppercase font-bold ${statusColors[status] ?? ""}`}>
      {status}
    </Badge>
  )
}