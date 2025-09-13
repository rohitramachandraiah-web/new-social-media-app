import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(request.url)
    const communityId = searchParams.get("communityId")
    const isPrivate = searchParams.get("private") === "true"

    const whereClause: any = {}

    if (communityId) {
      whereClause.communityId = communityId
      if (isPrivate) {
        // Only show private posts if user is a member of the community
        if (!session?.user?.id) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const membership = await prisma.communityMember.findUnique({
          where: {
            userId_communityId: {
              userId: session.user.id,
              communityId: communityId,
            },
          },
        })

        if (!membership) {
          return NextResponse.json({ error: "Not a member" }, { status: 403 })
        }

        whereClause.isPrivate = true
      } else {
        whereClause.isPrivate = false
      }
    } else {
      // Public posts only for general feed
      whereClause.isPrivate = false
    }

    const posts = await prisma.post.findMany({
      where: whereClause,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        community: {
          select: {
            id: true,
            name: true,
          },
        },
        likes: {
          select: {
            userId: true,
          },
        },
        comments: {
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
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json(posts)
  } catch (error) {
    console.error("Error fetching posts:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { title, content, imageUrl, isPrivate, communityId } = await request.json()

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 })
    }

    // If posting to a community, verify membership
    if (communityId) {
      const membership = await prisma.communityMember.findUnique({
        where: {
          userId_communityId: {
            userId: session.user.id,
            communityId: communityId,
          },
        },
      })

      if (!membership) {
        return NextResponse.json({ error: "You must be a member to post in this community" }, { status: 403 })
      }
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        imageUrl,
        isPrivate: isPrivate || false,
        authorId: session.user.id,
        communityId: communityId || null,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
        community: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    })

    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    console.error("Error creating post:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
