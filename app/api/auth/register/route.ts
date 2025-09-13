import { type NextRequest, NextResponse } from "next/server"

// Simple in-memory storage for demo
const users: Array<{
  id: string
  email: string
  username: string
  name: string | null
  bio: string | null
}> = []

export async function POST(request: NextRequest) {
  try {
    const { email, password, username, name, bio } = await request.json()

    if (!email || !password || !username) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = users.find((u) => u.email === email || u.username === username)

    if (existingUser) {
      return NextResponse.json({ error: "User with this email or username already exists" }, { status: 400 })
    }

    // Create user
    const newUser = {
      id: Math.random().toString(36).substring(2, 15),
      email,
      username,
      name: name || null,
      bio: bio || null,
    }

    users.push(newUser)

    return NextResponse.json({ message: "User created successfully", userId: newUser.id }, { status: 201 })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
