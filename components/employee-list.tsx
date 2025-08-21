"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { User, Phone, Mail, Edit, Trash2, Plus, DollarSign, Calendar, Briefcase, Users } from "lucide-react"
import GlassCard from "./glass-card"
import {
  createEmployee,
  updateEmployee,
  deleteEmployee,
  assignWork,
  getAvailableBookings,
} from "@/lib/actions/employees"

interface Employee {
  id: string
  name: string
  email: string
  phone: string
  role: string
  hourly_rate: number
  created_at: string
  totalAssignments: number
  totalEarnings: number
  activeAssignments: number
}

interface Booking {
  id: string
  start_date: string
  end_date: string
  status: string
  clients: {
    name: string
  } | null
}

interface EmployeeListProps {
  employees: Employee[]
}

export default function EmployeeList({ employees }: EmployeeListProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState<Employee | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<Employee | null>(null)
  const [showAssignModal, setShowAssignModal] = useState<Employee | null>(null)
  const [availableBookings, setAvailableBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const [newEmployee, setNewEmployee] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    hourly_rate: 0,
  })

  const [editEmployee, setEditEmployee] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    hourly_rate: 0,
  })

  const [workAssignment, setWorkAssignment] = useState({
    booking_id: "",
    expected_hours: 8,
    rate_per_hour: 0,
    notes: "",
  })

  // Load available bookings when assign modal opens
  useEffect(() => {
    if (showAssignModal) {
      loadAvailableBookings()
      setWorkAssignment((prev) => ({
        ...prev,
        rate_per_hour: showAssignModal.hourly_rate,
      }))
    }
  }, [showAssignModal])

  useEffect(() => {
    if (showEditModal) {
      setEditEmployee({
        name: showEditModal.name,
        email: showEditModal.email,
        phone: showEditModal.phone,
        role: showEditModal.role,
        hourly_rate: showEditModal.hourly_rate,
      })
    }
  }, [showEditModal])

  useEffect(() => {
    const handleOpenAddModal = () => setShowAddModal(true)
    window.addEventListener("openAddEmployeeModal", handleOpenAddModal)
    return () => window.removeEventListener("openAddEmployeeModal", handleOpenAddModal)
  }, [])

  const loadAvailableBookings = async () => {
    const result = await getAvailableBookings()
    if (result.success) {
      setAvailableBookings(result.data)
    }
  }

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await createEmployee(newEmployee)
      if (result.success) {
        setMessage({ type: "success", text: "Employee added successfully!" })
        setNewEmployee({ name: "", email: "", phone: "", role: "", hourly_rate: 0 })
        setShowAddModal(false)
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: "error", text: result.error || "Failed to add employee" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while adding employee" })
    } finally {
      setLoading(false)
    }
  }

  const handleEditEmployee = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!showEditModal) return

    setLoading(true)

    try {
      const result = await updateEmployee(showEditModal.id, editEmployee)
      if (result.success) {
        setMessage({ type: "success", text: "Employee updated successfully!" })
        setShowEditModal(null)
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: "error", text: result.error || "Failed to update employee" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while updating employee" })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteEmployee = async () => {
    if (!showDeleteModal) return

    setLoading(true)

    try {
      const result = await deleteEmployee(showDeleteModal.id)
      if (result.success) {
        setMessage({ type: "success", text: "Employee deleted successfully!" })
        setShowDeleteModal(null)
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: "error", text: result.error || "Failed to delete employee" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while deleting employee" })
    } finally {
      setLoading(false)
    }
  }

  const handleAssignWork = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!showAssignModal) return

    setLoading(true)

    try {
      const result = await assignWork({
        employee_id: showAssignModal.id,
        ...workAssignment,
      })
      if (result.success) {
        setMessage({ type: "success", text: "Work assigned successfully!" })
        setWorkAssignment({ booking_id: "", expected_hours: 8, rate_per_hour: 0, notes: "" })
        setShowAssignModal(null)
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: "error", text: result.error || "Failed to assign work" })
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while assigning work" })
    } finally {
      setLoading(false)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case "photographer":
        return "bg-blue-500/20 text-blue-400 border border-blue-500/30"
      case "videographer":
        return "bg-purple-500/20 text-purple-400 border border-purple-500/30"
      case "editor":
        return "bg-green-500/20 text-green-400 border border-green-500/30"
      case "assistant":
        return "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
      case "manager":
        return "bg-red-500/20 text-red-400 border border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border border-gray-500/30"
    }
  }

  return (
    <>
      {/* Success/Error Messages */}
      {message && (
        <div
          className={`fixed top-4 right-4 p-4 rounded-xl backdrop-blur-md z-50 ${
            message.type === "success"
              ? "bg-green-500/20 border border-green-500/30 text-green-400"
              : "bg-red-500/20 border border-red-500/30 text-red-400"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-4">
        {employees.length > 0 ? (
          employees.map((employee) => (
            <div
              key={employee.id}
              className="p-6 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-all duration-300 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">{employee.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg group-hover:text-purple-300 transition-colors">
                      {employee.name}
                    </h3>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <Mail className="w-3 h-3" />
                        {employee.email}
                      </div>
                      <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <Phone className="w-3 h-3" />
                        {employee.phone}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(employee.role)}`}>
                        {employee.role}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {/* Employee Stats */}
                  <div className="hidden md:flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-white font-semibold">₹{employee.hourly_rate}</p>
                      <p className="text-gray-400 text-xs">Per Hour</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAssignModal(employee)}
                      className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                      title="Assign Work"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSelectedEmployee(employee)}
                      className="p-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                      title="View Details"
                    >
                      <User className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowEditModal(employee)}
                      className="p-2 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                      title="Edit Employee"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(employee)}
                      className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                      title="Delete Employee"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">No employees yet</h3>
            <p className="text-gray-400 mb-6">Start by adding your first team member</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
            >
              Add Your First Employee
            </button>
          </div>
        )}
      </div>

      {/* Employee Detail Modal */}
      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <GlassCard className="p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Employee Details</h2>
              <button
                onClick={() => setSelectedEmployee(null)}
                className="text-gray-400 hover:text-white transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Employee Info */}
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">{selectedEmployee.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="text-white font-bold text-xl">{selectedEmployee.name}</h3>
                  <p className="text-purple-400 font-medium">{selectedEmployee.role}</p>
                  <p className="text-gray-400">Joined {new Date(selectedEmployee.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-sm">Email</span>
                  </div>
                  <p className="text-white">{selectedEmployee.email}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Phone className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-sm">Phone</span>
                  </div>
                  <p className="text-white">{selectedEmployee.phone}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Briefcase className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-400 text-sm">Total Jobs</span>
                  </div>
                  <p className="text-white font-bold text-2xl">{selectedEmployee.totalAssignments}</p>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-gray-400 text-sm">Total Earned</span>
                  </div>
                  <p className="text-white font-bold text-xl">₹{selectedEmployee.totalEarnings.toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-orange-400" />
                    <span className="text-gray-400 text-sm">Active Jobs</span>
                  </div>
                  <p className="text-white font-bold text-2xl">{selectedEmployee.activeAssignments}</p>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-sm">Hourly Rate</span>
                  </div>
                  <p className="text-white font-bold text-xl">₹{selectedEmployee.hourly_rate}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setSelectedEmployee(null)
                    setShowAssignModal(selectedEmployee)
                  }}
                  className="flex-1 px-6 py-3 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all duration-300"
                >
                  Assign Work
                </button>
                <button
                  onClick={() => {
                    setSelectedEmployee(null)
                    setShowEditModal(selectedEmployee)
                  }}
                  className="flex-1 px-6 py-3 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all duration-300"
                >
                  Edit Employee
                </button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="p-6 max-w-md w-full rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Add New Employee</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-white transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Name *</label>
                <input
                  type="text"
                  value={newEmployee.name}
                  onChange={(e) => setNewEmployee((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="Employee name"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Email *</label>
                <input
                  type="email"
                  value={newEmployee.email}
                  onChange={(e) => setNewEmployee((prev) => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="employee@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Phone *</label>
                <input
                  type="tel"
                  value={newEmployee.phone}
                  onChange={(e) => setNewEmployee((prev) => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="+91 9876543210"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Role *</label>
                <select
                  value={newEmployee.role}
                  onChange={(e) => setNewEmployee((prev) => ({ ...prev, role: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  required
                >
                  <option value="">Select role...</option>
                  <option value="Photographer">Photographer</option>
                  <option value="Videographer">Videographer</option>
                  <option value="Editor">Editor</option>
                  <option value="Assistant">Assistant</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Hourly Rate (₹) *</label>
                <input
                  type="number"
                  value={newEmployee.hourly_rate || ""}
                  onChange={(e) => setNewEmployee((prev) => ({ ...prev, hourly_rate: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="500"
                  min="0"
                  required
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? "Adding..." : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="p-6 max-w-md w-full rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Edit Employee</h2>
              <button
                onClick={() => setShowEditModal(null)}
                className="text-gray-400 hover:text-white transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditEmployee} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Name *</label>
                <input
                  type="text"
                  value={editEmployee.name}
                  onChange={(e) => setEditEmployee((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Email *</label>
                <input
                  type="email"
                  value={editEmployee.email}
                  onChange={(e) => setEditEmployee((prev) => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Phone *</label>
                <input
                  type="tel"
                  value={editEmployee.phone}
                  onChange={(e) => setEditEmployee((prev) => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Role *</label>
                <select
                  value={editEmployee.role}
                  onChange={(e) => setEditEmployee((prev) => ({ ...prev, role: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  required
                >
                  <option value="Photographer">Photographer</option>
                  <option value="Videographer">Videographer</option>
                  <option value="Editor">Editor</option>
                  <option value="Assistant">Assistant</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Hourly Rate (₹) *</label>
                <input
                  type="number"
                  value={editEmployee.hourly_rate || ""}
                  onChange={(e) => setEditEmployee((prev) => ({ ...prev, hourly_rate: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  min="0"
                  required
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(null)}
                  className="flex-1 px-6 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Update Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="p-6 max-w-md w-full rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Delete Employee</h2>
              <button
                onClick={() => setShowDeleteModal(null)}
                className="text-gray-400 hover:text-white transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            <div className="mb-6">
              <p className="text-gray-400 mb-2">Are you sure you want to delete this employee?</p>
              <div className="p-4 rounded-xl bg-red-500/10 backdrop-blur-md border border-red-500/20">
                <p className="text-white font-semibold">{showDeleteModal.name}</p>
                <p className="text-red-400 text-sm">{showDeleteModal.role}</p>
              </div>
              <p className="text-gray-500 text-sm mt-2">This action cannot be undone.</p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="flex-1 px-6 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteEmployee}
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-medium hover:from-red-600 hover:to-red-700 transition-all duration-300 disabled:opacity-50"
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete Employee"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Work Assignment Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="p-6 max-w-md w-full rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Assign Work</h2>
              <button
                onClick={() => setShowAssignModal(null)}
                className="text-gray-400 hover:text-white transition-colors text-2xl"
              >
                ×
              </button>
            </div>

            <div className="mb-4">
              <p className="text-gray-400">Assigning work to:</p>
              <p className="text-white font-semibold text-lg">{showAssignModal.name}</p>
              <p className="text-purple-400">{showAssignModal.role}</p>
            </div>

            <form onSubmit={handleAssignWork} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Select Booking *</label>
                <select
                  value={workAssignment.booking_id}
                  onChange={(e) => setWorkAssignment((prev) => ({ ...prev, booking_id: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  required
                >
                  <option value="">Choose a booking...</option>
                  {availableBookings.map((booking) => (
                    <option key={booking.id} value={booking.id}>
                      {booking.clients?.name || "Unknown Client"} - {new Date(booking.start_date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Expected Hours</label>
                <input
                  type="number"
                  value={workAssignment.expected_hours || ""}
                  onChange={(e) => setWorkAssignment((prev) => ({ ...prev, expected_hours: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="8"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Rate Override (₹/hour)</label>
                <input
                  type="number"
                  value={workAssignment.rate_per_hour || ""}
                  onChange={(e) => setWorkAssignment((prev) => ({ ...prev, rate_per_hour: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder={`Default: ₹${showAssignModal.hourly_rate}`}
                  min="0"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Notes</label>
                <textarea
                  value={workAssignment.notes}
                  onChange={(e) => setWorkAssignment((prev) => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
                  rows={3}
                  placeholder="Additional notes or requirements..."
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(null)}
                  className="flex-1 px-6 py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-medium hover:from-green-600 hover:to-green-700 transition-all duration-300 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? "Assigning..." : "Assign Work"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
