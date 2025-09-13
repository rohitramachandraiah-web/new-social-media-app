"use client"

import { useEffect, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertTriangle, Database } from "lucide-react"

export function DatabaseStatus() {
  const [status, setStatus] = useState<"checking" | "connected" | "disconnected">("checking")

  useEffect(() => {
    // Check if we're using temporary storage
    const checkDatabaseStatus = async () => {
      try {
        const response = await fetch("/api/health")
        if (response.ok) {
          const data = await response.json()
          setStatus(data.database ? "connected" : "disconnected")
        } else {
          setStatus("disconnected")
        }
      } catch {
        setStatus("disconnected")
      }
    }

    checkDatabaseStatus()
  }, [])

  if (status === "checking") {
    return null
  }

  if (status === "disconnected") {
    return (
      <Alert className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Database Not Connected</AlertTitle>
        <AlertDescription>
          The app is running with temporary in-memory storage. To enable full functionality, please set up your
          PostgreSQL database and add the DATABASE_URL environment variable in Project Settings.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert className="mb-4">
      <Database className="h-4 w-4" />
      <AlertTitle>Database Connected</AlertTitle>
      <AlertDescription>Your PostgreSQL database is connected and ready to use.</AlertDescription>
    </Alert>
  )
}
