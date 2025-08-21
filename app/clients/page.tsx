import ThreeBackground from "@/components/three-background"
import Sidebar from "@/components/sidebar"
import GlassCard from "@/components/glass-card"
import ClientList from "@/components/client-list"
import { createServerClient } from "@/lib/supabase/server"
import { Users, Plus, Search, Filter } from "lucide-react"

async function getClientsData() {
  const supabase = createServerClient()

  try {
    // Get all clients with their booking counts and total spent
    const { data: clients } = await supabase
      .from("clients")
      .select(`
        *,
        bookings (
          id,
          total_amount,
          status,
          start_date
        )
      `)
      .order("created_at", { ascending: false })

    // Calculate stats for each client
    const clientsWithStats =
      clients?.map((client) => {
        const bookings = client.bookings || []
        const totalBookings = bookings.length
        const totalSpent = bookings
          .filter((booking) => booking.status === "completed")
          .reduce((sum, booking) => sum + (booking.total_amount || 0), 0)
        const lastBooking = bookings.length > 0 ? bookings[0].start_date : null

        return {
          ...client,
          totalBookings,
          totalSpent,
          lastBooking,
        }
      }) || []

    return {
      clients: clientsWithStats,
      totalClients: clients?.length || 0,
      activeClients:
        clients?.filter((client) =>
          client.bookings?.some((booking) => booking.status === "confirmed" || booking.status === "pending"),
        ).length || 0,
    }
  } catch (error) {
    console.error("Error fetching clients data:", error)
    return {
      clients: [],
      totalClients: 0,
      activeClients: 0,
    }
  }
}

export default async function ClientsPage() {
  const data = await getClientsData()

  return (
    <div className="min-h-screen">
      <ThreeBackground />
      <Sidebar />

      <main className="lg:ml-72 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Client Management</h1>
              <p className="text-gray-400 text-lg">Manage your wedding photography clients</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search clients..."
                  className="pl-10 pr-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300">
                <Filter className="w-4 h-4" />
                Filter
              </button>
              <button className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105">
                <Plus className="w-4 h-4" />
                Add Client
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Total Clients</p>
                  <p className="text-3xl font-bold text-white mt-1">{data.totalClients}</p>
                  <p className="text-green-400 text-sm mt-2">+12% from last month</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Active Clients</p>
                  <p className="text-3xl font-bold text-white mt-1">{data.activeClients}</p>
                  <p className="text-green-400 text-sm mt-2">+8% from last month</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Avg. Client Value</p>
                  <p className="text-3xl font-bold text-white mt-1">
                    ₹
                    {data.totalClients > 0
                      ? Math.round(
                          data.clients.reduce((sum, client) => sum + client.totalSpent, 0) / data.totalClients,
                        ).toLocaleString()
                      : 0}
                  </p>
                  <p className="text-green-400 text-sm mt-2">+15% from last month</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Client List */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">All Clients</h2>
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <span>{data.clients.length} clients</span>
              </div>
            </div>

            <ClientList clients={data.clients} />
          </GlassCard>
        </div>
      </main>
    </div>
  )
}
