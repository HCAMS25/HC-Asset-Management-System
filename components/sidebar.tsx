"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  BookOpen,
  TrendingDown,
  RefreshCw,
  Trash2,
  CheckCircle2,
  FileText,
  Settings,
  ArrowRightLeft,
  User,
} from "lucide-react"
import { useAuth } from "@/lib/auth-context"

interface SidebarProps {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

export default function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const pathname = usePathname()
  const { user } = useAuth()

  const navItems = [
    { href: "/", label: "Dashboard", icon: BarChart3 },
    { href: "/asset-register", label: "Asset Register", icon: BookOpen },
    { href: "/assets/approver-queue", label: "Asset Approvals", icon: CheckCircle2 },
    { href: "/depreciation", label: "Depreciation", icon: TrendingDown },
    { href: "/revaluation", label: "Revaluation", icon: RefreshCw },
    { href: "/disposal", label: "Disposal", icon: Trash2 },
    { href: "/transfer", label: "Transfer", icon: ArrowRightLeft },
    { href: "/verification", label: "Verification", icon: CheckCircle2 },
    { href: "/reports", label: "Reports", icon: FileText },
    { href: "/admin", label: "Admin", icon: Settings },
  ]

  const userNavItems = [
    { href: "/profile", label: "My Profile", icon: User },
    { href: "/settings", label: "Settings", icon: Settings },
  ]

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:relative z-50 w-64 h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center">
                <span className="text-sidebar-primary-foreground font-bold">FA</span>
              </div>
              <div>
                <h1 className="font-bold text-lg">FAMS</h1>
                <p className="text-xs text-sidebar-foreground/70">Asset Manager</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/10"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}

            <div className="my-4 border-t border-sidebar-border" />

            {userNavItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/10"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="text-xs text-sidebar-foreground/70 space-y-1">
              <p>Logged in as: {user?.name || "Guest"}</p>
              <p className="text-sidebar-foreground/50">{user?.role || "No role"}</p>
              <p className="mt-2">Version: 1.0.0</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export { Sidebar }
