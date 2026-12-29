
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Users, Eye, CalendarDays, ClipboardList, Package } from "lucide-react"

type Employee = {
  id: string
  name: string
  created_at: string
}

type Req = {
  id: number
  user_id: string
  quantity: number
  status: string
  equipment: { name: string } | null
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-red-50 text-red-700 ring-red-600/20",
  returned: "bg-blue-50 text-blue-700 ring-blue-600/20",
  cancelled: "bg-slate-100 text-slate-600 ring-slate-500/20",
}

export function EmployeeList({ employees, requests }: { employees: Employee[]; requests: Req[] }) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Employee | null>(null)

  const filtered = employees.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()))
  const history = requests.filter((r) => r.user_id === selected?.id)
  const activeCount = history.filter((r) => r.status === "approved").length

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 p-5">
        <div className="rounded-lg bg-violet-50 p-2.5">
          <Users className="h-5 w-5 text-violet-600" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-900">Employees</h2>
          <p className="text-xs text-slate-500">View registered employees and their request history.</p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search employee name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-slate-200 pl-9"
          />
        </div>

        {/* Employee table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Requests</TableHead>
                <TableHead>Active equipment</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => {
                const employeeRequests = requests.filter((r) => r.user_id === e.id)
                const active = employeeRequests.filter((r) => r.status === "approved").length

                return (
                  <TableRow key={e.id} className="hover:bg-slate-50/80">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-sm font-semibold text-violet-700">
                          {e.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800">{e.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">{employeeRequests.length}</TableCell>
                    <TableCell>
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                        {active} active
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" className="h-8 gap-2" onClick={() => setSelected(e)}>
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-28 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-8 w-8 text-slate-300" />
                      <p className="text-sm font-medium text-slate-600">No employees found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-xs text-slate-400">Showing {filtered.length} of {employees.length} employees</p>
      </div>

      {/* Employee details */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Employee Details</DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-lg font-bold text-violet-700">
                  {selected.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{selected.name}</h3>
                  <p className="text-xs text-slate-500">Employee</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xl font-bold text-slate-900">{history.length}</p>
                  <p className="text-xs text-slate-500">Requests</p>
                </div>
                <div className="rounded-lg bg-blue-50 p-3">
                  <p className="text-xl font-bold text-blue-700">{activeCount}</p>
                  <p className="text-xs text-blue-700">Active</p>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3">
                  <p className="text-xl font-bold text-emerald-700">
                    {history.filter((r) => r.status === "returned").length}
                  </p>
                  <p className="text-xs text-emerald-700">Returned</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                <span className="text-slate-500">Joined:</span>
                <span className="font-medium text-slate-700">
                  {new Date(selected.created_at).toLocaleDateString("en-PH", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-slate-500" />
                  <h3 className="text-sm font-semibold text-slate-800">Request History</h3>
                </div>

                {history.length === 0 ? (
                  <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
                    This employee has not submitted any requests yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {history.map((r) => (
                      <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-lg bg-slate-100 p-2">
                            <Package className="h-4 w-4 text-slate-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-800">
                              {r.equipment?.name ?? "Removed item"}
                            </p>
                            <p className="text-xs text-slate-400">Quantity: {r.quantity}</p>
                          </div>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                          statusStyles[r.status] ?? statusStyles.cancelled
                        }`}>
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
