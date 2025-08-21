"use client"

import { useState, useMemo } from "react"
import GlassCard from "./glass-card"
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react"

interface Booking {
  id: string
  start_date: string
  end_date: string
  status: string
  clients: {
    name: string
  }
}

interface BookingCalendarProps {
  bookings: Booking[]
}

export default function BookingCalendar({ bookings }: BookingCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const { monthData, bookedDates } = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    // Create calendar grid
    const days = []

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }

    // Create booked dates map
    const bookedDatesMap = new Map()
    bookings.forEach((booking) => {
      const startDate = new Date(booking.start_date)
      const endDate = new Date(booking.end_date)

      // Add all dates in the booking range
      const currentBookingDate = new Date(startDate)
      while (currentBookingDate <= endDate) {
        if (currentBookingDate.getMonth() === month && currentBookingDate.getFullYear() === year) {
          const day = currentBookingDate.getDate()
          if (!bookedDatesMap.has(day)) {
            bookedDatesMap.set(day, [])
          }
          bookedDatesMap.get(day).push(booking)
        }
        currentBookingDate.setDate(currentBookingDate.getDate() + 1)
      }
    })

    return {
      monthData: {
        year,
        month,
        daysInMonth,
        days,
        monthName: firstDay.toLocaleDateString("en-US", { month: "long" }),
      },
      bookedDates: bookedDatesMap,
    }
  }, [currentDate, bookings])

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const getDateStatus = (day: number) => {
    const dayBookings = bookedDates.get(day) || []
    if (dayBookings.length === 0) return null

    const hasConfirmed = dayBookings.some((b) => b.status === "confirmed")
    const hasCancelled = dayBookings.some((b) => b.status === "cancelled")

    if (hasConfirmed && hasCancelled) return "mixed"
    if (hasConfirmed) return "confirmed"
    if (hasCancelled) return "cancelled"
    return "pending"
  }

  const getDayClasses = (day: number | null) => {
    if (!day) return "invisible"

    const status = getDateStatus(day)
    const isToday = new Date().toDateString() === new Date(monthData.year, monthData.month, day).toDateString()

    let classes =
      "relative w-full h-10 flex items-center justify-center text-sm font-medium rounded-lg transition-all duration-200 hover:bg-white/10 cursor-pointer"

    if (isToday) {
      classes += " ring-2 ring-purple-400 text-purple-300"
    } else {
      classes += " text-gray-300"
    }

    if (status) {
      switch (status) {
        case "confirmed":
          classes += " bg-green-500/20 text-green-300 hover:bg-green-500/30"
          break
        case "cancelled":
          classes += " bg-red-500/20 text-red-300 hover:bg-red-500/30"
          break
        case "pending":
          classes += " bg-orange-500/20 text-orange-300 hover:bg-orange-500/30"
          break
        case "mixed":
          classes +=
            " bg-gradient-to-br from-green-500/20 to-red-500/20 text-white hover:from-green-500/30 hover:to-red-500/30"
          break
      }
    }

    return classes
  }

  const getDayIndicator = (day: number | null) => {
    if (!day) return null

    const dayBookings = bookedDates.get(day) || []
    if (dayBookings.length === 0) return null

    return <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-current opacity-80"></div>
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <GlassCard className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-purple-400" />
          <h2 className="text-xl font-semibold text-white">Booking Calendar</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateMonth("prev")}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-all duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="px-4 py-2 rounded-lg bg-white/10 text-white font-medium min-w-[140px] text-center">
            {monthData.monthName} {monthData.year}
          </div>

          <button
            onClick={() => navigateMonth("next")}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-all duration-200"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="space-y-2">
        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="h-8 flex items-center justify-center text-xs font-medium text-gray-400 uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {monthData.days.map((day, index) => (
            <div key={index} className={getDayClasses(day)}>
              {day}
              {getDayIndicator(day)}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-green-500/30"></div>
            <span className="text-gray-400">Confirmed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-red-500/30"></div>
            <span className="text-gray-400">Cancelled</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-orange-500/30"></div>
            <span className="text-gray-400">Pending</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-400"></div>
            <span className="text-gray-400">Today</span>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
