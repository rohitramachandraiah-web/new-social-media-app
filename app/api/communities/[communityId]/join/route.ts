import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest, { params }: { params: { communityId: string } }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { communityId } = params
    const { message } = await request.json()

    // Check if community exists
    const community = await prisma.community.findUnique({
      where: { id: communityId },
    })

    if (!community) {
      return NextResponse.json({ error: "Community not found" }, { status: 404 })
    }

    // Check if already a member
    const existingMembership = await prisma.communityMember.findUnique({
      where: {
        userId_communityId: {
          userId: session.user.id,
          communityId: communityId,
        },
      },
    })

    if (existingMembership) {
      return NextResponse.json({ error: "Already a member" }, { status: 400 })
    }

    // Check if already has a pending request
    const existingRequest = await prisma.membershipRequest.findUnique({
      where: {
        userId_communityId: {
          userId: session.user.id,
          communityId: communityId,
        },
      },
    })

    if (existingRequest) {
      return NextResponse.json({ error: "Request already pending" }, { status: 400 })
    }

    // Create membership request
    const membershipRequest = await prisma.membershipRequest.create({
      data: {
        userId: session.user.id,
        communityId: communityId,
        message: message || null,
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
    })

    return NextResponse.json(membershipRequest, { status: 201 })
  } catch (error) {
    console.error("Error creating membership request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
