"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { createClient } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CALL_TYPES, VISIBILITY_LABELS } from "@/lib/constants"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
  title: z.string().min(5, "Başlık en az 5 karakter olmalıdır."),
  description: z.string().min(20, "Açıklama en az 20 karakter olmalıdır."),
  call_type: z.string(),
  commitment: z.string().optional(),
  location_mode: z.enum(["remote", "onsite", "hybrid"]),
  visibility: z.enum(["public", "verified_only"]),
  apply_until: z.string().optional(),
})

export default function NewOpenCallPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [projectId, setProjectId] = useState<string | null>(null)
  const supabase = createClient()
  
  useEffect(() => {
      // Get project ID from slug
      const fetchProject = async () => {
          const { data } = await supabase.from('projects').select('id, owner_id').eq('slug', slug).single()
          setProjectId(data?.id || null)
          
          // Basic auth check client side, RLS handles real protection
          const { data: { user } } = await supabase.auth.getUser()
          if (!user || !data) {
              router.push('/')
              return
          }
      }
      fetchProject()
  }, [slug, router])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      call_type: "volunteer",
      location_mode: "remote",
      visibility: "public",
      commitment: "",
    },
  })

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!projectId) return
    setLoading(true)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Oturum açmanız gerekiyor.")

      const { error } = await supabase
        .from("open_calls")
        .insert({
          ...values,
          project_id: projectId,
          created_by: user.id,
          status: 'open',
          tags: [], // Add tags later
          apply_until: values.apply_until ? values.apply_until : null,
        })

      if (error) throw error

      router.push(`/p/${slug}/dashboard`)
      router.refresh()
    } catch (error: any) {
      console.error(error)
      form.setError("root", { message: error.message || "Çağrı oluşturulurken bir hata oluştu." })
    } finally {
      setLoading(false)
    }
  }

  if (!projectId) return <Loader2 className="animate-spin h-8 w-8 mx-auto mt-10" />

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Yeni Açık Çağrı</h1>
        <p className="text-muted-foreground">Ekibiniz veya projeniz için destek arayın.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Çağrı Başlığı</FormLabel>
                <FormControl>
                  <Input placeholder="Örn: Frontend Geliştirici, Sosyal Medya Yöneticisi" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="call_type"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Çağrı Türü</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {Object.entries(CALL_TYPES).map(([key, label]) => (
                            <SelectItem key={key} value={key}>
                            {label}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
            
               <FormField
                control={form.control}
                name="location_mode"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Çalışma Şekli</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                             <SelectItem value="remote">Uzaktan</SelectItem>
                             <SelectItem value="hybrid">Hibrit</SelectItem>
                             <SelectItem value="onsite">Yerinde</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
          </div>

          <FormField
            control={form.control}
            name="commitment"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Beklenen Zaman/Efor (örn: "Haftada 5 saat")</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

           <FormField
            control={form.control}
            name="apply_until"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Son Başvuru Tarihi (İsteğe Bağlı)</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        
          <FormField
            control={form.control}
            name="visibility"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Görünürlük</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Seçiniz" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                            <SelectItem value="public">Herkese Açık</SelectItem>
                            <SelectItem value="verified_only">Sadece Onaylı Üyeler</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Detaylı Açıklama</FormLabel>
                <FormControl>
                    <Textarea placeholder="Aradığınız özellikler, görev tanımı, vb." className="h-32" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-4">
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              İptal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Çağrı Oluştur
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
