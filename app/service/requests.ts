'use server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/server'

function done(error: { message: string } | null) {
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}

// employees get their own, admin gets all
export async function listRequests() {
  const db = await createClient()

  const { data, error } = await db.from('requests')
    .select('*, equipment(name), profiles(name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function createRequest(f: FormData) {
  const db = await createClient()

  done((await db.from('requests').insert({
    equipment_id: Number(f.get('equipment_id')),
    quantity: Number(f.get('quantity')),
    date_needed: String(f.get('date_needed')),
    reason: String(f.get('reason')),
  })).error)
}

async function setStatus(id: number, from: string, status: string, note?: string) {
  const db = await createClient()
	
  done((await db.from('requests')
    .update({ status, admin_note: note })
    .eq('id', id).eq('status', from).select().single()).error)
}

export async function cancelRequest(id: number) {
  await setStatus(id, 'pending', 'cancelled')
}
export async function approveRequest(id: number) {
  await setStatus(id, 'pending', 'approved')
}
export async function rejectRequest(id: number, f: FormData) {
  await setStatus(id, 'pending', 'rejected', String(f.get('admin_note')))
}
export async function returnRequest(id: number) {
  await setStatus(id, 'approved', 'returned')
}

export async function deleteRequest(id: number) {
  const db = await createClient()
  done((await db.from('requests')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id).select().single()).error)
}