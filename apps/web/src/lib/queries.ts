import { createClient } from './supabaseClient'

export type DbClient = ReturnType<typeof createClient>

export interface Project {
  id: string
  owner_id: string
  slug: string
  title: string
  summary: string
  description: string
  type: string
  visibility: 'public' | 'verified_only' | 'private'
  current_stage: string
  tags: string[]
  cover_image_url: string
  created_at: string
  updated_at: string
}

export interface OpenCall {
    id: string
    project_id: string
    title: string
    call_type: string
    status: 'open' | 'paused' | 'closed'
    visibility: 'public' | 'verified_only'
    location_mode: string
    apply_until: string
    tags: string[]
    description: string
    created_at: string
    projects?: { title: string, slug: string }
}

export async function getProfile(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) return null
  return data
}

export async function getProjectBySlug(slug: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single()
  
  if (error) return null
  return data as Project
}

export async function getProjectOpenCalls(projectId: string) {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('open_calls')
      .select('*')
      .eq('project_id', projectId)
      .eq('status', 'open') // Public view only sees open usually, but RLS handles stricter rules.
      // However UI rule: "Public open calls list must not show paused/closed; show open only."
    
    if (error) return []
    return data as OpenCall[]
}

export async function getProjects() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) return []
  return data as Project[]
}
