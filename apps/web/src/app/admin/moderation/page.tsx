"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabaseClient"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/dates"
import { Loader2 } from "lucide-react"

export default function ModerationPage() {
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchReports = async () => {
       const { data, error } = await supabase
         .from('reports')
         .select('*')
         .order('created_at', { ascending: false })
       
       if (data) setReports(data)
       setLoading(false)
    }
    fetchReports()
  }, [])

  const updateStatus = async (id: string, status: string) => {
      const { error } = await supabase.from('reports').update({ status }).eq('id', id)
      if (!error) {
          setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r))
      }
  }

  if (loading) return <Loader2 className="animate-spin" />

  return (
    <div className="space-y-6">
        <h1 className="text-2xl font-bold">Moderasyon Paneli</h1>
        
        <div className="border rounded-md">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Tarih</TableHead>
                        <TableHead>Hedef</TableHead>
                        <TableHead>Sebep</TableHead>
                        <TableHead>Durum</TableHead>
                        <TableHead className="text-right">İşlem</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {reports.map((report) => (
                        <TableRow key={report.id}>
                            <TableCell>{formatDate(report.created_at)}</TableCell>
                            <TableCell>
                                <span className="font-semibold">{report.target_type}</span>: {report.target_id.slice(0, 8)}...
                            </TableCell>
                            <TableCell>{report.reason}</TableCell>
                            <TableCell>
                                <Badge variant={report.status === 'pending' ? 'destructive' : 'default'}>{report.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right space-x-2">
                                {report.status === 'pending' && (
                                    <>
                                        <Button size="sm" variant="outline" onClick={() => updateStatus(report.id, 'resolved')}>Çözüldü</Button>
                                        <Button size="sm" variant="ghost" onClick={() => updateStatus(report.id, 'dismissed')}>Yoksay</Button>
                                    </>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                    {reports.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground h-24">
                                Rapor bulunmuyor.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    </div>
  )
}
