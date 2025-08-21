"use client"

import { useState } from "react"
import GlassCard from "@/components/glass-card"
import CalendarView from "@/components/calendar-view"
import BookingModal from "@/components/booking-modal"
import { Calendar, Plus, Filter } from "lucide-react"

interface CalendarClientProps {
  initialData: {
    bookings: any[]
  }
}

export default function CalendarClient({ initialData }: CalendarClientProps) {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [bookings, setBookings] = useState(initialData.bookings)

  const refreshBookings = async () => {
    window.location.reload()
  }

  return (
    <main className="lg:ml-72 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Calendar & Bookings</h1>
            <p className="text-gray-400 text-lg">Manage your wedding photography schedule</p>
          </div>

          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300">
              <Filter className="w-4 h-4" />
              Filter
            </button>
            <button
              onClick={() => setIsBookingModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              New Booking
            </button>
          </div>
        </div>

        {/* Calendar View */}
        <GlassCard className="p-6">
          <CalendarView bookings={bookings} />
        </GlassCard>

        {/* Upcoming Bookings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Upcoming Bookings</h2>
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>

            <div className="space-y-4">
              {bookings
                .filter((booking) => new Date(booking.start_date) >= new Date())
                .slice(0, 5)
                .map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"></div>
                      <div>
                        <p className="text-white font-medium group-hover:text-purple-300 transition-colors">
                          {booking.clients?.name || "Unknown Client"}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {new Date(booking.start_date).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-gray-500 text-xs capitalize">
                          {booking.duration_type.replace("_", " ")} • {booking.status}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">₹{booking.total_amount.toLocaleString()}</p>
                      <div className="flex gap-2 mt-2">
                        <button className="px-3 py-1 text-xs rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors">
                          Edit
                        </button>
                        <button className="px-3 py-1 text-xs rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Today's Schedule</h2>
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
            </div>

            <div className="space-y-4">
              {bookings
                .filter((booking) => {
                  const bookingDate = new Date(booking.start_date).toDateString()
                  const today = new Date().toDateString()
                  return bookingDate === today
                })
                .map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-medium">{booking.clients?.name}</p>
                        <p className="text-green-400 text-sm">
                          {new Date(booking.start_date).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-white text-sm">₹{booking.total_amount.toLocaleString()}</p>
                        <p className="text-green-400 text-xs capitalize">{booking.status}</p>
                      </div>
                    </div>
                  </div>
                ))}

              {bookings.filter((booking) => {
                const bookingDate = new Date(booking.start_date).toDateString()
                const today = new Date().toDateString()
                return bookingDate === today
              }).length === 0 && (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No bookings today</p>
                  <p className="text-gray-500 text-sm">Enjoy your free day!</p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        onSuccess={refreshBookings}
      />
    </main>
  )
}
