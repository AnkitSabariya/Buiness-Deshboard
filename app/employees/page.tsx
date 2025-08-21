import ThreeBackground from "@/components/three-background"
import Sidebar from "@/components/sidebar"
import GlassCard from "@/components/glass-card"
import EmployeeList from "@/components/employee-list"
import EmployeeExpenses from "@/components/employee-expenses"
import AddEmployeeModal from "@/components/add-employee-modal"
import { createServerClient } from "@/lib/supabase/server"
import { Users, DollarSign, Briefcase, TrendingUp } from "lucide-react"

async function getEmployeesData() {
  const supabase = createServerClient()

  try {
    // Get all employees with their work assignments
    const { data: employees } = await supabase
      .from("employees")
      .select(`
        *,
        booking_assignments (
          id,
          booking_id,
          hours_assigned,
          rate_per_hour,
          total_charge,
          bookings (
            id,
            start_date,
            clients (name)
          )
        )
      `)
      .order("created_at", { ascending: false })

    // Calculate stats for each employee
    const employeesWithStats =
      employees?.map((employee) => {
        const assignments = employee.booking_assignments || []
        const totalAssignments = assignments.length
        const totalEarnings = assignments.reduce((sum, assignment) => sum + (assignment.total_charge || 0), 0)
        const activeAssignments = assignments.length // All assignments are considered active

        return {
          ...employee,
          totalAssignments,
          totalEarnings,
          activeAssignments,
        }
      }) || []

    // Get recent work assignments
    const { data: recentAssignments } = await supabase
      .from("booking_assignments")
      .select(`
        *,
        employees (name, role),
        bookings (
          start_date,
          clients (name)
        )
      `)
      .order("created_at", { ascending: false })
      .limit(10)

    return {
      employees: employeesWithStats,
      recentAssignments: recentAssignments || [],
      totalEmployees: employees?.length || 0,
      activeEmployees: employees?.length || 0, // All employees are active since no status field
    }
  } catch (error) {
    console.error("Error fetching employees data:", error)
    return {
      employees: [],
      recentAssignments: [],
      totalEmployees: 0,
      activeEmployees: 0,
    }
  }
}

export default async function EmployeesPage() {
  const data = await getEmployeesData()

  const totalPayroll = data.employees.reduce((sum, emp) => sum + emp.totalEarnings, 0)
  const avgEarnings = data.totalEmployees > 0 ? totalPayroll / data.totalEmployees : 0

  return (
    <div className="min-h-screen">
      <ThreeBackground />
      <Sidebar />

      <main className="lg:ml-72 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Employee Management</h1>
              <p className="text-gray-400 text-lg">Manage your wedding studio team and track their work</p>
            </div>

            <div className="flex items-center gap-4">
              <AddEmployeeModal />
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Total Employees</p>
                  <p className="text-3xl font-bold text-white mt-1">{data.totalEmployees}</p>
                  <p className="text-green-400 text-sm mt-2">+2 this month</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Active Employees</p>
                  <p className="text-3xl font-bold text-white mt-1">{data.activeEmployees}</p>
                  <p className="text-green-400 text-sm mt-2">All active</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-white" />
                </div>
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Total Payroll</p>
                  <p className="text-3xl font-bold text-white mt-1">₹{totalPayroll.toLocaleString()}</p>
                  <p className="text-green-400 text-sm mt-2">+15% from last month</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
            </GlassCard>

            <GlassCard hover className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm font-medium">Avg. Earnings</p>
                  <p className="text-3xl font-bold text-white mt-1">₹{Math.round(avgEarnings).toLocaleString()}</p>
                  <p className="text-green-400 text-sm mt-2">Per employee</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Employee List */}
            <div className="lg:col-span-2">
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white">Team Members</h2>
                  <Users className="w-5 h-5 text-gray-400" />
                </div>
                <EmployeeList employees={data.employees} />
              </GlassCard>
            </div>

            {/* Recent Work & Expenses */}
            <div>
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white">Recent Work</h2>
                  <Briefcase className="w-5 h-5 text-gray-400" />
                </div>
                <EmployeeExpenses assignments={data.recentAssignments} />
              </GlassCard>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
