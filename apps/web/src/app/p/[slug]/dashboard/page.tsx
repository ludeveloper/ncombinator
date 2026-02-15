import { notFound, redirect } from "next/navigation"
import { createClient } from "@/lib/supabaseClient"
import { getProjectBySlug } from "@/lib/queries"
import { ApplicationsInbox } from "@/components/project/ApplicationsInbox"
import { ChecklistCard } from "@/components/project/ChecklistCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus } from "lucide-react"

// Ensure dynamic
export const dynamic = 'force-dynamic'

export default async function DashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) notFound()

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
      redirect(`/auth?next=/p/${slug}/dashboard`)
  }

  // Check membership
  const { data: member } = await supabase
    .from('project_members')
    .select('role')
    .eq('project_id', project.id)
    .eq('user_id', user.id)
    .single()

  if (project.owner_id !== user.id && !member) {
      // Not a member
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
            <p>Bu paneli görüntüleme yetkiniz yok.</p>
            <Link href={`/p/${project.slug}`} className="mt-4 underline">Proje Sayfasına Dön</Link>
        </div>
      )
  }

  // Fetch checklist for current stage
  const { data: checklistData } = await supabase
    .from('stage_checklists')
    .select('items')
    .eq('stage_key', project.current_stage)
    .single()

  // Fetch open calls count
  const { count: openCallsCount } = await supabase
    .from('open_calls')
    .select('*', { count: 'exact', head: true })
    .eq('project_id', project.id)

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b pb-4">
        <div>
            <h1 className="text-2xl font-bold">Yönetim Paneli: {project.title}</h1>
            <p className="text-muted-foreground">Projenizi ve ekibinizi yönetin. Haftalık bildirimleri unutmayın.</p>
        </div>
        <div className="flex gap-2">
             <Link href={`/p/${project.slug}`}>
                <Button variant="outline">Görüntüle</Button>
            </Link>
             <Link href={`/p/${project.slug}/open-calls/new`}>
                <Button><Plus className="mr-2 h-4 w-4" /> Çağrı Aç</Button>
            </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="space-y-6">
            <ChecklistCard stageKey={project.current_stage} checklist={checklistData?.items} />
            
            <ApplicationsInbox projectId={project.id} />
         </div>

         <div className="space-y-6">
            {/* CheckinPlaceholder - to be implemented */}
            <div className="border rounded-lg p-4 bg-muted/20">
                <h3 className="font-semibold mb-2">Haftalık Bildirim (Check-in)</h3>
                <p className="text-sm text-muted-foreground mb-4">Her hafta ilerlemenizi kaydedin.</p>
                <Button disabled>Bildirim Gönder (Yakında)</Button>
            </div>
            
            <div className="border rounded-lg p-4 bg-muted/20">
                 <h3 className="font-semibold mb-2">Açık Çağrılar ({openCallsCount || 0})</h3>
                 <Link href="#" className="text-sm text-primary hover:underline">Tümünü Yönet</Link>
            </div>
         </div>
      </div>
    </div>
  )
}
