import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { SimpleAuthProvider } from "@/components/auth/simple-auth-provider"
import { Navbar } from "@/components/layout/navbar"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "Social Media Community App",
  description: "A full-stack social media app with community features",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={<div>Loading...</div>}>
          <SimpleAuthProvider>
            <Navbar />
            <main>{children}</main>
          </SimpleAuthProvider>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}