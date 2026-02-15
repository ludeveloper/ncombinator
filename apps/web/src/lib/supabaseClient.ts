import { createBrowserClient } from '@supabase/ssr'

export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321', // Fallback for build
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
  )
