"use client"

import type React from "react"

import { useState } from "react"
import { X, Plus, Minus } from "lucide-react"
import GlassCard from "./glass-card"
import { createBooking } from "@/lib/actions/bookings"

interface BookingModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function BookingModal({ isOpen, onClose, onSuccess }: BookingModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    startDate: "",
    endDate: "",
    durationType: "one_day",
    services: [] as Array<{ id: string; name: string; price: number; quantity: number }>,
    advanceAmount: 0,
    specialRequirements: "",
  })

  const availableServices = [
    { id: "1", name: "Photography", price: 25000 },
    { id: "2", name: "Videography", price: 35000 },
    { id: "3", name: "Candid Photography", price: 20000 },
    { id: "4", name: "Cinematic Video", price: 45000 },
    { id: "5", name: "Drone Photography", price: 15000 },
  ]

  const addService = (service: (typeof availableServices)[0]) => {
    const existingService = formData.services.find((s) => s.id === service.id)
    if (existingService) {
      setFormData((prev) => ({
        ...prev,
        services: prev.services.map((s) => (s.id === service.id ? { ...s, quantity: s.quantity + 1 } : s)),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        services: [...prev.services, { ...service, quantity: 1 }],
      }))
    }
  }

  const removeService = (serviceId: string) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId),
    }))
  }

  const updateServiceQuantity = (serviceId: string, quantity: number) => {
    if (quantity <= 0) {
      removeService(serviceId)
      return
    }

    setFormData((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, quantity } : s)),
    }))
  }

  const totalAmount = formData.services.reduce((sum, service) => sum + service.price * service.quantity, 0)
  const pendingAmount = totalAmount - formData.advanceAmount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const bookingData = {
        clientName: formData.clientName,
        clientEmail: formData.clientEmail,
        clientPhone: formData.clientPhone,
        startDate: formData.startDate,
        endDate: formData.endDate || formData.startDate,
        durationType: formData.durationType,
        services: formData.services.map((service) => ({
          serviceId: service.id,
          quantity: service.quantity,
          priceAtBooking: service.price,
        })),
        advanceAmount: formData.advanceAmount,
        totalAmount,
        pendingAmount,
        specialRequirements: formData.specialRequirements,
        employees: [],
      }

      await createBooking(bookingData)

      // Reset form
      setFormData({
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        startDate: "",
        endDate: "",
        durationType: "one_day",
        services: [],
        advanceAmount: 0,
        specialRequirements: "",
      })

      onSuccess()
      onClose()
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to create booking")
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <GlassCard className="p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Create New Booking</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Client Name *</label>
              <input
                type="text"
                required
                value={formData.clientName}
                onChange={(e) => setFormData((prev) => ({ ...prev, clientName: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="Enter client name"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Email *</label>
              <input
                type="email"
                required
                value={formData.clientEmail}
                onChange={(e) => setFormData((prev) => ({ ...prev, clientEmail: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="client@example.com"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Phone *</label>
              <input
                type="tel"
                required
                value={formData.clientPhone}
                onChange={(e) => setFormData((prev) => ({ ...prev, clientPhone: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="+91 9876543210"
              />
            </div>
          </div>

          {/* Date and Duration */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Start Date *</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">End Date</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData((prev) => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Duration Type *</label>
              <select
                value={formData.durationType}
                onChange={(e) => setFormData((prev) => ({ ...prev, durationType: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              >
                <option value="half_day">Half Day</option>
                <option value="one_day">One Day</option>
                <option value="multi_day">Multi Day</option>
              </select>
            </div>
          </div>

          {/* Services */}
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-4">Services *</label>

            {/* Available Services */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
              {availableServices.map((service) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => addService(service)}
                  className="p-4 rounded-xl bg-white/5 border border-white/10 text-left hover:bg-white/10 transition-all duration-300 group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium group-hover:text-purple-300 transition-colors">
                        {service.name}
                      </p>
                      <p className="text-gray-400 text-sm">₹{service.price.toLocaleString()}</p>
                    </div>
                    <Plus className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors" />
                  </div>
                </button>
              ))}
            </div>

            {/* Selected Services */}
            {formData.services.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-white font-medium">Selected Services:</h4>
                {formData.services.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-purple-500/10 border border-purple-500/20"
                  >
                    <div>
                      <p className="text-white font-medium">{service.name}</p>
                      <p className="text-gray-400 text-sm">₹{service.price.toLocaleString()} each</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateServiceQuantity(service.id, service.quantity - 1)}
                          className="p-1 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-white font-medium w-8 text-center">{service.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateServiceQuantity(service.id, service.quantity + 1)}
                          className="p-1 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeService(service.id)}
                        className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all duration-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Advance Amount</label>
              <input
                type="number"
                min="0"
                max={totalAmount}
                value={formData.advanceAmount}
                onChange={(e) => setFormData((prev) => ({ ...prev, advanceAmount: Number(e.target.value) }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Special Requirements</label>
              <textarea
                value={formData.specialRequirements}
                onChange={(e) => setFormData((prev) => ({ ...prev, specialRequirements: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
                rows={3}
                placeholder="Any special requirements..."
              />
            </div>
          </div>

          {/* Summary */}
          {formData.services.length > 0 && (
            <div className="p-6 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
              <h4 className="text-white font-semibold mb-4">Booking Summary</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-gray-400 text-sm">Total Amount</p>
                  <p className="text-2xl font-bold text-white">₹{totalAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Advance Paid</p>
                  <p className="text-2xl font-bold text-green-400">₹{formData.advanceAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Pending Amount</p>
                  <p className="text-2xl font-bold text-orange-400">₹{pendingAmount.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || formData.services.length === 0}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
            >
              {isLoading ? "Creating..." : "Create Booking"}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
