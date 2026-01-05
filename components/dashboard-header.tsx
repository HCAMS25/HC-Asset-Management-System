"use client"

import { Menu, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UserProfileDropdown } from "@/components/user-profile-dropdown"

interface DashboardHeaderProps {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

export default function DashboardHeader({ sidebarOpen, setSidebarOpen }: DashboardHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden">
            <Menu className="w-5 h-5" />
          </Button>
          <h2 className="text-xl font-semibold text-foreground">Asset Management</h2>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon">
            <Bell className="w-5 h-5 text-muted-foreground" />
          </Button>
          <UserProfileDropdown />
        </div>
      </div>
    </header>
  )
}

export { DashboardHeader }
