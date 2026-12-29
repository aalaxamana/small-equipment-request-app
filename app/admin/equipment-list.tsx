
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Package, Eye, Users, Boxes } from "lucide-react"

type Item = {
  id: number
  name: string
  category: string | null
  total_quantity: number
}

type Req = {
  id: number
  equipment_id: number
  user_id: string
  quantity: number
  status: string
  profiles: { name: string } | null
}

export function EquipmentList({ equipment, requests }: { equipment: Item[]; requests: Req[] }) {
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Item | null>(null)

  const filtered = equipment.filter((e) =>
    `${e.name} ${e.category ?? ""}`.toLowerCase().includes(search.toLowerCase())
  )

  const held = (id: number) => requests.filter((r) => r.equipment_id === id && r.status === "approved")
  const sum = (rows: Req[]) => rows.reduce((total, r) => total + r.quantity, 0)
  const selectedHeld = selected ? held(selected.id) : []
  const holders = new Map<string, { name: string; quantity: number }>()

  for (const r of selectedHeld) {
    const current = holders.get(r.user_id)
    holders.set(r.user_id, {
      name: r.profiles?.name ?? "Unknown",
      quantity: (current?.quantity ?? 0) + r.quantity,
    })
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 p-5">
        <div className="rounded-lg bg-blue-50 p-2.5">
          <Package className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h2 className="font-semibold text-slate-900">Equipment Inventory</h2>
          <p className="text-xs text-slate-500">Monitor equipment availability and usage.</p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search equipment or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-slate-200 pl-9"
          />
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Equipment</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Available stock</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((e) => {
                const total = sum(held(e.id))
                const available = e.total_quantity - total
                const percentage = e.total_quantity > 0 ? (available / e.total_quantity) * 100 : 0

                return (
                  <TableRow key={e.id} className="hover:bg-slate-50/80">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-slate-100 p-2">
                          <Package className="h-4 w-4 text-slate-500" />
                        </div>
                        <span className="font-medium text-slate-800">{e.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-500">{e.category ?? "Uncategorized"}</TableCell>
                    <TableCell>
                      <div className="min-w-32 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-700">{available} / {e.total_quantity}</span>
                          <span className={available === 0 ? "text-red-600" : "text-emerald-600"}>
                            {available === 0 ? "Out of stock" : "Available"}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${available === 0 ? "bg-red-500" : "bg-emerald-500"}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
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
                      <Boxes className="h-8 w-8 text-slate-300" />
                      <p className="text-sm font-medium text-slate-600">No equipment found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-xs text-slate-400">Showing {filtered.length} of {equipment.length} equipment items</p>
      </div>

      {/* Equipment details */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Equipment Details</DialogTitle>
          </DialogHeader>

          {selected && (() => {
            const total = sum(held(selected.id))
            const available = selected.total_quantity - total
            const percentage = selected.total_quantity > 0 ? (available / selected.total_quantity) * 100 : 0

            return (
              <div className="space-y-5">
                <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-4">
                  <div className="rounded-xl bg-blue-50 p-3">
                    <Package className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{selected.name}</h3>
                    <p className="text-sm text-slate-500">{selected.category ?? "Uncategorized"}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xl font-bold text-slate-900">{selected.total_quantity}</p>
                    <p className="text-xs text-slate-500">Total</p>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-3">
                    <p className="text-xl font-bold text-emerald-700">{available}</p>
                    <p className="text-xs text-emerald-700">Available</p>
                  </div>
                  <div className="rounded-lg bg-blue-50 p-3">
                    <p className="text-xl font-bold text-blue-700">{total}</p>
                    <p className="text-xs text-blue-700">Allocated</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">Available inventory</span>
                    <span className="text-slate-500">{Math.round(percentage)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${percentage}%` }} />
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-slate-500" />
                    <h3 className="text-sm font-semibold text-slate-800">Currently held by</h3>
                  </div>

                  {holders.size === 0 ? (
                    <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">
                      No employees currently hold this equipment.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {[...holders].map(([id, h]) => (
                        <div key={id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                          <span className="text-sm font-medium text-slate-700">{h.name}</span>
                          <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                            × {h.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>
    </section>
  )
}
