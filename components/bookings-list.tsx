"use client"

import { Calendar, DollarSign, User, Clock } from "lucide-react"

interface Booking {
  id: string
  start_date: string
  status: string
  total_amount: number
  duration_type: string
  clients: {
    name: string
    email: string
    phone: string
  } | null
}

interface BookingsListProps {
  bookings: Booking[]
}

export default function BookingsList({ bookings }: BookingsListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-400 bg-green-500/20"
      case "confirmed":
        return "text-blue-400 bg-blue-500/20"
      case "pending":
        return "text-orange-400 bg-orange-500/20"
      default:
        return "text-red-400 bg-red-500/20"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="space-y-4">
      {bookings.length > 0 ? (
        bookings.map((booking) => (
          <div
            key={booking.id}
            className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-purple-400" />
                <span className="text-white font-medium group-hover:text-purple-300 transition-colors">
                  {booking.clients?.name || "Unknown Client"}
                </span>
              </div>
              <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                {booking.status}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <Calendar className="w-3 h-3" />
                <span>{formatDate(booking.start_date)}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <Clock className="w-3 h-3" />
                <span className="capitalize">{booking.duration_type.replace("_", " ")}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <DollarSign className="w-3 h-3" />
                <span className="text-white font-semibold">₹{booking.total_amount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8">
          <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No bookings yet</p>
          <p className="text-gray-500 text-sm">Create your first booking to get started</p>
        </div>
      )}
    </div>
  )
}
