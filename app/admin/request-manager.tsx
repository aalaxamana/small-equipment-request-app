
"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { approveRequest, rejectRequest, returnRequest } from "../service/requests"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { StatusBadge } from "../components/status-badge"
import { Search, ClipboardList, Eye, Check, X, RotateCcw, Package, CalendarDays, User, FileText } from "lucide-react"

const statuses = ["pending", "approved", "rejected", "returned", "cancelled", "all"]

type Req = {
  id: number
  quantity: number
  date_needed: string
  reason: string
  status: string
  admin_note: string | null
  equipment: { name: string } | null
  profiles: { name: string } | null
}

export function RequestManager({ requests }: { requests: Req[] }) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("pending")
  const [selected, setSelected] = useState<Req | null>(null)
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  const filtered = requests.filter((r) =>
    (status === "all" || r.status === status) &&
    `${r.profiles?.name ?? ""} ${r.equipment?.name ?? ""}`.toLowerCase().includes(search.toLowerCase())
  )

  function close() {
    setSelected(null)
    setError("")
  }

  function run(action: () => Promise<void>, failMessage: string) {
    setError("")
    startTransition(async () => {
      try {
        await action()
        close()
        router.refresh()
      } catch {
        setError(failMessage)
      }
    })
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Section header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2.5">
            <ClipboardList className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Equipment Requests</h2>
            <p className="text-xs text-slate-500">Review and manage employee requests.</p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
          {requests.filter((r) => r.status === "pending").length} Pending
        </span>
      </div>

      <div className="space-y-4 p-5">
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search employee or equipment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-slate-200 pl-9"
          />
        </div>

        {/* Status filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {statuses.map((s) => {
            const count = s === "all" ? requests.length : requests.filter((r) => r.status === s).length
            return (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors ${
                  status === s ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {s}
                <span className={`rounded-md px-1.5 py-0.5 text-xs ${
                  status === s ? "bg-white/20 text-white" : "bg-white text-slate-500"
                }`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Equipment</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50/80">
                  <TableCell className="font-medium text-slate-800">{r.profiles?.name ?? "Unknown"}</TableCell>
                  <TableCell className="text-slate-600">{r.equipment?.name ?? "Removed item"}</TableCell>
                  <TableCell className="text-slate-600">{r.quantity}</TableCell>
                  <TableCell><StatusBadge status={r.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" className="h-8 gap-2" onClick={() => setSelected(r)}>
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <ClipboardList className="h-8 w-8 text-slate-300" />
                      <p className="font-medium text-slate-600">No requests found</p>
                      <p className="text-xs text-slate-400">Try changing your search or status filter.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-xs text-slate-400">Showing {filtered.length} of {requests.length} requests</p>
      </div>

      {/* Request details */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && close()}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Request Details</DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-5">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
                <div>
                  <p className="text-xs text-slate-500">Request #{selected.id}</p>
                  <h3 className="mt-1 font-semibold text-slate-900">{selected.equipment?.name ?? "Removed item"}</h3>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <User className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Employee</p>
                    <p className="text-sm font-medium text-slate-800">{selected.profiles?.name ?? "Unknown"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Package className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Quantity</p>
                    <p className="text-sm font-medium text-slate-800">{selected.quantity}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Date needed</p>
                    <p className="text-sm font-medium text-slate-800">{selected.date_needed}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <FileText className="h-4 w-4" />
                  Reason for request
                </p>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">
                  {selected.reason}
                </div>
              </div>

              {selected.admin_note && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-700">Admin note</p>
                  <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{selected.admin_note}</div>
                </div>
              )}

              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

              {selected.status === "pending" && (
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <p className="text-sm font-semibold text-slate-700">Review this request</p>
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    disabled={pending}
                    onClick={() => run(
                      () => approveRequest(selected.id),
                      "Could not approve. There may not be enough stock."
                    )}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Approve Request
                  </Button>
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const formData = new FormData(e.currentTarget)
                      run(() => rejectRequest(selected.id, formData), "Could not reject the request.")
                    }}
                  >
                    <Textarea name="admin_note" placeholder="Provide a reason for rejecting this request..." required />
                    <Button type="submit" variant="destructive" className="w-full" disabled={pending}>
                      <X className="mr-2 h-4 w-4" />
                      Reject Request
                    </Button>
                  </form>
                </div>
              )}

              {selected.status === "approved" && (
                <div className="border-t border-slate-100 pt-4">
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={pending}
                    onClick={() => run(() => returnRequest(selected.id), "Could not mark as returned.")}
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Mark as Returned
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
