import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { STAGES } from "@/lib/constants"
import { ArrowRight, MapPin, Users } from "lucide-react"

interface ProjectCardProps {
  project: any // Type later
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl line-clamp-1">
            <Link href={`/p/${project.slug}`} className="hover:underline">
              {project.title}
            </Link>
          </CardTitle>
          <Badge variant="outline">{STAGES[project.current_stage as keyof typeof STAGES]}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="text-muted-foreground line-clamp-3 mb-4">
          {project.summary || project.description}
        </p>
        <div className="flex flex-wrap gap-2">
          {project.tags?.map((tag: string) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="pt-0 flex justify-between items-center text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
           {/* Placeholder for member count or something */}
        </div>
        <Link href={`/p/${project.slug}`} className="flex items-center text-primary hover:underline">
          İncele <ArrowRight className="ml-1 h-3 w-3" />
        </Link>
      </CardFooter>
    </Card>
  )
}
