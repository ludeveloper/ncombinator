"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabaseClient"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/dates"
import { Loader2, MessageSquare, ExternalLink } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function ApplicationsInbox({ projectId }: { projectId: string }) {
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchApplications = async () => {
      // Fetch applications for open calls of this project
      const { data, error } = await supabase
        .from('applications')
        .select(`
            id,
            message,
            links,
            status,
            created_at,
            applicant_id,
            open_calls!inner(title, project_id)
        `)
        .eq('open_calls.project_id', projectId)
        .order('created_at', { ascending: false })

      if (data) {
          // Fetch profiles separately or use a view if RLS allows.
          // We used profiles_public view.
          const applicantIds = data.map(a => a.applicant_id)
          const { data: profiles } = await supabase.from('profiles_public').select('id, display_name').in('id', applicantIds)
          
          const enriched = data.map(app => ({
              ...app,
              applicant: profiles?.find(p => p.id === app.applicant_id)
          }))
          setApplications(enriched)
      }
      setLoading(false)
    }

    fetchApplications()
  }, [projectId])

  const updateStatus = async (id: string, newStatus: string) => {
      const { error } = await supabase.from('applications').update({ status: newStatus }).eq('id', id)
      if (!error) {
          setApplications(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a))
      }
  }

  if (loading) return <Loader2 className="h-6 w-6 animate-spin" />

  return (
    <Card>
      <CardHeader>
        <CardTitle>Başvurular ({applications.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {applications.length === 0 ? (
            <p className="text-muted-foreground">Henüz başvuru yok.</p>
        ) : (
            applications.map(app => (
                <div key={app.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="font-semibold">{app.applicant?.display_name || "Gizli Kullanıcı"}</div>
                            <div className="text-sm text-muted-foreground">Çağrı: {app.open_calls.title}</div>
                            <div className="text-xs text-muted-foreground">{formatDate(app.created_at)}</div>
                        </div>
                        <Badge variant={app.status === 'accepted' ? 'default' : 'secondary'}>{app.status}</Badge>
                    </div>
                    
                    <div className="bg-muted/50 p-3 rounded-md text-sm">
                        {app.message}
                    </div>

                    {app.links && (
                         <div className="flex gap-2 text-sm text-blue-500">
                             {/* Handle links parsing simply */}
                             Linkler mevcut (JSON)
                         </div>
                    )}

                    <div className="flex justify-end gap-2">
                         <Select defaultValue={app.status} onValueChange={(val) => updateStatus(app.id, val)}>
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="submitted">Değerlendiriliyor</SelectItem>
                                <SelectItem value="shortlisted">Listeye Alındı</SelectItem>
                                <SelectItem value="accepted">Kabul Edildi</SelectItem>
                                <SelectItem value="rejected">Reddedildi</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            ))
        )}
      </CardContent>
    </Card>
  )
}
