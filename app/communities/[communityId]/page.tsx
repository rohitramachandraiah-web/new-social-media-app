import { notFound } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PostFeed } from "@/components/posts/post-feed"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Users, FileText, Lock } from "lucide-react"

interface CommunityPageProps {
  params: {
    communityId: string
  }
}

export default async function CommunityPage({ params }: CommunityPageProps) {
  const session = await getServerSession(authOptions)
  const { communityId } = params

  const community = await prisma.community.findUnique({
    where: { id: communityId },
    include: {
      creator: {
        select: {
          id: true,
          username: true,
          name: true,
          avatar: true,
        },
      },
      _count: {
        select: {
          members: true,
          posts: true,
        },
      },
    },
  })

  if (!community) {
    notFound()
  }

  // Check if user is a member
  let userMembership = null
  if (session?.user?.id) {
    userMembership = await prisma.communityMember.findUnique({
      where: {
        userId_communityId: {
          userId: session.user.id,
          communityId: communityId,
        },
      },
    })
  }

  const isMember = !!userMembership

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Community Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={community.imageUrl || "/placeholder.svg"} />
              <AvatarFallback className="text-xl">{community.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold">{community.name}</h1>
              <p className="text-muted-foreground">Created by @{community.creator.username}</p>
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
          </div>
        </div>

        {community.description && <p className="text-foreground mb-4">{community.description}</p>}

        <div className="flex items-center space-x-6 text-sm text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Users className="h-4 w-4" />
            <span>{community._count.members} members</span>
          </div>
          <div className="flex items-center space-x-1">
            <FileText className="h-4 w-4" />
            <span>{community._count.posts} posts</span>
          </div>
        </div>
      </div>

      {/* Posts Feed */}
      {isMember ? (
        <PostFeed communityId={communityId} />
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">You need to be a member to view posts in this community.</p>
          <p className="text-sm text-muted-foreground">Request to join to see community content.</p>
        </div>
      )}
    </div>
  )
}
