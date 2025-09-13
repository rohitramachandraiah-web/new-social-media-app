import { notFound, redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CommunityManagement } from "@/components/communities/community-management"

interface ManageCommunityPageProps {
  params: {
    communityId: string
  }
}

export default async function ManageCommunityPage({ params }: ManageCommunityPageProps) {
  const session = await getServerSession(authOptions)
  const { communityId } = params

  if (!session?.user?.id) {
    redirect("/auth/signin")
  }

  const community = await prisma.community.findUnique({
    where: { id: communityId },
    include: {
      creator: {
        select: {
          id: true,
          username: true,
          name: true,
        },
      },
    },
  })

  if (!community) {
    notFound()
  }

  // Check if user is admin/creator
  const membership = await prisma.communityMember.findUnique({
    where: {
      userId_communityId: {
        userId: session.user.id,
        communityId: communityId,
      },
    },
  })

  const isAdmin = membership?.role === "ADMIN" || community.creatorId === session.user.id

  if (!isAdmin) {
    redirect(`/communities/${communityId}`)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Manage {community.name}</h1>
        <p className="text-muted-foreground">Manage membership requests and community settings</p>
      </div>

      <CommunityManagement communityId={communityId} isAdmin={isAdmin} />
    </div>
  )
}
