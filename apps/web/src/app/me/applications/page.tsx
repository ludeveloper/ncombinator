"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabaseClient"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/dates"
import Link from "next/link"

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([])
  const supabase = createClient()
  
  useEffect(() => {
      const fetchApps = async () => {
          const { data: { user } } = await supabase.auth.getUser()
          if (!user) return

          const { data } = await supabase.from('applications')
            .select('*, open_calls(title, projects(slug, title))')
            .eq('applicant_id', user.id)
            .order('created_at', { ascending: false })
          
            if (data) setApplications(data)
      }
      fetchApps()
  }, [])

  const withdraw = async (id: string) => {
      if(!confirm("Başvuruyu geri çekmek istediğinize emin misiniz?")) return
      
      const { error } = await supabase.from('applications').update({ status: 'withdrawn' }).eq('id', id)
      if (!error) {
          setApplications(prev => prev.map(a => a.id === id ? { ...a, status: 'withdrawn' } : a))
      }
  }

  return (
    <div className="space-y-6">
        <h1 className="text-2xl font-bold">Başvurularım</h1>
        
        <div className="grid gap-4">
            {applications.map(app => (
                <Card key={app.id}>
                    <CardHeader>
                        <div className="flex justify-between">
                            <CardTitle className="text-lg">
                                {app.open_calls.title}
                            </CardTitle>
                            <Badge variant={app.status === 'accepted' ? 'default' : 'secondary'}>{app.status}</Badge>
                        </div>
                         <div className="text-sm text-muted-foreground">
                             Proje: <Link href={`/p/${app.open_calls.projects.slug}`} className="hover:underline">{app.open_calls.projects.title}</Link>
                         </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">Başvuru Tarihi: {formatDate(app.created_at)}</p>
                        {app.status === 'submitted' && (
                            <Button variant="outline" size="sm" onClick={() => withdraw(app.id)} className="text-destructive hover:text-destructive">
                                Geri Çek
                            </Button>
                        )}
                    </CardContent>
                </Card>
            ))}
            {applications.length === 0 && <p className="text-muted-foreground">Henüz bir başvurunuz yok.</p>}
        </div>
    </div>
  )
}
