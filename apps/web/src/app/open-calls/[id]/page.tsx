"use client"

import { useEffect, useState, use } from "react"
import { notFound, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { formatDate } from "@/lib/dates"
import { Loader2 } from "lucide-react"

export default function OpenCallDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  
  const [call, setCall] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [message, setMessage] = useState("")
  const [session, setSession] = useState<any>(null)
  const [hasApplied, setHasApplied] = useState(false)
  const [applyError, setApplyError] = useState("")

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchData = async () => {
       const { data: { session } } = await supabase.auth.getSession()
       setSession(session)

       const { data, error } = await supabase
         .from('open_calls')
         .select('*, projects(title, slug, owner_id)')
         .eq('id', id)
         .single()
       
       if (error || !data) {
           // Handle error
       } else {
           setCall(data)
           if (session) {
               const { data: app } = await supabase.from('applications').select('id').eq('open_call_id', data.id).eq('applicant_id', session.user.id).single()
               if (app) setHasApplied(true)
           }
       }
       setLoading(false)
    }
    fetchData()
  }, [id, router])

  const handleApply = async () => {
      if (!message.trim()) return
      setApplying(true)
      setApplyError("")

      const { error } = await supabase.from('applications').insert({
          open_call_id: call.id,
          applicant_id: session.user.id,
          message,
          links: {}, // Optional fields
      })

      if (error) {
          setApplyError(error.message)
      } else {
          setHasApplied(true)
      }
      setApplying(false)
  }

  if (loading) return <Loader2 className="animate-spin h-8 w-8 mx-auto mt-10" />
  if (!call) return <div className="text-center p-10">Böyle bir çağrı bulunamadı veya erişim izniniz yok.</div>

  const isClosed = call.status !== 'open'
  const isExpired = call.apply_until && new Date(call.apply_until) < new Date()

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-8">
      <div className="space-y-4 border-b pb-6">
          <div className="flex justify-between">
             <div>
                <h1 className="text-3xl font-bold">{call.title}</h1>
                <h2 className="text-xl text-primary mt-1">{call.projects.title}</h2>
             </div>
             <Badge variant={isClosed ? "secondary" : "default"}>{isClosed ? "Kapalı" : "Başvuruya Açık"}</Badge>
          </div>
          
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
             <span>Tür: {call.call_type}</span>
             <span>Konum: {call.location_mode}</span>
             {call.apply_until && <span>Son Tarih: {formatDate(call.apply_until)}</span>}
          </div>
      </div>

      <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap leading-relaxed">
          {call.description}
      </div>

      <Card className="bg-muted/30">
          <CardContent className="p-6">
              {!session ? (
                  <div className="text-center">
                     <p className="mb-4">Bu çağrıya başvurmak için giriş yapmalısınız.</p>
                     <Button onClick={() => router.push(`/auth?next=/open-calls/${id}`)}>Giriş Yap</Button>
                  </div>
              ) : hasApplied ? (
                  <div className="text-center text-green-500 font-medium">
                      Başvurunuz alındı. Teşekkürler!
                  </div>
              ) : isClosed || isExpired ? (
                  <div className="text-center text-muted-foreground">
                      Bu çağrı artık başvuru kabul etmiyor.
                  </div>
              ) : (
                  <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Başvuru Yap</h3>
                      <div className="space-y-2">
                          <Label>Mesajınız</Label>
                          <Textarea 
                             placeholder="Neden bu görevle ilgileniyorsunuz? Kendinizden kısaca bahsedin." 
                             rows={5}
                             value={message}
                             onChange={(e) => setMessage(e.target.value)}
                          />
                      </div>
                      {applyError && <div className="text-destructive text-sm">{applyError}</div>}
                      <Button onClick={handleApply} disabled={applying || !message.trim()} className="w-full">
                          {applying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Başvuruyu Gönder
                      </Button>
                  </div>
              )}
          </CardContent>
      </Card>
    </div>
  )
}
