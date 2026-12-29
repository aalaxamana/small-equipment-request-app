
"use client"

import { useState, useTransition } from "react"
import { cancelRequest } from "../service/requests"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StatusBadge } from "../components/status-badge"
import {
  ClipboardList,
  Eye,
  Package,
  CalendarDays,
  FileText,
  XCircle,
  Hash,
  MessageSquareText,
} from "lucide-react"

export type RequestRow = {
  id: number
  quantity: number
  date_needed: string
  reason: string
  status: string
  admin_note: string | null
  equipment: { name: string } | null
}

export function RequestList({ requests }: { requests: RequestRow[] }) {
  const [selected, setSelected] = useState<RequestRow | null>(null)
  const [pending, startTransition] = useTransition()

  function handleCancel(id: number) {
    startTransition(async () => {
      await cancelRequest(id)
      setSelected(null)
    })
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-2.5">
            <ClipboardList className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">
              My Requests
            </h2>
            <p className="text-xs text-slate-500">
              View and track your equipment requests.
            </p>
          </div>
        </div>

        <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
          {requests.length} total requests
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow className="border-slate-100 hover:bg-slate-50/80">
              <TableHead className="h-11 pl-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Equipment
              </TableHead>
              <TableHead className="h-11 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Date needed
              </TableHead>
              <TableHead className="h-11 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </TableHead>
              <TableHead className="h-11 pr-6 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {requests.map((r) => (
              <TableRow
                key={r.id}
                className="border-slate-100 transition-colors hover:bg-slate-50/70"
              >
                <TableCell className="py-4 pl-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                      <Package className="h-4 w-4 text-slate-500" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">
                        {r.equipment?.name ?? "Removed item"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Request #{r.id}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-sm text-slate-600">
                  {r.date_needed}
                </TableCell>

                <TableCell>
                  <StatusBadge status={r.status} />
                </TableCell>

                <TableCell className="pr-6 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-2 border-slate-200 text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                    onClick={() => setSelected(r)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View details
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {requests.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="h-52 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="rounded-2xl bg-slate-100 p-4">
                      <ClipboardList className="h-7 w-7 text-slate-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700">
                        No requests yet
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Your equipment requests will appear here once submitted.
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-3">
        <p className="text-xs text-slate-400">
          Showing {requests.length} requests
        </p>
      </div>

      {/* Request Details Dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto border-slate-200 p-0 sm:max-w-lg">

          <DialogHeader className="border-b border-slate-100 px-6 py-5">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
              Equipment request
            </p>
            <DialogTitle className="text-xl font-bold text-slate-900">
              Request Details
            </DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-6 p-6">

              {/* Request summary */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-white p-2.5 shadow-sm">
                    <Package className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      Request #{selected.id}
                    </p>
                    <h3 className="mt-1 truncate font-semibold text-slate-900">
                      {selected.equipment?.name ?? "Removed item"}
                    </h3>
                  </div>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              {/* Request information */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
                    <Hash className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="text-xs text-slate-500">Quantity</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {selected.quantity}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
                    <CalendarDays className="h-4 w-4 text-indigo-600" />
                  </div>
                  <p className="text-xs text-slate-500">Date needed</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {selected.date_needed}
                  </p>
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <FileText className="h-4 w-4 text-slate-400" />
                  Reason for request
                </p>
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-600">
                  {selected.reason}
                </div>
              </div>

              {/* Admin note */}
              {selected.admin_note && (
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <MessageSquareText className="h-4 w-4 text-slate-400" />
                    Administrator note
                  </p>
                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-sm leading-relaxed text-slate-600">
                    {selected.admin_note}
                  </div>
                </div>
              )}

              {/* Cancel */}
              {selected.status === "pending" && (
                <div className="border-t border-slate-100 pt-5">
                  <Button
                    variant="destructive"
                    className="w-full"
                    disabled={pending}
                    onClick={() => handleCancel(selected.id)}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    {pending ? "Cancelling..." : "Cancel request"}
                  </Button>
                  <p className="mt-2 text-center text-xs text-slate-400">
                    You can cancel this request while it is pending.
                  </p>
                </div>
              )}

            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
