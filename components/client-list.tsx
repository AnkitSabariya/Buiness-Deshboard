"use client"

import { useState } from "react"
import { Phone, Mail, Calendar, DollarSign, Edit, Trash2, Eye } from "lucide-react"
import GlassCard from "./glass-card"

interface Client {
  id: string
  name: string
  email: string
  phone: string
  address?: string
  created_at: string
  totalBookings: number
  totalSpent: number
  lastBooking: string | null
}

interface ClientListProps {
  clients: Client[]
}

export default function ClientList({ clients }: ClientListProps) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<Client | null>(null)
  const [showEditModal, setShowEditModal] = useState<Client | null>(null)

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never"
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const getClientStatus = (client: Client) => {
    if (client.totalBookings === 0) return { status: "New", color: "text-blue-400 bg-blue-500/20" }
    if (client.lastBooking && new Date(client.lastBooking) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) {
      return { status: "Active", color: "text-green-400 bg-green-500/20" }
    }
    return { status: "Inactive", color: "text-gray-400 bg-gray-500/20" }
  }

  return (
    <>
      <div className="space-y-4">
        {clients.length > 0 ? (
          clients.map((client) => {
            const clientStatus = getClientStatus(client)
            return (
              <div
                key={client.id}
                className="p-6 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <span className="text-white font-semibold text-lg">{client.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg group-hover:text-purple-300 transition-colors">
                        {client.name}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <div className="flex items-center gap-1 text-gray-400 text-sm">
                          <Mail className="w-3 h-3" />
                          {client.email}
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 text-sm">
                          <Phone className="w-3 h-3" />
                          {client.phone}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    {/* Client Stats */}
                    <div className="hidden md:flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-white font-semibold">{client.totalBookings}</p>
                        <p className="text-gray-400 text-xs">Bookings</p>
                      </div>
                      <div className="text-center">
                        <p className="text-white font-semibold">₹{client.totalSpent.toLocaleString()}</p>
                        <p className="text-gray-400 text-xs">Total Spent</p>
                      </div>
                      <div className="text-center">
                        <p className="text-white font-semibold">{formatDate(client.lastBooking)}</p>
                        <p className="text-gray-400 text-xs">Last Booking</p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${clientStatus.color}`}>
                      {clientStatus.status}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedClient(client)}
                        className="p-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setShowEditModal(client)}
                        className="p-2 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setShowDeleteModal(client)}
                        className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile Stats */}
                <div className="md:hidden mt-4 grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-white font-semibold">{client.totalBookings}</p>
                    <p className="text-gray-400 text-xs">Bookings</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white font-semibold">₹{client.totalSpent.toLocaleString()}</p>
                    <p className="text-gray-400 text-xs">Total Spent</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white font-semibold">{formatDate(client.lastBooking)}</p>
                    <p className="text-gray-400 text-xs">Last Booking</p>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-gray-500/20 flex items-center justify-center mx-auto mb-4">
              <Phone className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">No clients yet</h3>
            <p className="text-gray-400 mb-6">Start by adding your first client to manage their bookings</p>
            <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105">
              Add Your First Client
            </button>
          </div>
        )}
      </div>

      {/* Client Detail Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <GlassCard className="p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Client Details</h2>
              <button
                onClick={() => setSelectedClient(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Client Info */}
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">{selectedClient.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <h3 className="text-white font-bold text-xl">{selectedClient.name}</h3>
                  <p className="text-gray-400">Client since {formatDate(selectedClient.created_at)}</p>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-sm">Email</span>
                  </div>
                  <p className="text-white">{selectedClient.email}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Phone className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-sm">Phone</span>
                  </div>
                  <p className="text-white">{selectedClient.phone}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-400 text-sm">Total Bookings</span>
                  </div>
                  <p className="text-white font-bold text-2xl">{selectedClient.totalBookings}</p>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-gray-400 text-sm">Total Spent</span>
                  </div>
                  <p className="text-white font-bold text-2xl">₹{selectedClient.totalSpent.toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-sm">Last Booking</span>
                  </div>
                  <p className="text-white font-bold text-lg">{formatDate(selectedClient.lastBooking)}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => {
                    setSelectedClient(null)
                    setShowEditModal(selectedClient)
                  }}
                  className="flex-1 px-6 py-3 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all duration-300"
                >
                  Edit Client
                </button>
                <button className="flex-1 px-6 py-3 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all duration-300">
                  New Booking
                </button>
                <button className="flex-1 px-6 py-3 rounded-xl bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all duration-300">
                  View History
                </button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Edit Client Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <GlassCard className="p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Edit Client</h2>
              <button
                onClick={() => setShowEditModal(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ×
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  defaultValue={showEditModal.name}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  defaultValue={showEditModal.email}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Phone</label>
                <input
                  type="tel"
                  defaultValue={showEditModal.phone}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Address</label>
                <textarea
                  defaultValue={showEditModal.address || ""}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
                  rows={3}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(null)}
                  className="flex-1 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <GlassCard className="p-6 max-w-md w-full">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Delete Client</h2>
              <p className="text-gray-400 mb-6">
                Are you sure you want to delete <span className="text-white font-medium">{showDeleteModal.name}</span>?
                This action cannot be undone.
              </p>

              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteModal(null)}
                  className="flex-1 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                >
                  Cancel
                </button>
                <button className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-medium hover:from-red-600 hover:to-red-700 transition-all duration-300">
                  Delete Client
                </button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  )
}
