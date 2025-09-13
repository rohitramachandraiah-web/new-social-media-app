import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(request: NextRequest, { params }: { params: { communityId: string; requestId: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { communityId, requestId } = params
    const { action } = await request.json() // "approve" or "reject"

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
      return NextResponse.json({ error: "Not authorized to manage requests" }, { status: 403 })
    }

    // Get the membership request
    const membershipRequest = await prisma.membershipRequest.findUnique({
      where: { id: requestId },
    })

    if (!membershipRequest || membershipRequest.communityId !== communityId) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    if (membershipRequest.status !== "PENDING") {
      return NextResponse.json({ error: "Request already processed" }, { status: 400 })
    }

    if (action === "approve") {
      // Create community membership
      await prisma.communityMember.create({
        data: {
          userId: membershipRequest.userId,
          communityId: communityId,
          role: "MEMBER",
        },
      })

      // Update request status
      await prisma.membershipRequest.update({
        where: { id: requestId },
        data: { status: "APPROVED" },
      })

      return NextResponse.json({ message: "Request approved" })
    } else if (action === "reject") {
      // Update request status
      await prisma.membershipRequest.update({
        where: { id: requestId },
        data: { status: "REJECTED" },
      })

      return NextResponse.json({ message: "Request rejected" })
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Error processing membership request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
