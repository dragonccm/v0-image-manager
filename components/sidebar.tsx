"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Images, Video, Settings, LogOut } from "lucide-react"
import type { User } from "@supabase/supabase-js"

interface SidebarProps {
  user: User | null
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  const isActive = (path: string) => pathname === path

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Trang chủ" },
    { href: "/images", icon: Images, label: "Hình ảnh" },
    { href: "/videos", icon: Video, label: "Video" },
    { href: "/settings", icon: Settings, label: "Cài đặt" },
  ]

  return (
    <aside className="w-64 border-r border-border bg-card h-full flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center group-hover:shadow-lg transition-shadow">
            <svg className="w-6 h-6 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold text-foreground">CloudflareHub</h1>
            <p className="text-xs text-muted-foreground">Quản lý media</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}>
            <button
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive(href)
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-foreground hover:bg-muted/50 active:bg-muted"
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium">{label}</span>
            </button>
          </Link>
        ))}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-border space-y-4">
        <div className="px-4 py-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors">
          <p className="text-xs text-muted-foreground">Đăng nhập bởi</p>
          <p className="text-sm font-medium text-foreground truncate" title={user?.email}>
            {user?.email?.split("@")[0] || "User"}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleLogout}
          className="w-full gap-2 bg-transparent hover:bg-red-50 hover:text-red-600 hover:border-red-200"
        >
          <LogOut className="w-4 h-4" />
          Đăng xuất
        </Button>
      </div>
    </aside>
  )
}
