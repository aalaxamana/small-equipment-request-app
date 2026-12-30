"use client"

import { useState, useTransition } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createEquipment, updateEquipment, deleteEquipment } from "../service/equipments"

type Item = { id: number; name: string; category: string | null; total_quantity: number }

// add when there is no item, edit when there is one
export function EquipmentForm({ item, held = 0 }: { item?: Item; held?: number }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setError("")
    startTransition(async () => {
      try {
        if (item) await updateEquipment(item.id, formData)
        else await createEquipment(formData)
        setOpen(false)
      } catch {
        setError("Could not save. Please try again.")
      }
    })
  }

  return (
    <>
      <Button size="sm" variant={item ? "outline" : "default"}
        onClick={() => { setError(""); setOpen(true) }}>
        {item ? <Pencil /> : <Plus />}
        {item ? "Edit" : "Add equipment"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{item ? "Edit equipment" : "Add equipment"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-3 text-left">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={item?.name} required />
            <Label htmlFor="category">Category</Label>
            <Input id="category" name="category"
              defaultValue={item?.category ?? ""} required />
            <Label htmlFor="total_quantity">Total quantity</Label>
            <Input id="total_quantity" name="total_quantity" type="number"
              min={held} defaultValue={item?.total_quantity ?? 1} required />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function DeleteEquipment({ item, held }: { item: Item; held: number }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  function handleDelete() {
    setError("")
    startTransition(async () => {
      try {
        await deleteEquipment(item.id)
        setOpen(false)
      } catch {
        setError("Could not delete. Please try again.")
      }
    })
  }

  return (
    <>
      <Button size="sm" variant="destructive" onClick={() => setOpen(true)}>
        <Trash2 /> Delete
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete {item.name}?</DialogTitle></DialogHeader>
          <p>
            {held > 0
              ? `${held} still with employees. Mark them as returned first.`
              : "It will be removed from the inventory list."}
          </p>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button variant="destructive" disabled={pending || held > 0}
            onClick={handleDelete}>
            {pending ? "Deleting..." : "Delete"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  )
}