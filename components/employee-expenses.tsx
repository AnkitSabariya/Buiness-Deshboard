"use client"

import { Calendar, DollarSign, User, Clock, CheckCircle, AlertCircle } from "lucide-react"

interface Assignment {
  id: string
  hours_worked: number
  rate_per_hour: number
  total_amount: number
  status: string
  created_at: string
  employees: {
    name: string
    role: string
  } | null
  bookings: {
    start_date: string
    clients: {
      name: string
    } | null
  } | null
}

interface EmployeeExpensesProps {
  assignments: Assignment[]
}

export default function EmployeeExpenses({ assignments }: EmployeeExpensesProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-400 bg-green-500/20"
      case "active":
        return "text-blue-400 bg-blue-500/20"
      case "pending":
        return "text-orange-400 bg-orange-500/20"
      default:
        return "text-red-400 bg-red-500/20"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4" />
      case "active":
        return <Clock className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="space-y-4">
      {assignments.length > 0 ? (
        assignments.map((assignment) => (
          <div
            key={assignment.id}
            className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-purple-400" />
                <span className="text-white font-medium">{assignment.employees?.name || "Unknown Employee"}</span>
              </div>
              <div
                className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(assignment.status)}`}
              >
                {getStatusIcon(assignment.status)}
                {assignment.status}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <span className="text-purple-400">{assignment.employees?.role}</span>
                <span>•</span>
                <span>{assignment.bookings?.clients?.name || "Unknown Client"}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-gray-400 text-sm">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{assignment.hours_worked}h</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(assignment.created_at)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-white font-semibold">
                  <DollarSign className="w-3 h-3" />
                  <span>₹{assignment.total_amount.toLocaleString()}</span>
                </div>
              </div>

              <div className="text-xs text-gray-500">Rate: ₹{assignment.rate_per_hour}/hour</div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No work assignments yet</p>
          <p className="text-gray-500 text-sm">Assign work to employees to track expenses</p>
        </div>
      )}
    </div>
  )
}
