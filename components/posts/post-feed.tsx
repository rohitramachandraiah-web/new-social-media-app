"use client"

import { useState, useEffect } from "react"
import { PostCard } from "./post-card"
import { CreatePostForm } from "./create-post-form"

interface PostFeedProps {
  communityId?: string
  showPrivate?: boolean
}

export function PostFeed({ communityId, showPrivate = false }: PostFeedProps) {
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchPosts = async () => {
    try {
      const params = new URLSearchParams()
      if (communityId) params.append("communityId", communityId)
      if (showPrivate) params.append("private", "true")

      const response = await fetch(`/api/posts?${params}`)
      if (response.ok) {
        const data = await response.json()
        setPosts(data)
      }
    } catch (error) {
      console.error("Error fetching posts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [communityId, showPrivate])

  if (isLoading) {
    return <div className="text-center py-8">Loading posts...</div>
  }

  return (
    <div className="space-y-6">
      <CreatePostForm onPostCreated={fetchPosts} />

      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No posts yet. Be the first to share something!</div>
        ) : (
          posts.map((post: any) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  )
}
