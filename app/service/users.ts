'use server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/server'

export async function listProfiles() {
  const db = await createClient()

  const { data, error } = await db.from('profiles')
    .select('*')
		.is('deleted_at', null)
		.order('name')

  if (error) throw new Error(error.message)
  return data
}

async function change(id: string, values: object) {
  const db = await createClient()

  const { error } = await db.from('profiles')
    .update(values)
		.eq('id', id)
		.select()
		.single()
		
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
}

export async function updateProfile(id: string, f: FormData) {
  await change(id, { name: String(f.get('name')), role: String(f.get('role')) })
}
export async function deleteProfile(id: string) {
  await change(id, { deleted_at: new Date().toISOString() })
}