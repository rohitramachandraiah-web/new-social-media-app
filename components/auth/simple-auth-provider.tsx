"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { SessionProvider } from "next-auth/react"
import type { Session } from "next-auth"

interface User {
  id: string
  email: string
  username: string
  name: string | null
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, username: string, name?: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface SimpleAuthProviderProps {
  children: React.ReactNode
  session?: Session | null
}

export function SimpleAuthProvider({ children, session }: SimpleAuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        localStorage.removeItem("user")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Demo login - accepts any email/password combination
      const demoUser: User = {
        id: "demo-" + Math.random().toString(36).substring(2, 15),
        email,
        username: email.split("@")[0],
        name: "Demo User",
      }

      setUser(demoUser)
      localStorage.setItem("user", JSON.stringify(demoUser))
      return true
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const register = async (email: string, password: string, username: string, name?: string): Promise<boolean> => {
    try {
      const newUser: User = {
        id: "user-" + Math.random().toString(36).substring(2, 15),
        email,
        username,
        name: name || null,
      }

      setUser(newUser)
      localStorage.setItem("user", JSON.stringify(newUser))
      return true
    } catch (error) {
      console.error("Registration error:", error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user")
  }

  return (
    <SessionProvider session={session}>
      <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
        {children}
      </AuthContext.Provider>
    </SessionProvider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within a SimpleAuthProvider")
  }
  return context
}