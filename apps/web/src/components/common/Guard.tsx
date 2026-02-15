"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabaseClient"
import { Loader2 } from "lucide-react"

interface GuardProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function Guard({ children, fallback }: GuardProps) {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setAuthenticated(true)
      } else {
        setAuthenticated(false)
        if (!fallback) {
           router.push("/auth")
        }
      }
      setLoading(false)
    }

    checkAuth()
  }, [])

  if (loading) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!authenticated) {
     if (fallback) return <>{fallback}</>
     return null // redirection handled in useEffect
  }

  return <>{children}</>
}
