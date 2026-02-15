"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabaseClient"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Flag, Loader2 } from "lucide-react"
// import { useToast } from "@/components/ui/use-toast" 
// I'll use simple alert for now or implement use-toast.
// The shadcn command failed for toast.
// I'll just use inline state message.

export function ReportDialog({ targetId, targetType }: { targetId: string, targetType: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async () => {
    if (!reason.trim()) return
    setLoading(true)
    const supabase = createClient()
    
    const { error } = await supabase.from('reports').insert({
        reporter_id: (await supabase.auth.getUser()).data.user?.id,
        target_id: targetId,
        target_type: targetType,
        reason,
    })

    setLoading(false)
    if (!error) {
        setSuccess(true)
        setTimeout(() => {
            setOpen(false)
            setSuccess(false)
            setReason("")
        }, 2000)
    } else {
        alert("Rapor gönderilemedi.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
          <Flag className="mr-2 h-4 w-4" />
          Raporla
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>İçeriği Raporla</DialogTitle>
          <DialogDescription>
             Topluluk kurallarına uymayan içeriği bize bildirin.
          </DialogDescription>
        </DialogHeader>
        
        {success ? (
            <div className="text-green-500 text-center py-4">Raporunuz alındı. Teşekkürler.</div>
        ) : (
            <div className="space-y-4 py-4">
            <div className="space-y-2">
                <Label>Sebep</Label>
                <Textarea 
                    placeholder="Neden raporluyorsunuz?" 
                    value={reason} 
                    onChange={(e) => setReason(e.target.value)} 
                />
            </div>
            </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>İptal</Button>
          {!success && (
              <Button onClick={handleSubmit} disabled={loading || !reason.trim()}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Gönder
              </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
