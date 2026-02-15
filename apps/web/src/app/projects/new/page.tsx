"use client"

import { useState } from "react"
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
  FormDescription,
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
import { PROJECT_TYPES, VISIBILITY_LABELS } from "@/lib/constants"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
  title: z.string().min(3, "Başlık en az 3 karakter olmalıdır."),
  slug: z.string().min(3, "Slug en az 3 karakter olmalıdır.").regex(/^[a-z0-9-]+$/, "Sadece küçük harf, sayı ve tire kullanılabilir."),
  summary: z.string().max(200, "Özet en fazla 200 karakter olabilir."),
  description: z.string().optional(),
  type: z.string(),
  visibility: z.enum(["public", "verified_only", "private"]),
})

export default function NewProjectPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      slug: "",
      summary: "",
      description: "",
      type: "other",
      visibility: "public",
    },
  })

  // Auto-generate slug from title
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    form.setValue("title", e.target.value)
    if (!form.formState.dirtyFields.slug) {
      const slug = e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
      form.setValue("slug", slug)
    }
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true)
    const supabase = createClient()
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Oturum açmanız gerekiyor.")

      // 1. Create Project
      const { data: project, error: projectError } = await supabase
        .from("projects")
        .insert({
          ...values,
          owner_id: user.id,
          current_stage: 'niyet_istikamet', // Default stage
        })
        .select()
        .single()

      if (projectError) throw projectError

      // 2. Add owner as member (Trigger would be better but explicit here is fine per requirements)
      // "auto-create project_members owner row"
      const { error: memberError } = await supabase
        .from("project_members")
        .insert({
          project_id: project.id,
          user_id: user.id,
          role: "owner",
        })

      if (memberError) {
          // Rollback usually or log error. For MVP we log.
          console.error("Member creation failed:", memberError)
      }

      router.push(`/p/${project.slug}`)
      router.refresh()
    } catch (error: any) {
      console.error(error)
      form.setError("root", { message: error.message || "Proje oluşturulurken bir hata oluştu." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Yeni Proje Başlat</h1>
        <p className="text-muted-foreground">Projeniz için temel bilgileri girin.</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Proje Adı</FormLabel>
                <FormControl>
                  <Input placeholder="Proje Adı" {...field} onChange={handleTitleChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>URL (Slug)</FormLabel>
                <FormControl>
                  <Input placeholder="proje-adi" {...field} />
                </FormControl>
                <FormDescription>
                  Projenizin adresi: nurcombinator.com/p/{field.value}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="summary"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Kısa Özet</FormLabel>
                <FormControl>
                  <Textarea placeholder="Projenizi bir cümleyle anlatın..." className="resize-none" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Proje Türü</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Tür seçin" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(PROJECT_TYPES).map(([key, label]) => (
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
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Görünürlük</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Görünürlük seçin" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {Object.entries(VISIBILITY_LABELS).map(([key, label]) => (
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
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Detaylı Açıklama (İsteğe Bağlı)</FormLabel>
                <FormControl>
                    <Textarea placeholder="Projenin amacı, hedef kitlesi vb." className="h-32" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.formState.errors.root && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
              {form.formState.errors.root.message}
            </div>
          )}

          <div className="flex justify-end gap-4">
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              İptal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Projeyi Oluştur
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
