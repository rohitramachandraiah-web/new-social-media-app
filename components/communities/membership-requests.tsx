"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Check, X, Clock } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface MembershipRequest {
  id: string
  message?: string
  createdAt: string
  status: string
  user: {
    id: string
    username: string
    name?: string
    avatar?: string
  }
}

interface MembershipRequestsProps {
  communityId: string
}

export function MembershipRequests({ communityId }: MembershipRequestsProps) {
  const { data: session } = useSession()
  const [requests, setRequests] = useState<MembershipRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set())

  const fetchRequests = async () => {
    try {
      const response = await fetch(`/api/communities/${communityId}/requests`)
      if (response.ok) {
        const data = await response.json()
        setRequests(data)
      }
    } catch (error) {
      console.error("Error fetching requests:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRequest = async (requestId: string, action: "approve" | "reject") => {
    setProcessingIds((prev) => new Set(prev).add(requestId))

    try {
      const response = await fetch(`/api/communities/${communityId}/requests/${requestId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      })

      if (response.ok) {
        // Remove the processed request from the list
        setRequests((prev) => prev.filter((req) => req.id !== requestId))
      }
    } catch (error) {
      console.error("Error processing request:", error)
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(requestId)
        return newSet
      })
    }
  }

  useEffect(() => {
    if (session) {
      fetchRequests()
    }
  }, [communityId, session])

  if (!session) {
    return null
  }

  if (isLoading) {
    return <div className="text-center py-4">Loading requests...</div>
  }

  if (requests.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Membership Requests</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">No pending membership requests.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Clock className="h-5 w-5" />
          <span>Membership Requests</span>
          <Badge variant="secondary">{requests.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src={request.user.avatar || "/placeholder.svg"} />
                  <AvatarFallback>{request.user.name?.[0] || request.user.username[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{request.user.name || request.user.username}</p>
                  <p className="text-sm text-muted-foreground">@{request.user.username}</p>
                  {request.message && <p className="text-sm mt-1">{request.message}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(request.createdAt))} ago
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRequest(request.id, "approve")}
                  disabled={processingIds.has(request.id)}
                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                >
                  <Check className="h-4 w-4" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRequest(request.id, "reject")}
                  disabled={processingIds.has(request.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4" />
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
