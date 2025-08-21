import ThreeBackground from "@/components/three-background"
import Sidebar from "@/components/sidebar"
import GlassCard from "@/components/glass-card"
import AnimatedCounter from "@/components/animated-counter"
import { createServerClient } from "@/lib/supabase/server"
import { getSettings } from "@/lib/actions/settings"
import {
  Camera,
  Users,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"

async function getDashboardData() {
  const supabase = createServerClient()

  try {
    const settings = await getSettings()

    // Get total clients
    const { count: totalClients } = await supabase.from("clients").select("*", { count: "exact", head: true })

    // Get total bookings
    const { count: totalBookings } = await supabase.from("bookings").select("*", { count: "exact", head: true })

    // Get pending bookings
    const { count: pendingBookings } = await supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending")

    // Get completed bookings
    const { count: completedBookings } = await supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("status", "completed")

    // Get total revenue
    const { data: revenueData } = await supabase.from("bookings").select("total_amount").eq("status", "completed")

    const totalRevenue = revenueData?.reduce((sum, booking) => sum + (booking.total_amount || 0), 0) || 0

    // Get pending amount
    const { data: pendingData } = await supabase.from("bookings").select("pending_amount").neq("status", "completed")

    const totalPending = pendingData?.reduce((sum, booking) => sum + (booking.pending_amount || 0), 0) || 0

    // Get recent bookings with client info
    const { data: recentBookings } = await supabase
      .from("bookings")
      .select(`
        *,
        clients (name, email, phone)
      `)
      .order("created_at", { ascending: false })
      .limit(5)

    // Get service booking counts
    const { data: serviceStats } = await supabase.from("booking_services").select(`
        service_id,
        services (name),
        quantity
      `)

    return {
      settings,
      totalClients: totalClients || 0,
      totalBookings: totalBookings || 0,
      pendingBookings: pendingBookings || 0,
      completedBookings: completedBookings || 0,
      totalRevenue,
      totalPending,
      recentBookings: recentBookings || [],
      serviceStats: serviceStats || [],
    }
  } catch (error) {
    console.error("Error fetching dashboard data:", error)
    return {
      settings: null,
      totalClients: 0,
      totalBookings: 0,
      pendingBookings: 0,
      completedBookings: 0,
      totalRevenue: 0,
      totalPending: 0,
      recentBookings: [],
      serviceStats: [],
    }
  }
}

export default async function Dashboard() {
  const data = await getDashboardData()

  const stats = [
    {
      title: "Total Revenue",
      value: data.totalRevenue,
      icon: DollarSign,
      color: "from-green-500 to-emerald-500",
      change: "+12.5%",
      prefix: "₹",
    },
    {
      title: "Total Bookings",
      value: data.totalBookings,
      icon: Camera,
      color: "from-blue-500 to-cyan-500",
      change: "+8.2%",
    },
    {
      title: "Total Clients",
      value: data.totalClients,
      icon: Users,
      color: "from-purple-500 to-pink-500",
      change: "+15.3%",
    },
    {
      title: "Pending Amount",
      value: data.totalPending,
      icon: Clock,
      color: "from-orange-500 to-red-500",
      change: "-5.1%",
      prefix: "₹",
    },
  ]

  return (
    <div className="min-h-screen">
      <ThreeBackground />
      <Sidebar />

      <main className="lg:ml-72 p-4 lg:p-6">
        <div className="max-w-7xl mx-auto space-y-6 lg:space-y-8">
          {/* Header */}
          <div className="text-center lg:text-left animate-slide-up">
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2 animate-shimmer">
              {data.settings?.studio_name || "Wedding Studio"} Dashboard
            </h1>
            <p className="text-gray-400 text-base lg:text-lg">
              Welcome back! Here's what's happening with your business.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {stats.map((stat, index) => (
              <GlassCard
                key={index}
                hover
                className="p-4 lg:p-6 hover-lift animate-stagger"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-400 text-xs lg:text-sm font-medium truncate">{stat.title}</p>
                    <p className="text-xl lg:text-2xl font-bold text-white mt-1">
                      <AnimatedCounter end={stat.value} prefix={stat.prefix} duration={2000 + index * 200} />
                    </p>
                    <div className="flex items-center mt-2">
                      <TrendingUp
                        className={`w-3 h-3 mr-1 ${stat.change.startsWith("+") ? "text-green-400" : "text-red-400"}`}
                      />
                      <p
                        className={`text-xs lg:text-sm ${stat.change.startsWith("+") ? "text-green-400" : "text-red-400"}`}
                      >
                        {stat.change} from last month
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center animate-float animate-glow flex-shrink-0 ml-3`}
                    style={{ animationDelay: `${index * 0.5}s` }}
                  >
                    <stat.icon className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Recent Bookings */}
            <div className="lg:col-span-2">
              <GlassCard className="p-4 lg:p-6">
                <div className="flex items-center justify-between mb-4 lg:mb-6">
                  <h2 className="text-lg lg:text-xl font-semibold text-white">Recent Bookings</h2>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-gray-400" />
                    <Link
                      href="/bookings"
                      className="text-purple-400 hover:text-purple-300 transition-colors text-sm flex items-center gap-1"
                    >
                      View All
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                <div className="space-y-3 lg:space-y-4">
                  {data.recentBookings.length > 0 ? (
                    data.recentBookings.map((booking, index) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-3 lg:p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 animate-stagger"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <div className="flex items-center space-x-3 lg:space-x-4 flex-1 min-w-0">
                          <div
                            className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                              booking.status === "completed"
                                ? "bg-green-500/20 text-green-400"
                                : booking.status === "confirmed"
                                  ? "bg-blue-500/20 text-blue-400"
                                  : booking.status === "pending"
                                    ? "bg-orange-500/20 text-orange-400"
                                    : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {booking.status === "completed" ? (
                              <CheckCircle className="w-4 h-4 lg:w-5 lg:h-5" />
                            ) : booking.status === "confirmed" ? (
                              <Calendar className="w-4 h-4 lg:w-5 lg:h-5" />
                            ) : (
                              <AlertCircle className="w-4 h-4 lg:w-5 lg:h-5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-white font-medium truncate text-sm lg:text-base">
                              {booking.clients?.name || "Unknown Client"}
                            </p>
                            <p className="text-gray-400 text-xs lg:text-sm">
                              {new Date(booking.start_date).toLocaleDateString()} •{" "}
                              {booking.duration_type.replace("_", " ")}
                            </p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-3">
                          <p className="text-white font-semibold text-sm lg:text-base">
                            ₹{booking.total_amount.toLocaleString()}
                          </p>
                          <p className="text-gray-400 text-xs lg:text-sm capitalize">{booking.status}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 lg:py-12">
                      <Calendar className="w-10 h-10 lg:w-12 lg:h-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400 text-sm lg:text-base">No bookings yet</p>
                      <Link
                        href="/bookings"
                        className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all duration-300 text-sm"
                      >
                        Create First Booking
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </div>
              </GlassCard>
            </div>

            {/* Quick Stats & Actions */}
            <div className="space-y-4 lg:space-y-6">
              {/* Booking Status */}
              <GlassCard className="p-4 lg:p-6">
                <h3 className="text-base lg:text-lg font-semibold text-white mb-3 lg:mb-4">Booking Status</h3>
                <div className="space-y-2 lg:space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm lg:text-base">Completed</span>
                    <span className="text-green-400 font-semibold text-sm lg:text-base">{data.completedBookings}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm lg:text-base">Pending</span>
                    <span className="text-orange-400 font-semibold text-sm lg:text-base">{data.pendingBookings}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm lg:text-base">Total</span>
                    <span className="text-white font-semibold text-sm lg:text-base">{data.totalBookings}</span>
                  </div>
                </div>
              </GlassCard>

              {/* Quick Actions */}
              <GlassCard className="p-4 lg:p-6">
                <h3 className="text-base lg:text-lg font-semibold text-white mb-3 lg:mb-4">Quick Actions</h3>
                <div className="space-y-2 lg:space-y-3">
                  <Link
                    href="/bookings"
                    className="w-full p-2.5 lg:p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 text-center block text-sm lg:text-base"
                  >
                    New Booking
                  </Link>
                  <Link
                    href="/clients"
                    className="w-full p-2.5 lg:p-3 rounded-xl bg-white/10 border border-white/20 text-white font-medium hover:bg-white/20 transition-all duration-300 text-center block text-sm lg:text-base"
                  >
                    Add Client
                  </Link>
                  <Link
                    href="/invoices"
                    className="w-full p-2.5 lg:p-3 rounded-xl bg-white/10 border border-white/20 text-white font-medium hover:bg-white/20 transition-all duration-300 text-center block text-sm lg:text-base"
                  >
                    Generate Invoice
                  </Link>
                </div>
              </GlassCard>

              {/* Monthly Progress */}
              <GlassCard className="p-4 lg:p-6">
                <h3 className="text-base lg:text-lg font-semibold text-white mb-3 lg:mb-4">This Month</h3>
                <div className="space-y-3 lg:space-y-4">
                  <div>
                    <div className="flex justify-between text-xs lg:text-sm mb-2">
                      <span className="text-gray-400">Revenue Goal</span>
                      <span className="text-white">75%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: "75%" }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs lg:text-sm mb-2">
                      <span className="text-gray-400">Bookings Goal</span>
                      <span className="text-white">60%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: "60%" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
