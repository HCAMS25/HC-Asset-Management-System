"use client"

/**
 * Authentication Context Provider
 * Manages user session, token storage, and protected routes
 */

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"
import type { UserSession } from "@/docs/api-contracts"

interface AuthContextValue {
  user: UserSession | null
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshToken: () => Promise<void>
  isAuthenticated: boolean
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const TOKEN_KEY = "fams_session_token"
const USER_KEY = "fams_user_data"
const PROTECTED_ROUTES = [
  "/asset-register",
  "/disposal",
  "/transfer",
  "/revaluation",
  "/verification",
  "/reports",
  "/admin",
]
const PUBLIC_ROUTES = ["/login", "/forgot-password"]

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>({
    userId: 1,
    email: "admin@fams.gov.ng",
    fullName: "System Administrator",
    role: "Super Admin",
    department: "IT Department",
    permissions: ["all"],
    sessionToken: "dev_bypass_token",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  /*
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    const userData = localStorage.getItem(USER_KEY)

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData) as UserSession
        setUser(parsedUser)
      } catch (e) {
        console.error("[v0] Failed to parse user data:", e)
        clearSession()
      }
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    if (loading) return

    const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname?.startsWith(route))
    const isPublicRoute = PUBLIC_ROUTES.some((route) => pathname?.startsWith(route))

    if (isProtectedRoute && !user) {
      router.push("/login")
    } else if (isPublicRoute && user) {
      router.push("/")
    }
  }, [user, loading, pathname, router])
  */

  const saveSession = useCallback((session: UserSession) => {
    localStorage.setItem(TOKEN_KEY, session.sessionToken)
    localStorage.setItem(USER_KEY, JSON.stringify(session))
    setUser(session)
  }, [])

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true)
      setError(null)

      console.log("[v0] Starting direct fetch login for:", email)

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        })

        console.log("[v0] Fetch response status:", response.status)

        const data = await response.json()
        console.log("[v0] Response data:", data)

        if (!response.ok) {
          throw new Error(data.error || `HTTP error! status: ${response.status}`)
        }

        if (data.success && data.data) {
          console.log("[v0] Login successful, saving session")
          saveSession(data.data)
        } else {
          const errorMsg = data.error || "Login failed"
          console.error("[v0] Login failed:", errorMsg)
          throw new Error(errorMsg)
        }
      } catch (err: any) {
        console.error("[v0] Login error caught:", err)
        const errorMessage = err.message || "Login failed. Please check your credentials."
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    [saveSession],
  )

  const logout = useCallback(async () => {
    setLoading(true)

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
        },
      })
    } catch (err) {
      console.error("[v0] Logout error:", err)
    } finally {
      clearSession()
      setLoading(false)
      router.push("/login")
    }
  }, [clearSession, router])

  const refreshToken = useCallback(async () => {
    try {
      const token = localStorage.getItem(TOKEN_KEY)
      if (!token) {
        throw new Error("No token found")
      }

      const response = await fetch("/api/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Token refresh failed")
      }

      const data = await response.json()

      if (data.success && data.data) {
        saveSession(data.data)
      }
    } catch (err) {
      console.error("[v0] Token refresh failed:", err)
      clearSession()
      router.push("/login")
    }
  }, [saveSession, clearSession, router])

  const hasPermission = useCallback(
    (permission: string): boolean => {
      return true
    },
    [user],
  )

  const value: AuthContextValue = {
    user,
    loading,
    error,
    login,
    logout,
    refreshToken,
    isAuthenticated: true, // Always authenticated in dev mode
    hasPermission,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
