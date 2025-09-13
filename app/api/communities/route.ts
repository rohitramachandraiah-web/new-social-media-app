import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    const whereClause: any = {}

    // If userId is provided, get communities the user is a member of
    if (userId) {
      const communities = await prisma.community.findMany({
        where: {
          members: {
            some: {
              userId: userId,
            },
          },
        },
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
        orderBy: {
          createdAt: "desc",
        },
      })
      return NextResponse.json(communities)
    }

    // Otherwise, get all public communities
    const communities = await prisma.community.findMany({
      where: whereClause,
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
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(communities)
  } catch (error) {
    console.error("Error fetching communities:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, description, imageUrl, isPrivate } = await request.json()

    if (!name) {
      return NextResponse.json({ error: "Community name is required" }, { status: 400 })
    }

    // Check if community name already exists
    const existingCommunity = await prisma.community.findUnique({
      where: { name },
    })

    if (existingCommunity) {
      return NextResponse.json({ error: "Community name already exists" }, { status: 400 })
    }

    const community = await prisma.community.create({
      data: {
        name,
        description,
        imageUrl,
        isPrivate: isPrivate || false,
        creatorId: session.user.id,
      },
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

    // Automatically add creator as admin member
    await prisma.communityMember.create({
      data: {
        userId: session.user.id,
        communityId: community.id,
        role: "ADMIN",
      },
    })

    return NextResponse.json(community, { status: 201 })
  } catch (error) {
    console.error("Error creating community:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
