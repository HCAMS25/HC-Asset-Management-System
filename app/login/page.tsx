"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Lock, Mail, User, Building2, Shield } from "lucide-react"

const demoUsers = [
  {
    email: "admin@fams.gov",
    password: "Admin@123",
    name: "System Administrator",
    role: "Super Admin",
    mda: "ICT Department",
    icon: Shield,
    color: "from-purple-500 to-purple-600",
  },
  {
    email: "officer@fams.gov",
    password: "Officer@123",
    name: "John Doe",
    role: "Asset Officer",
    mda: "Finance Ministry",
    icon: User,
    color: "from-blue-500 to-blue-600",
  },
  {
    email: "finance@fams.gov",
    password: "Finance@123",
    name: "Jane Smith",
    role: "Finance Officer",
    mda: "Finance Ministry",
    icon: Building2,
    color: "from-green-500 to-green-600",
  },
  {
    email: "depthead@fams.gov",
    password: "DeptHead@123",
    name: "Michael Johnson",
    role: "Department Head",
    mda: "Works Ministry",
    icon: User,
    color: "from-orange-500 to-orange-600",
  },
  {
    email: "verification@fams.gov",
    password: "Verify@123",
    name: "Sarah Williams",
    role: "Verification Officer",
    mda: "Audit Department",
    icon: User,
    color: "from-teal-500 to-teal-600",
  },
]

export default function LoginPage() {
  const { login, loading, error } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [localError, setLocalError] = useState("")

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLocalError("")

    console.log("[v0] Login form submitted with:", { email, password: "***" })

    try {
      console.log("[v0] Making direct fetch to /api/auth/login")
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      console.log("[v0] Response status:", response.status)
      const data = await response.json()
      console.log("[v0] Response data:", data)

      if (data.success) {
        // Store auth data in localStorage
        localStorage.setItem("fams_token", data.data.sessionToken)
        localStorage.setItem("fams_user", JSON.stringify(data.data))
        console.log("[v0] Auth data stored, redirecting to dashboard")

        // Force page reload to apply auth state
        window.location.href = "/"
      } else {
        setLocalError(data.error || "Login failed")
        console.error("[v0] Login failed:", data.error)
      }
    } catch (err: any) {
      console.error("[v0] Login error:", err)
      setLocalError(err.message || "An error occurred during login")
    }
  }

  const handleQuickLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setLocalError("")

    console.log("[v0] Quick login for:", demoEmail)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      })

      console.log("[v0] Quick login response status:", response.status)
      const data = await response.json()
      console.log("[v0] Quick login response data:", data)

      if (data.success) {
        localStorage.setItem("fams_token", data.data.sessionToken)
        localStorage.setItem("fams_user", JSON.stringify(data.data))
        console.log("[v0] Quick login successful, redirecting")
        window.location.href = "/"
      } else {
        setLocalError(data.error || "Login failed")
      }
    } catch (err: any) {
      console.error("[v0] Quick login error:", err)
      setLocalError(err.message || "An error occurred")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-50 p-4">
      <div className="w-full max-w-6xl">
        <div className="text-center mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 mb-4">
            <Lock className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Fixed Asset Management System</h1>
          <p className="text-muted-foreground">Select a demo account or sign in with your credentials</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Demo Accounts - Click to Login</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {demoUsers.map((user) => {
                const Icon = user.icon
                return (
                  <Card
                    key={user.email}
                    className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-blue-400"
                    onClick={() => handleQuickLogin(user.email, user.password)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${user.color} flex-shrink-0`}
                        >
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm mb-1">{user.name}</h3>
                          <p className="text-xs text-muted-foreground mb-2">{user.role}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                            <Building2 className="h-3 w-3" />
                            <span className="truncate">{user.mda}</span>
                          </div>
                          <div className="space-y-1">
                            <div className="font-mono text-xs bg-muted px-2 py-1 rounded truncate">{user.email}</div>
                            <div className="font-mono text-xs bg-muted px-2 py-1 rounded">{user.password}</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Login Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Manual Login</CardTitle>
                <CardDescription>Or sign in with your credentials</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {(error || localError) && (
                    <Alert variant="destructive">
                      <AlertDescription>{localError || error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="admin@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
