import { CommunityList } from "@/components/communities/community-list"

export default function CommunitiesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Communities</h1>
        <p className="text-muted-foreground">Discover and join communities that match your interests</p>
      </div>

      <CommunityList />
    </div>
  )
}
