import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest, { params }: { params: { communityId: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { communityId } = params

    // Check if user is admin/creator of the community
    const membership = await prisma.communityMember.findUnique({
      where: {
        userId_communityId: {
          userId: session.user.id,
          communityId: communityId,
        },
      },
    })

    const community = await prisma.community.findUnique({
      where: { id: communityId },
      select: { creatorId: true },
    })

    if (!membership || (membership.role !== "ADMIN" && community?.creatorId !== session.user.id)) {
      return NextResponse.json({ error: "Not authorized to view requests" }, { status: 403 })
    }

    const requests = await prisma.membershipRequest.findMany({
      where: {
        communityId: communityId,
        status: "PENDING",
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(requests)
  } catch (error) {
    console.error("Error fetching membership requests:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
