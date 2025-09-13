"use client"

import { SessionProvider } from "next-auth/react"
import { SimpleAuthProvider } from "@/components/auth/simple-auth-provider"
import type { Session } from "next-auth"
import type { ReactNode } from "react"

interface ProvidersProps {
  children: ReactNode
  session?: Session | null
}

export function Providers({ children, session }: ProvidersProps) {
  return (
    <SessionProvider session={session}>
      <SimpleAuthProvider>
        {children}
      </SimpleAuthProvider>
    </SessionProvider>
  )
}