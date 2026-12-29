
"use client"

import { useState, useTransition } from "react"
import { createRequest } from "../service/requests"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import {
  PackagePlus,
  Package,
  CalendarDays,
  FileText,
  Layers,
} from "lucide-react"

export function NewRequestDialog({
  equipment,
}: {
  equipment: { id: number; name: string }[]
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setError("")
    startTransition(async () => {
      try {
        await createRequest(formData)
        setOpen(false)
      } catch {
        setError("Could not submit your request. Try again.")
      }
    })
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="h-10 gap-2 bg-blue-600 px-4 font-medium shadow-sm hover:bg-blue-700"
      >
        <PackagePlus className="h-4 w-4" />
        New request
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-lg">

          {/* Dialog Header */}
          <DialogHeader className="border-b border-slate-100 bg-slate-50/70 px-6 py-5">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
              <PackagePlus className="h-5 w-5 text-blue-600" />
            </div>

            <DialogTitle className="text-xl font-bold tracking-tight text-slate-900">
              Request equipment
            </DialogTitle>

            <p className="text-sm text-slate-500">
              Fill in the details below to request equipment for your needs.
            </p>
          </DialogHeader>

          {/* Form */}
          <form onSubmit={handleSubmit} className="grid gap-5 p-6">

            {/* Equipment */}
            <div className="grid gap-2">
              <Label
                htmlFor="equipment_id"
                className="text-sm font-semibold text-slate-700"
              >
                Equipment
              </Label>

              <div className="relative">
                <Package className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <NativeSelect
                  id="equipment_id"
                  name="equipment_id"
                  required
                  className="h-11 pl-10"
                >
                  <NativeSelectOption value="">
                    Select an item
                  </NativeSelectOption>

                  {equipment.map((item) => (
                    <NativeSelectOption key={item.id} value={item.id}>
                      {item.name}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <p className="text-xs text-slate-400">
                Choose the equipment you want to request.
              </p>
            </div>

            {/* Quantity and Date */}
            <div className="grid gap-4 sm:grid-cols-2">

              <div className="grid gap-2">
                <Label
                  htmlFor="quantity"
                  className="text-sm font-semibold text-slate-700"
                >
                  Quantity
                </Label>

                <div className="relative">
                  <Layers className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <Input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min={1}
                    defaultValue={1}
                    required
                    className="h-11 pl-10"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label
                  htmlFor="date_needed"
                  className="text-sm font-semibold text-slate-700"
                >
                  Date needed
                </Label>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <Input
                    id="date_needed"
                    name="date_needed"
                    type="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                    className="h-11 pl-10"
                  />
                </div>
              </div>

            </div>

            {/* Reason */}
            <div className="grid gap-2">
              <Label
                htmlFor="reason"
                className="text-sm font-semibold text-slate-700"
              >
                Reason for request
              </Label>

              <div className="relative">
                <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />

                <Textarea
                  id="reason"
                  name="reason"
                  required
                  placeholder="Explain why you need this equipment..."
                  className="min-h-28 resize-y pl-10"
                />
              </div>

              <p className="text-xs text-slate-400">
                Provide a brief explanation to help the administrator review your request.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="sm:min-w-24"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={pending}
                className="gap-2 bg-blue-600 px-5 hover:bg-blue-700 sm:min-w-40"
              >
                <PackagePlus className="h-4 w-4" />
                {pending ? "Submitting..." : "Submit request"}
              </Button>
            </div>

          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
