import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles, Users, Globe } from "lucide-react"

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-8">
      <div className="space-y-4 max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Hayırda Yarışanların Buluşma Noktası
        </h1>
        <p className="text-xl text-muted-foreground">
          Risale-i Nur ve İslami projeler için yerel, güvenli ve aşama odaklı kuluçka merkezi.
        </p>
      </div>

      <div className="flex gap-4">
        <Link href="/explore">
          <Button size="lg" className="gap-2">
            Projeleri Keşfet <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link href="/projects/new">
          <Button size="lg" variant="outline">
            Proje Başlat
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 text-left">
        <div className="p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
          <Sparkles className="h-10 w-10 text-primary mb-4" />
          <h3 className="font-semibold text-lg mb-2">Aşama Odaklı</h3>
          <p className="text-muted-foreground">Gelir değil, değer odaklı ilerleme takibi ve rehberlik.</p>
        </div>
        <div className="p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
          <Users className="h-10 w-10 text-primary mb-4" />
          <h3 className="font-semibold text-lg mb-2">Açık Çağrılar</h3>
          <p className="text-muted-foreground">Yeteneklerinizi hayırlı işlerde değerlendirin.</p>
        </div>
        <div className="p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
          <Globe className="h-10 w-10 text-primary mb-4" />
          <h3 className="font-semibold text-lg mb-2">Yerel ve Güvenli</h3>
          <p className="text-muted-foreground">Tamamen kendi kontrolünüzde, güvenli altyapı.</p>
        </div>
      </div>
    </div>
  )
}
