"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface CreatePostFormProps {
  communities?: Array<{ id: string; name: string }>
  onPostCreated?: () => void
}

export function CreatePostForm({ communities = [], onPostCreated }: CreatePostFormProps) {
  const { data: session } = useSession()
  const [userCommunities, setUserCommunities] = useState<Array<{ id: string; name: string }>>([])
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    imageUrl: "",
    isPrivate: false,
    communityId: "none",
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchUserCommunities = async () => {
      if (!session?.user?.id) return

      try {
        const response = await fetch(`/api/communities?userId=${session.user.id}`)
        if (response.ok) {
          const data = await response.json()
          setUserCommunities(data)
        }
      } catch (error) {
        console.error("Error fetching user communities:", error)
      }
    }

    fetchUserCommunities()
  }, [session])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session) return

    setIsLoading(true)
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          communityId: formData.communityId === "none" ? null : formData.communityId,
        }),
      })

      if (response.ok) {
        setFormData({
          title: "",
          content: "",
          imageUrl: "",
          isPrivate: false,
          communityId: "none",
        })
        onPostCreated?.()
      }
    } catch (error) {
      console.error("Error creating post:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!session) {
    return null
  }

  const communitiesToShow = communities.length > 0 ? communities : userCommunities

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create a Post</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="What's on your mind?"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
              placeholder="Share your thoughts..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL (optional)</Label>
            <Input
              id="imageUrl"
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {communitiesToShow.length > 0 && (
            <div className="space-y-2">
              <Label>Community (optional)</Label>
              <Select
                value={formData.communityId}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, communityId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a community" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No community (public post)</SelectItem>
                  {communitiesToShow.map((community) => (
                    <SelectItem key={community.id} value={community.id}>
                      {community.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {formData.communityId !== "none" && (
            <div className="flex items-center space-x-2">
              <Switch
                id="private"
                checked={formData.isPrivate}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isPrivate: checked }))}
              />
              <Label htmlFor="private">Private post (community members only)</Label>
            </div>
          )}

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Creating..." : "Create Post"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
