import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface GlassCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

export default function GlassCard({ children, className, hover = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        "backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-2xl",
        hover && "transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:shadow-3xl hover:scale-105",
        className,
      )}
    >
      {children}
    </div>
  )
}
