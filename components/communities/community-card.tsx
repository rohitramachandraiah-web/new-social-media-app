"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Users, FileText, Lock } from "lucide-react"
import Link from "next/link"

interface CommunityCardProps {
  community: {
    id: string
    name: string
    description?: string
    imageUrl?: string
    isPrivate: boolean
    creator: {
      id: string
      username: string
      name?: string
      avatar?: string
    }
    _count: {
      members: number
      posts: number
    }
  }
  userMembership?: {
    role: string
  } | null
}

export function CommunityCard({ community, userMembership }: CommunityCardProps) {
  const { data: session } = useSession()
  const [isJoining, setIsJoining] = useState(false)
  const [hasRequested, setHasRequested] = useState(false)

  const handleJoinRequest = async () => {
    if (!session) return

    setIsJoining(true)
    try {
      const response = await fetch(`/api/communities/${community.id}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: "" }),
      })

      if (response.ok) {
        setHasRequested(true)
      }
    } catch (error) {
      console.error("Error requesting to join:", error)
    } finally {
      setIsJoining(false)
    }
  }

  const isMember = !!userMembership
  const isCreator = community.creator.id === session?.user?.id

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={community.imageUrl || "/placeholder.svg"} />
              <AvatarFallback>{community.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-lg">{community.name}</h3>
              <p className="text-sm text-muted-foreground">Created by @{community.creator.username}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {community.isPrivate && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Lock className="h-3 w-3" />
                <span>Private</span>
              </Badge>
            )}
            {isMember && <Badge variant="default">Member</Badge>}
            {isCreator && <Badge variant="destructive">Creator</Badge>}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {community.description && <p className="text-foreground">{community.description}</p>}

        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Users className="h-4 w-4" />
            <span>{community._count.members} members</span>
          </div>
          <div className="flex items-center space-x-1">
            <FileText className="h-4 w-4" />
            <span>{community._count.posts} posts</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 pt-2">
          <Link href={`/communities/${community.id}`}>
            <Button variant="outline" size="sm">
              View Community
            </Button>
          </Link>

          {session && !isMember && !isCreator && (
            <Button size="sm" onClick={handleJoinRequest} disabled={isJoining || hasRequested}>
              {hasRequested ? "Request Sent" : isJoining ? "Requesting..." : "Request to Join"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
