"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Users } from "lucide-react"
import { MembershipRequests } from "./membership-requests"

interface CommunityMember {
  id: string
  role: string
  joinedAt: string
  user: {
    id: string
    username: string
    name?: string
    avatar?: string
  }
}

interface CommunityManagementProps {
  communityId: string
  isAdmin: boolean
}

export function CommunityManagement({ communityId, isAdmin }: CommunityManagementProps) {
  const { data: session } = useSession()
  const [members, setMembers] = useState<CommunityMember[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchMembers = async () => {
    try {
      const response = await fetch(`/api/communities/${communityId}`)
      if (response.ok) {
        const data = await response.json()
        setMembers(data.members || [])
      }
    } catch (error) {
      console.error("Error fetching members:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [communityId])

  if (!session || !isAdmin) {
    return null
  }

  return (
    <div className="space-y-6">
      <MembershipRequests communityId={communityId} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Community Members</span>
            <Badge variant="secondary">{members.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading members...</div>
          ) : (
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src={member.user.avatar || "/placeholder.svg"} />
                      <AvatarFallback>{member.user.name?.[0] || member.user.username[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{member.user.name || member.user.username}</p>
                      <p className="text-sm text-muted-foreground">@{member.user.username}</p>
                    </div>
                  </div>
                  <Badge variant={member.role === "ADMIN" ? "destructive" : "secondary"}>{member.role}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
