import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabaseClient"
import { ProjectCard } from "@/components/project/ProjectCard"
import { OpenCallCard } from "@/components/project/OpenCallCard"

// Ensure route is dynamic
export const dynamic = 'force-dynamic'

async function getExploreData() {
  const supabase = createClient()
  
  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('visibility', 'public') // Only public for now in explore
    .order('created_at', { ascending: false })

  const { data: openCalls } = await supabase
    .from('open_calls')
    .select('*, projects(title, slug)')
    .eq('visibility', 'public')
    .eq('status', 'open')
    .order('created_at', { ascending: false })

  return { projects, openCalls }
}

export default async function ExplorePage() {
  const { projects, openCalls } = await getExploreData()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Keşfet</h1>
        <p className="text-muted-foreground">Topluluk projelerini ve açık çağrıları inceleyin.</p>
      </div>

      <Tabs defaultValue="projects" className="space-y-6">
        <TabsList>
          <TabsTrigger value="projects">Projeler</TabsTrigger>
          <TabsTrigger value="open-calls">Açık Çağrılar</TabsTrigger>
        </TabsList>
        
        <TabsContent value="projects" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
            {projects?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed rounded-lg">
                Henüz proje bulunmuyor.
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="open-calls" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {openCalls?.map((call) => (
              <OpenCallCard key={call.id} call={call} />
            ))}
             {openCalls?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed rounded-lg">
                Henüz açık çağrı bulunmuyor.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
