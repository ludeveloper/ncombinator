import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, Calendar, MapPin } from "lucide-react"
import { formatDate } from "@/lib/dates"
import { CALL_TYPES } from "@/lib/constants"

interface OpenCallCardProps {
  call: any // Type later
  showProject?: boolean
}

export function OpenCallCard({ call, showProject = true }: OpenCallCardProps) {
  return (
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <div>
            <CardTitle className="text-lg line-clamp-1">
              <Link href={`/open-calls/${call.id}`} className="hover:underline">
                {call.title}
              </Link>
            </CardTitle>
            {showProject && call.projects && (
              <Link href={`/p/${call.projects.slug}`} className="text-sm text-muted-foreground hover:underline">
                {call.projects.title}
              </Link>
            )}
          </div>
          <Badge variant={call.status === 'open' ? 'default' : 'secondary'}>
            {call.status === 'open' ? 'Açık' : 'Kapalı'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Briefcase className="h-3 w-3" />
            <span>{CALL_TYPES[call.call_type as keyof typeof CALL_TYPES]}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span>{call.location_mode === 'onsite' ? 'Yerinde' : (call.location_mode === 'hybrid' ? 'Hibrit' : 'Uzaktan')}</span>
          </div>
          {call.apply_until && (
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>Son: {formatDate(call.apply_until)}</span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
           {call.tags?.map((tag: string) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <Link href={`/open-calls/${call.id}`} className="w-full">
           <Badge variant="secondary" className="w-full justify-center py-1 hover:bg-primary/10">Detaylar</Badge>
        </Link>
      </CardFooter>
    </Card>
  )
}
