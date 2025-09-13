"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/simple-auth-provider"
import { PostFeed } from "@/components/posts/post-feed"
import { CommunityList } from "@/components/communities/community-list"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function DashboardPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth/signin")
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name || user.email}</h1>
        <p className="text-muted-foreground">Catch up on the latest posts and community updates</p>
      </div>

      <Tabs defaultValue="feed" className="space-y-6">
        <TabsList>
          <TabsTrigger value="feed">Public Feed</TabsTrigger>
          <TabsTrigger value="communities">My Communities</TabsTrigger>
        </TabsList>

        <TabsContent value="feed" className="space-y-6">
          <PostFeed />
        </TabsContent>

        <TabsContent value="communities" className="space-y-6">
          <CommunityList showUserCommunities={true} />
        </TabsContent>
      </Tabs>
    </div>
  )
}