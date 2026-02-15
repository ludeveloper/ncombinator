// Basic session helpers can be added here if needed, 
// for now we use supabaseClient directly or server side helpers.
// This file was requested in the structure.

import { createClient } from '@/lib/supabaseClient'

export async function getSession() {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export async function getUser() {
    const session = await getSession()
    return session?.user
}
