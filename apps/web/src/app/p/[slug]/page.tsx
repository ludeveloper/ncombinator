import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabaseClient"
import { getProjectBySlug, getProjectOpenCalls } from "@/lib/queries"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { STAGES, PROJECT_TYPES } from "@/lib/constants"
import { OpenCallCard } from "@/components/project/OpenCallCard"
import { ReportDialog } from "@/components/common/ReportDialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Edit, LayoutDashboard } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// Ensure dynamic rendering
export const dynamic = 'force-dynamic'

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  
  if (!project) {
    notFound()
  }

  const openCalls = await getProjectOpenCalls(project.id)
  
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  // Check if team member for dashboard link
  let isTeam = false
  if (user) {
    if (project.owner_id === user.id) isTeam = true
    else {
        const { data: member } = await supabase.from('project_members').select('role').eq('project_id', project.id).eq('user_id', user.id).single()
        if (member) isTeam = true
    }
  }

  const { data: ownerProfile } = await supabase.from('profiles_public').select('*').eq('id', project.owner_id).single()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b pb-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <h1 className="text-3xl font-bold">{project.title}</h1>
                    <Badge variant="outline">{STAGES[project.current_stage as keyof typeof STAGES]}</Badge>
                </div>
                <p className="text-xl text-muted-foreground">{project.summary}</p>
                 <div className="flex flex-wrap gap-2 pt-2">
                    <Badge variant="secondary">{PROJECT_TYPES[project.type as keyof typeof PROJECT_TYPES]}</Badge>
                    {project.tags?.map((tag: string) => <Badge key={tag} variant="outline" className="text-xs">#{tag}</Badge>)}
                </div>
            </div>
            
            <div className="flex gap-2">
                {isTeam && (
                    <Link href={`/p/${project.slug}/dashboard`}>
                        <Button>
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Yönetim Paneli
                        </Button>
                    </Link>
                )}
                <ReportDialog targetId={project.id} targetType="project" />
            </div>
        </div>
        
        {/* Owner Info */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
            <span>Proje Sahibi:</span>
            <div className="flex items-center gap-1 font-medium text-foreground">
                <Avatar className="h-5 w-5">
                    <AvatarFallback>{ownerProfile?.display_name?.[0] || "?"}</AvatarFallback>
                </Avatar>
                <span>{ownerProfile?.display_name || "Gizli Üye"}</span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Main Content */}
         <div className="lg:col-span-2 space-y-8">
            <section>
                <h2 className="text-2xl font-semibold mb-4">Hakkında</h2>
                <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap">
                    {project.description || "Henüz detaylı açıklama eklenmemiş."}
                </div>
            </section>

             <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-semibold">Açık Çağrılar</h2>
                    {isTeam && (
                        <Link href={`/p/${project.slug}/open-calls/new`}>
                            <Button size="sm" variant="outline"><Edit className="mr-2 h-4 w-4" /> Yeni Çağrı</Button>
                        </Link>
                    )}
                </div>
                
                {openCalls.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {openCalls.map(call => (
                            <OpenCallCard key={call.id} call={call} showProject={false} />
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground italic">Şu anda açık çağrı bulunmuyor.</p>
                )}
            </section>
         </div>

         {/* Sidebar */}
         <div className="space-y-6">
            <div className="border rounded-lg p-4 bg-card">
                <h3 className="font-semibold mb-3">İhtiyaçlar</h3>
                {/* Needs fetch logic would go here, simpler for now */}
                <p className="text-sm text-muted-foreground">Projenin anlık ihtiyaçları yakında burada listelenecek.</p>
            </div>
         </div>
      </div>
    </div>
  )
}
