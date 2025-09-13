"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Heart, MessageCircle, Lock } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { CommentSection } from "./comment-section"

interface PostCardProps {
  post: {
    id: string
    title: string
    content: string
    imageUrl?: string
    isPrivate: boolean
    createdAt: string
    author: {
      id: string
      username: string
      name?: string
      avatar?: string
    }
    community?: {
      id: string
      name: string
    }
    likes: Array<{ userId: string }>
    comments: Array<{
      id: string
      content: string
      createdAt: string
      user: {
        id: string
        username: string
        name?: string
        avatar?: string
      }
    }>
    _count: {
      likes: number
      comments: number
    }
  }
}

export function PostCard({ post }: PostCardProps) {
  const { data: session } = useSession()
  const [isLiked, setIsLiked] = useState(post.likes.some((like) => like.userId === session?.user?.id))
  const [likeCount, setLikeCount] = useState(post._count.likes)
  const [showComments, setShowComments] = useState(false)

  const handleLike = async () => {
    if (!session) return

    try {
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: "POST",
      })

      if (response.ok) {
        const data = await response.json()
        setIsLiked(data.liked)
        setLikeCount((prev) => (data.liked ? prev + 1 : prev - 1))
      }
    } catch (error) {
      console.error("Error toggling like:", error)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={post.author.avatar || "/placeholder.svg"} />
              <AvatarFallback>{post.author.name?.[0] || post.author.username[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{post.author.name || post.author.username}</p>
              <p className="text-sm text-muted-foreground">
                @{post.author.username} • {formatDistanceToNow(new Date(post.createdAt))} ago
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {post.isPrivate && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Lock className="h-3 w-3" />
                <span>Private</span>
              </Badge>
            )}
            {post.community && <Badge variant="outline">{post.community.name}</Badge>}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold text-lg mb-2">{post.title}</h3>
          <p className="text-foreground whitespace-pre-wrap">{post.content}</p>
        </div>

        {post.imageUrl && (
          <div className="rounded-lg overflow-hidden">
            <img src={post.imageUrl || "/placeholder.svg"} alt="Post image" className="w-full h-auto object-cover" />
          </div>
        )}

        <div className="flex items-center space-x-4 pt-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className={`flex items-center space-x-2 ${isLiked ? "text-red-500" : "text-muted-foreground"}`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
            <span>{likeCount}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-2 text-muted-foreground"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{post._count.comments}</span>
          </Button>
        </div>

        {showComments && <CommentSection postId={post.id} comments={post.comments} />}
      </CardContent>
    </Card>
  )
}
