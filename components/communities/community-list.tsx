"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { CommunityCard } from "./community-card"
import { CreateCommunityForm } from "./create-community-form"

interface CommunityListProps {
  showUserCommunities?: boolean
}

export function CommunityList({ showUserCommunities = false }: CommunityListProps) {
  const { data: session } = useSession()
  const [communities, setCommunities] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchCommunities = async () => {
    try {
      const params = new URLSearchParams()
      if (showUserCommunities && session?.user?.id) {
        params.append("userId", session.user.id)
      }

      const response = await fetch(`/api/communities?${params}`)
      if (response.ok) {
        const data = await response.json()
        setCommunities(data)
      }
    } catch (error) {
      console.error("Error fetching communities:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCommunities()
  }, [showUserCommunities, session])

  if (isLoading) {
    return <div className="text-center py-8">Loading communities...</div>
  }

  return (
    <div className="space-y-6">
      {!showUserCommunities && <CreateCommunityForm onCommunityCreated={fetchCommunities} />}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {communities.length === 0 ? (
          <div className="col-span-full text-center py-8 text-muted-foreground">
            {showUserCommunities
              ? "You haven't joined any communities yet."
              : "No communities yet. Create the first one!"}
          </div>
        ) : (
          communities.map((community: any) => <CommunityCard key={community.id} community={community} />)
        )}
      </div>
    </div>
  )
}
