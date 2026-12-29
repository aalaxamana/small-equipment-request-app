'use server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/server'

export async function login(f: FormData) {
  const db = await createClient()
  const { data, error } = await db.auth.signInWithPassword({
    email: String(f.get('email')),
    password: String(f.get('password')),
  })
  if (error) redirect('/login?error=Wrong email or password')

  const { data: profile } = await db.from('profiles')
    .select('role, deleted_at').eq('id', data.user.id).single()

  if (!profile || profile.deleted_at) {
    await db.auth.signOut()
    redirect('/login?error=Account is disabled')
  }

  redirect(profile.role === 'admin' ? '/admin' : '/employee')
}

export async function logout() {
  const db = await createClient()
  await db.auth.signOut()
  redirect('/login')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()
	
  const { error } = await supabase.auth.signUp({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
    options: { data: { name: String(formData.get("name")).trim() } },
  })

  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`)

  redirect("/employee")
}