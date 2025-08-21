import ThreeBackground from "@/components/three-background"
import Sidebar from "@/components/sidebar"
import GlassCard from "@/components/glass-card"
import BookingForm from "@/components/booking-form"
import BookingCalendar from "@/components/booking-calendar"
import { createServerClient } from "@/lib/supabase/server"
import { Calendar, Plus, Filter, Search } from "lucide-react"

async function getBookingsData() {
  const supabase = createServerClient()

  try {
    // Get all bookings with client and service details
    const { data: bookings } = await supabase
      .from("bookings")
      .select(`
        *,
        clients (name, email, phone),
        booking_services (
          quantity,
          services (name, price)
        )
      `)
      .order("created_at", { ascending: false })

    // Get all clients for the booking form
    const { data: clients } = await supabase.from("clients").select("*").order("name", { ascending: true })

    // Get all services
    const { data: services } = await supabase.from("services").select("*").order("name", { ascending: true })

    // Get all packages
    const { data: packages } = await supabase.from("packages").select("*").order("name", { ascending: true })

    const { data: employees } = await supabase.from("employees").select("*").order("name", { ascending: true })

    return {
      bookings: bookings || [],
      clients: clients || [],
      services: services || [],
      packages: packages || [],
      employees: employees || [],
    }
  } catch (error) {
    console.error("Error fetching bookings data:", error)
    return {
      bookings: [],
      clients: [],
      services: [],
      packages: [],
      employees: [],
    }
  }
}

export default async function BookingsPage() {
  const data = await getBookingsData()

  const stats = {
    totalBookings: data.bookings.length,
    pendingBookings: data.bookings.filter((b) => b.status === "pending").length,
    confirmedBookings: data.bookings.filter((b) => b.status === "confirmed").length,
    completedBookings: data.bookings.filter((b) => b.status === "completed").length,
  }

  return (
    <div className="min-h-screen">
      <ThreeBackground />
      <Sidebar />

      <main className="lg:ml-72 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Booking Management</h1>
              <p className="text-gray-400 text-lg">Create and manage wedding photography bookings</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  className="pl-10 pr-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300">
                <Filter className="w-4 h-4" />
                Filter
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Total Bookings</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.totalBookings}</p>
                </div>
                <Calendar className="w-8 h-8 text-blue-400" />
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Pending</p>
                  <p className="text-2xl font-bold text-orange-400 mt-1">{stats.pendingBookings}</p>
                </div>
                <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse"></div>
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Confirmed</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">{stats.confirmedBookings}</p>
                </div>
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Completed</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">{stats.completedBookings}</p>
                </div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
            </GlassCard>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Form */}
            <div className="lg:col-span-2">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white">Create New Booking</h2>
                  <Plus className="w-5 h-5 text-purple-400" />
                </div>
                <BookingForm
                  clients={data.clients}
                  services={data.services}
                  packages={data.packages}
                  employees={data.employees}
                />
              </GlassCard>
            </div>

            {/* Booking Calendar */}
            <div>
              <BookingCalendar bookings={data.bookings} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
