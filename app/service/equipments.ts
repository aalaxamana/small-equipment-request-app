'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/server'

const fields = (f: FormData) => ({
  name: String(f.get('name')),
  category: String(f.get('category')),
  total_quantity: Number(f.get('total_quantity')),
})

function done(error: { message: string } | null) {
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}

export async function listEquipment() {
  const db = await createClient()

  const { data, error } = await db.from('equipment')
    .select('*')
		.is('deleted_at', null)
		.order('name')
  if (error) throw new Error(error.message)

  return data
}

export async function createEquipment(f: FormData) {
  const db = await createClient()

  done((await db.from('equipment').insert(fields(f))).error)
}

export async function updateEquipment(id: number, f: FormData) {
  const db = await createClient()

  done((await db.from('equipment').update(fields(f))
    .eq('id', id).select().single()).error)
}

export async function deleteEquipment(id: number) {
  const db = await createClient()
	
  done((await db.from('equipment')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id).select().single()).error)
}