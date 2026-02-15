"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"

export default function MePage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const fetchProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
            if (data) setProfile(data)
            else {
                // Should exist but safeguard
                setProfile({ id: user.id, display_name: '', bio: '' })
            }
        }
        setLoading(false)
    }
    fetchProfile()
  }, [])

  const handleSave = async () => {
      setSaving(true)
      const { error } = await supabase.from('profiles').upsert({
          id: profile.id,
          display_name: profile.display_name,
          bio: profile.bio,
          updated_at: new Date().toISOString()
      })
      if (error) alert(error.message)
      setSaving(false)
  }

  if (loading) return <Loader2 className="animate-spin" />

  return (
    <div className="max-w-xl mx-auto space-y-8 py-8">
        <h1 className="text-2xl font-bold">Profilim</h1>
        
        <div className="space-y-4">
            <div className="space-y-2">
                <Label>Görünen İsim</Label>
                <Input value={profile.display_name || ''} onChange={(e) => setProfile({...profile, display_name: e.target.value})} />
            </div>
             <div className="space-y-2">
                <Label>Biyografi</Label>
                <Textarea value={profile.bio || ''} onChange={(e) => setProfile({...profile, bio: e.target.value})} />
            </div>
            
            <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Kaydet
            </Button>
        </div>
    </div>
  )
}
