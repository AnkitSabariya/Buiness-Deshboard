"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Eye } from "lucide-react"
import GlassCard from "./glass-card"

interface Booking {
  id: string
  start_date: string
  end_date: string
  status: string
  total_amount: number
  duration_type: string
  clients: {
    name: string
    email: string
    phone: string
  } | null
  booking_services: Array<{
    quantity: number
    services: {
      name: string
      price: number
    }
  }>
}

interface CalendarViewProps {
  bookings: Booking[]
}

export default function CalendarView({ bookings }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }

    return days
  }

  const getBookingsForDate = (day: number | null) => {
    if (!day) return []

    const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString()
    return bookings.filter((booking) => new Date(booking.start_date).toDateString() === dateStr)
  }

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "confirmed":
        return "bg-blue-500"
      case "pending":
        return "bg-orange-500"
      default:
        return "bg-red-500"
    }
  }

  const days = getDaysInMonth(currentDate)

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-white">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth("prev")}
              className="p-2 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigateMonth("next")}
              className="p-2 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          onClick={() => setCurrentDate(new Date())}
          className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
        >
          Today
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Day headers */}
        {daysOfWeek.map((day) => (
          <div key={day} className="p-4 text-center">
            <span className="text-gray-400 font-medium text-sm">{day}</span>
          </div>
        ))}

        {/* Calendar days */}
        {days.map((day, index) => {
          const dayBookings = getBookingsForDate(day)
          const isToday =
            day &&
            new Date().toDateString() ===
              new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString()

          return (
            <div
              key={index}
              className={`min-h-[120px] p-2 border border-white/10 rounded-lg transition-all duration-300 hover:bg-white/5 ${
                isToday ? "bg-purple-500/20 border-purple-500/50" : "bg-white/5"
              }`}
            >
              {day && (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${isToday ? "text-purple-300" : "text-white"}`}>{day}</span>
                    {dayBookings.length > 0 && <span className="text-xs text-gray-400">{dayBookings.length}</span>}
                  </div>

                  <div className="space-y-1">
                    {dayBookings.slice(0, 2).map((booking) => (
                      <div
                        key={booking.id}
                        onClick={() => setSelectedBooking(booking)}
                        className="p-1 rounded text-xs cursor-pointer hover:scale-105 transition-transform duration-200 bg-white/10 border border-white/20"
                      >
                        <div className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${getStatusColor(booking.status)}`}></div>
                          <span className="text-white truncate text-[10px]">{booking.clients?.name || "Unknown"}</span>
                        </div>
                      </div>
                    ))}

                    {dayBookings.length > 2 && (
                      <div className="text-[10px] text-gray-400 text-center">+{dayBookings.length - 2} more</div>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <GlassCard className="p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-white">Booking Details</h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-sm">Client</p>
                <p className="text-white font-medium">{selectedBooking.clients?.name}</p>
                <p className="text-gray-400 text-sm">{selectedBooking.clients?.email}</p>
              </div>

              <div>
                <p className="text-gray-400 text-sm">Date & Duration</p>
                <p className="text-white">{new Date(selectedBooking.start_date).toLocaleDateString()}</p>
                <p className="text-gray-400 text-sm capitalize">{selectedBooking.duration_type.replace("_", " ")}</p>
              </div>

              <div>
                <p className="text-gray-400 text-sm">Services</p>
                <div className="space-y-1">
                  {selectedBooking.booking_services.map((service, index) => (
                    <p key={index} className="text-white text-sm">
                      {service.services.name} × {service.quantity}
                    </p>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-gray-400 text-sm">Total Amount</p>
                <p className="text-white font-semibold text-lg">₹{selectedBooking.total_amount.toLocaleString()}</p>
                <p className={`text-sm capitalize ${getStatusColor(selectedBooking.status).replace("bg-", "text-")}`}>
                  {selectedBooking.status}
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button className="flex-1 px-4 py-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors">
                  <Eye className="w-4 h-4 inline mr-2" />
                  View Details
                </button>
                <button className="flex-1 px-4 py-2 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-colors">
                  Edit Booking
                </button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}
