"use client"

import type React from "react"
import { useState, useTransition, useMemo } from "react"
import { Plus, Minus, X, PackageIcon, Camera, DollarSign, CheckCircle, AlertCircle, Users, Trash2 } from "lucide-react"
import { createBooking } from "@/lib/actions/bookings"

interface Client {
  id: string
  name: string
  email: string
  phone: string
}

interface Service {
  id: string
  name: string
  price: number
  description?: string
}

interface BookingPackage {
  id: string
  name: string
  price: number
  description?: string
  services: string[]
}

interface Employee {
  id: string
  name: string
  role: string
  hourly_rate: number
}

interface BookingFormProps {
  clients: Client[]
  services: Service[]
  packages: BookingPackage[]
  employees?: Employee[]
}

export default function BookingForm({ clients, services, packages, employees = [] }: BookingFormProps) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const [formData, setFormData] = useState({
    clientId: "",
    newClient: {
      name: "",
      email: "",
      phone: "",
      address: "",
    },
    isNewClient: false,
    startDate: "",
    endDate: "",
    durationType: "one_day",
    selectedServices: [] as Array<{
      id: string
      name: string
      price: number
      quantity: number
      price_at_booking: string // Changed from number to string to support empty values
    }>,
    selectedPackage: null as BookingPackage | null,
    assignedEmployees: [] as Array<{
      id: string
      name: string
      role: string
      charge: string
      hours: string
    }>,
    advanceAmount: 0,
    specialRequirements: "",
    eventType: "wedding",
    venue: "",
  })

  const addService = (service: Service) => {
    const existingService = formData.selectedServices.find((s) => s.id === service.id)
    if (existingService) {
      setFormData((prev) => ({
        ...prev,
        selectedServices: prev.selectedServices.map((s) =>
          s.id === service.id ? { ...s, quantity: s.quantity + 1 } : s,
        ),
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        selectedServices: [
          ...prev.selectedServices,
          {
            ...service,
            quantity: 1,
            price_at_booking: "", // Set initial price to empty string instead of service.price || 0
          },
        ],
      }))
    }
  }

  const removeService = (serviceId: string) => {
    setFormData((prev) => ({
      ...prev,
      selectedServices: prev.selectedServices.filter((s) => s.id !== serviceId),
    }))
  }

  const updateServiceQuantity = (serviceId: string, quantity: number) => {
    if (quantity <= 0) {
      removeService(serviceId)
      return
    }

    setFormData((prev) => ({
      ...prev,
      selectedServices: prev.selectedServices.map((s) => (s.id === serviceId ? { ...s, quantity } : s)),
    }))
  }

  const updateServicePrice = (serviceId: string, priceValue: string) => {
    const numericPrice = Number.parseFloat(priceValue)
    let validPrice = priceValue

    // If it's a valid positive number, keep it as string
    if (!isNaN(numericPrice) && numericPrice >= 0) {
      validPrice = priceValue
    } else if (priceValue === "") {
      // Allow empty string
      validPrice = ""
    } else {
      // Reset to empty for invalid input
      validPrice = ""
    }

    setFormData((prev) => ({
      ...prev,
      selectedServices: prev.selectedServices.map((s) =>
        s.id === serviceId ? { ...s, price_at_booking: validPrice } : s,
      ),
    }))
  }

  const selectPackage = (pkg: BookingPackage) => {
    setFormData((prev) => ({
      ...prev,
      selectedPackage: pkg,
      selectedServices: [], // Clear individual services when package is selected
    }))
  }

  const clearPackage = () => {
    setFormData((prev) => ({
      ...prev,
      selectedPackage: null,
    }))
  }

  const addEmployee = (employee: Employee) => {
    if (formData.assignedEmployees.find((emp) => emp.id === employee.id)) {
      setMessage({ type: "error", text: "Employee already assigned to this booking" })
      return
    }

    setFormData((prev) => ({
      ...prev,
      assignedEmployees: [
        ...prev.assignedEmployees,
        {
          id: employee.id,
          name: employee.name,
          role: employee.role,
          charge: employee.hourly_rate.toString(),
          hours: "8",
        },
      ],
    }))
  }

  const removeEmployee = (employeeId: string) => {
    setFormData((prev) => ({
      ...prev,
      assignedEmployees: prev.assignedEmployees.filter((emp) => emp.id !== employeeId),
    }))
  }

  const updateEmployeeCharge = (employeeId: string, charge: string) => {
    const numericCharge = Number.parseFloat(charge)
    if (charge !== "" && (isNaN(numericCharge) || numericCharge < 0)) {
      return
    }

    setFormData((prev) => ({
      ...prev,
      assignedEmployees: prev.assignedEmployees.map((emp) => (emp.id === employeeId ? { ...emp, charge } : emp)),
    }))
  }

  const updateEmployeeHours = (employeeId: string, hours: string) => {
    const numericHours = Number.parseFloat(hours)
    if (hours !== "" && (isNaN(numericHours) || numericHours < 0)) {
      return
    }

    setFormData((prev) => ({
      ...prev,
      assignedEmployees: prev.assignedEmployees.map((emp) => (emp.id === employeeId ? { ...emp, hours } : emp)),
    }))
  }

  const totalAmount = useMemo(() => {
    let total = 0

    // Add service costs
    formData.selectedServices.forEach((service) => {
      const price = Number.parseFloat(service.price_at_booking) || 0
      total += price * service.quantity
    })

    // Add package cost
    if (formData.selectedPackage) {
      total += formData.selectedPackage.price
    }

    // DO NOT add employee charges to grand total
    // Employee charges are tracked separately for reference only

    return total
  }, [formData.selectedServices, formData.selectedPackage])

  const totalEmployeeCharges = useMemo(() => {
    return formData.assignedEmployees.reduce((total, employee) => {
      return total + (Number.parseFloat(employee.charge) || 0)
    }, 0)
  }, [formData.assignedEmployees])

  const pendingAmount = totalAmount - (formData.advanceAmount || 0)

  const resetForm = () => {
    setFormData({
      clientId: "",
      newClient: {
        name: "",
        email: "",
        phone: "",
        address: "",
      },
      isNewClient: false,
      startDate: "",
      endDate: "",
      durationType: "one_day",
      selectedServices: [],
      selectedPackage: null,
      assignedEmployees: [],
      advanceAmount: 0,
      specialRequirements: "",
      eventType: "wedding",
      venue: "",
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    // Validation
    if (!formData.isNewClient && !formData.clientId) {
      setMessage({ type: "error", text: "Please select a client" })
      return
    }

    if (formData.isNewClient && (!formData.newClient.name || !formData.newClient.email || !formData.newClient.phone)) {
      setMessage({ type: "error", text: "Please fill in all required client fields" })
      return
    }

    if (!formData.startDate) {
      setMessage({ type: "error", text: "Please select a start date" })
      return
    }

    if (!formData.selectedPackage && formData.selectedServices.length === 0) {
      setMessage({ type: "error", text: "Please select at least one service or package" })
      return
    }

    startTransition(async () => {
      try {
        const result = await createBooking(formData)

        if (result.success) {
          setMessage({ type: "success", text: "Booking created successfully!" })
          resetForm()
        } else {
          setMessage({ type: "error", text: result.error || "Failed to create booking" })
        }
      } catch (error) {
        setMessage({ type: "error", text: "An unexpected error occurred" })
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Success/Error Message */}
      {message && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${
            message.type === "success"
              ? "bg-green-500/10 border-green-500/20 text-green-400"
              : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}
        >
          {message.type === "success" ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Client Selection */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, isNewClient: false }))}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              !formData.isNewClient
                ? "bg-purple-500 text-white"
                : "bg-white/10 border border-white/20 text-gray-400 hover:bg-white/20"
            }`}
          >
            Existing Client
          </button>
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, isNewClient: true }))}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              formData.isNewClient
                ? "bg-purple-500 text-white"
                : "bg-white/10 border border-white/20 text-gray-400 hover:bg-white/20"
            }`}
          >
            New Client
          </button>
        </div>

        {!formData.isNewClient ? (
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Select Client *</label>
            <select
              value={formData.clientId}
              onChange={(e) => setFormData((prev) => ({ ...prev, clientId: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              required={!formData.isNewClient}
            >
              <option value="">Choose a client...</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id} className="bg-gray-800">
                  {client.name} - {client.email}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Client Name *</label>
              <input
                type="text"
                value={formData.newClient.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, newClient: { ...prev.newClient, name: e.target.value } }))
                }
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="Enter client name"
                required={formData.isNewClient}
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Email *</label>
              <input
                type="email"
                value={formData.newClient.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, newClient: { ...prev.newClient, email: e.target.value } }))
                }
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="client@example.com"
                required={formData.isNewClient}
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Phone *</label>
              <input
                type="tel"
                value={formData.newClient.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, newClient: { ...prev.newClient, phone: e.target.value } }))
                }
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="+91 9876543210"
                required={formData.isNewClient}
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Address</label>
              <input
                type="text"
                value={formData.newClient.address}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, newClient: { ...prev.newClient, address: e.target.value } }))
                }
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                placeholder="Client address"
              />
            </div>
          </div>
        )}
      </div>

      {/* Event Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-400 text-sm font-medium mb-2">Event Type</label>
          <select
            value={formData.eventType}
            onChange={(e) => setFormData((prev) => ({ ...prev, eventType: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
          >
            <option value="wedding" className="bg-gray-800">
              Wedding
            </option>
            <option value="engagement" className="bg-gray-800">
              Engagement
            </option>
            <option value="pre_wedding" className="bg-gray-800">
              Pre-Wedding
            </option>
            <option value="reception" className="bg-gray-800">
              Reception
            </option>
            <option value="other" className="bg-gray-800">
              Other
            </option>
          </select>
        </div>
        <div>
          <label className="block text-gray-400 text-sm font-medium mb-2">Venue</label>
          <input
            type="text"
            value={formData.venue}
            onChange={(e) => setFormData((prev) => ({ ...prev, venue: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
            placeholder="Event venue"
          />
        </div>
      </div>

      {/* Date and Duration */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-gray-400 text-sm font-medium mb-2">Start Date *</label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData((prev) => ({ ...prev, startDate: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
            required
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
            <option value="half_day" className="bg-gray-800">
              Half Day
            </option>
            <option value="one_day" className="bg-gray-800">
              One Day
            </option>
            <option value="multi_day" className="bg-gray-800">
              Multi Day
            </option>
          </select>
        </div>
      </div>

      {/* Packages */}
      {packages.length > 0 && (
        <div>
          <label className="block text-gray-400 text-sm font-medium mb-4">Choose Package (Optional)</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                onClick={() => selectPackage(pkg)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                  formData.selectedPackage?.id === pkg.id
                    ? "bg-purple-500/20 border-purple-500/50 scale-105"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <PackageIcon className="w-5 h-5 text-purple-400" />
                    <h4 className="text-white font-medium">{pkg.name}</h4>
                  </div>
                  <span className="text-purple-400 font-semibold">₹{(pkg.price || 0).toLocaleString()}</span>
                </div>
                {pkg.description && <p className="text-gray-400 text-sm">{pkg.description}</p>}
              </div>
            ))}
          </div>

          {formData.selectedPackage && (
            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 animate-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-white font-medium">Selected: {formData.selectedPackage.name}</h4>
                  <p className="text-purple-400 font-semibold">
                    ₹{(formData.selectedPackage.price || 0).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearPackage}
                  className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all duration-300 hover:scale-110"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Individual Services */}
      {!formData.selectedPackage && (
        <div>
          <label className="block text-gray-400 text-sm font-medium mb-4">Select Services *</label>

          {/* Available Services */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {services.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => addService(service)}
                className="p-4 rounded-xl bg-white/5 border border-white/10 text-left hover:bg-white/10 transition-all duration-300 group transform hover:scale-105"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Camera className="w-5 h-5 text-purple-400" />
                    <div>
                      <p className="text-white font-medium group-hover:text-purple-300 transition-colors">
                        {service.name}
                      </p>
                    </div>
                  </div>
                  <Plus className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors" />
                </div>
              </button>
            ))}
          </div>

          {/* Selected Services */}
          {formData.selectedServices.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-white font-medium">Selected Services:</h4>
              {formData.selectedServices.map((service) => (
                <div
                  key={service.id}
                  className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 animate-in slide-in-from-left-2 duration-300"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-white font-medium">{service.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeService(service.id)}
                      className="p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-all duration-300 hover:scale-110"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2">
                      <label className="text-gray-400 text-sm font-medium">Qty:</label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateServiceQuantity(service.id, service.quantity - 1)}
                          className="p-1 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300 hover:scale-110"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-white font-medium w-8 text-center">{service.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateServiceQuantity(service.id, service.quantity + 1)}
                          className="p-1 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300 hover:scale-110"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Editable Price Input */}
                    <div>
                      <label className="text-gray-400 text-sm font-medium mb-1 block">Price per unit:</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={service.price_at_booking} // Removed || 0 to show empty string
                        onChange={(e) => updateServicePrice(service.id, e.target.value)} // Pass string value directly
                        className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-300"
                        placeholder="Enter price"
                      />
                    </div>

                    {/* Total Display */}
                    <div className="flex items-end">
                      <div>
                        <label className="text-gray-400 text-sm font-medium mb-1 block">Total:</label>
                        <div className="text-purple-400 font-semibold text-lg">
                          ₹
                          {(
                            (service.price_at_booking === "" ? 0 : Number.parseFloat(service.price_at_booking) || 0) *
                            service.quantity
                          ).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Employee Assignment Section */}
      {employees.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-white text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" />
            Assign Employees
          </h3>

          {/* Available Employees */}
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-3">Available Team Members</label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {employees.map((employee) => (
                <button
                  key={employee.id}
                  type="button"
                  onClick={() => addEmployee(employee)}
                  disabled={formData.assignedEmployees.find((emp) => emp.id === employee.id) !== undefined}
                  className="p-4 rounded-xl bg-white/10 border border-white/20 text-left hover:bg-white/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">{employee.name}</p>
                      <p className="text-gray-400 text-sm">{employee.role}</p>
                      <p className="text-purple-400 text-sm">₹{employee.hourly_rate}/hr</p>
                    </div>
                    <Plus className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Assigned Employees */}
          {formData.assignedEmployees.length > 0 && (
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-3">
                Assigned Team Members ({formData.assignedEmployees.length})
              </label>
              <div className="space-y-3">
                {formData.assignedEmployees.map((employee) => (
                  <div
                    key={employee.id}
                    className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      <div>
                        <p className="text-white font-medium">{employee.name}</p>
                        <p className="text-gray-400 text-sm">{employee.role}</p>
                      </div>

                      <div>
                        <label className="block text-gray-400 text-xs mb-1">Hours</label>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={employee.hours}
                          onChange={(e) => updateEmployeeHours(employee.id, e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                          placeholder="8"
                        />
                      </div>

                      <div>
                        <label className="block text-gray-400 text-xs mb-1">Charge (₹)</label>
                        <input
                          type="number"
                          min="0"
                          step="100"
                          value={employee.charge}
                          onChange={(e) => updateEmployeeCharge(employee.id, e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                          placeholder="0"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-right">
                          <p className="text-gray-400 text-xs">Total</p>
                          <p className="text-green-400 font-semibold">
                            ₹{(Number.parseFloat(employee.charge) || 0).toLocaleString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeEmployee(employee.id)}
                          className="ml-3 p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-all duration-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Employee Charges Summary */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Total Employee Charges:</span>
                    <span className="text-green-400 font-bold text-lg">₹{totalEmployeeCharges.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Payment and Additional Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-gray-400 text-sm font-medium mb-2">Advance Amount</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="number"
              value={formData.advanceAmount}
              onChange={(e) => setFormData((prev) => ({ ...prev, advanceAmount: Number(e.target.value) }))}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              placeholder="0"
              min="0"
              max={totalAmount}
            />
          </div>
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
      <div className="p-6 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
        <h4 className="text-white font-semibold mb-4">Booking Summary</h4>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Services & Packages:</span>
            <span className="text-white">₹{totalAmount.toLocaleString()}</span>
          </div>
          {totalEmployeeCharges > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Employee Charges (Reference):</span>
              <span className="text-gray-500">₹{totalEmployeeCharges.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Advance Paid:</span>
            <span className="text-white">₹{(formData.advanceAmount || 0).toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Pending Amount:</span>
            <span className="text-orange-400">₹{Math.max(0, pendingAmount).toLocaleString()}</span>
          </div>
          <div className="border-t border-white/20 pt-2">
            <div className="flex justify-between">
              <span className="text-gray-400">Grand Total:</span>
              <span className="text-white font-bold text-lg">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>
          {totalEmployeeCharges > 0 && (
            <div className="text-xs text-gray-500 mt-2">
              * Employee charges are tracked separately and not included in grand total
            </div>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {isPending ? "Creating Booking..." : "Create Booking"}
      </button>
    </form>
  )
}
