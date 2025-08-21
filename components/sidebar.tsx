"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Calendar, Users, UserCheck, Menu, X, Camera } from "lucide-react"
import GlassCard from "./glass-card"
import { ThemeToggle } from "./theme-toggle"
import { getSettings } from "@/lib/actions/settings"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Calendar", href: "/calendar", icon: Calendar },
  { name: "Bookings", href: "/bookings", icon: Camera },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Employees", href: "/employees", icon: UserCheck },
]

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const [studioName, setStudioName] = useState("Wedding Studio")

  useEffect(() => {
    const loadStudioName = async () => {
      try {
        const settings = await getSettings()
        if (settings?.studio_name) {
          setStudioName(settings.studio_name)
        }
      } catch (error) {
        console.error("Error loading studio name:", error)
      }
    }

    loadStudioName()
  }, [])

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-xl backdrop-blur-xl bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/10 text-white hover:bg-white/20 dark:hover:bg-white/10 transition-all duration-300"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <GlassCard className="h-full m-4 p-6">
          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white dark:text-white">{studioName}</h1>
                  <p className="text-sm text-gray-400 dark:text-gray-300">Dashboard</p>
                </div>
              </div>
              <ThemeToggle />
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group",
                      isActive
                        ? "bg-white/20 dark:bg-white/10 text-white border border-white/30 dark:border-white/20"
                        : "text-gray-300 dark:text-gray-400 hover:bg-white/10 dark:hover:bg-white/5 hover:text-white dark:hover:text-white",
                    )}
                  >
                    <item.icon className={cn("w-5 h-5 transition-transform duration-300", "group-hover:scale-110")} />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                )
              })}
            </nav>

            {/* Footer */}
            <div className="pt-6 border-t border-white/10 dark:border-white/5">
              <div className="text-center text-sm text-gray-400 dark:text-gray-500">
                <p>© 2025 {studioName}</p>
                <p>Professional Photography</p>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Overlay for mobile */}
      {isOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setIsOpen(false)} />}
    </>
  )
}
