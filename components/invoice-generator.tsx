"use client"

import { useState } from "react"
import { FileText, Download, Eye, User } from "lucide-react"

interface Booking {
  id: string
  start_date: string
  total_amount: number
  pending_amount: number
  clients: {
    name: string
    email: string
    phone: string
    address?: string
  } | null
  booking_services: Array<{
    quantity: number
    services: {
      name: string
      price: number
    }
  }>
}

interface InvoiceGeneratorProps {
  bookings: Booking[]
}

export default function InvoiceGenerator({ bookings }: InvoiceGeneratorProps) {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: `INV-${Date.now()}`,
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    notes: "",
    terms: "Payment is due within 30 days of invoice date.",
    taxRate: 18, // GST rate
  })
  const [showPreview, setShowPreview] = useState(false)

  const handleBookingSelect = (booking: Booking) => {
    setSelectedBooking(booking)
    setInvoiceData((prev) => ({
      ...prev,
      invoiceNumber: `INV-${booking.id}-${Date.now()}`,
    }))
  }

  const calculateTotals = () => {
    if (!selectedBooking) return { subtotal: 0, tax: 0, total: 0 }

    const subtotal = selectedBooking.total_amount
    const tax = (subtotal * invoiceData.taxRate) / 100
    const total = subtotal + tax

    return { subtotal, tax, total }
  }

  const { subtotal, tax, total } = calculateTotals()

  const generatePDF = () => {
    // In a real application, you would use a PDF generation library like jsPDF or react-pdf
    console.log("Generating PDF for invoice:", invoiceData)
    alert("PDF generation would be implemented here using a library like jsPDF")
  }

  const sendInvoice = () => {
    // In a real application, you would send the invoice via email
    console.log("Sending invoice:", invoiceData)
    alert("Invoice sending would be implemented here")
  }

  return (
    <div className="space-y-6">
      {/* Booking Selection */}
      <div>
        <label className="block text-gray-400 text-sm font-medium mb-4">Select Completed Booking</label>
        {bookings.length > 0 ? (
          <div className="space-y-3">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                onClick={() => handleBookingSelect(booking)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
                  selectedBooking?.id === booking.id
                    ? "bg-purple-500/20 border-purple-500/50"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-purple-400" />
                    <div>
                      <p className="text-white font-medium">{booking.clients?.name || "Unknown Client"}</p>
                      <p className="text-gray-400 text-sm">
                        {new Date(booking.start_date).toLocaleDateString()} • ₹{booking.total_amount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold">₹{booking.total_amount.toLocaleString()}</p>
                    {booking.pending_amount > 0 && (
                      <p className="text-orange-400 text-sm">₹{booking.pending_amount.toLocaleString()} pending</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No completed bookings without invoices</p>
            <p className="text-gray-500 text-sm">Complete some bookings to generate invoices</p>
          </div>
        )}
      </div>

      {/* Invoice Details */}
      {selectedBooking && (
        <div className="space-y-4">
          <h3 className="text-white font-semibold text-lg">Invoice Details</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Invoice Number</label>
              <input
                type="text"
                value={invoiceData.invoiceNumber}
                onChange={(e) => setInvoiceData((prev) => ({ ...prev, invoiceNumber: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Issue Date</label>
              <input
                type="date"
                value={invoiceData.issueDate}
                onChange={(e) => setInvoiceData((prev) => ({ ...prev, issueDate: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Due Date</label>
              <input
                type="date"
                value={invoiceData.dueDate}
                onChange={(e) => setInvoiceData((prev) => ({ ...prev, dueDate: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm font-medium mb-2">Tax Rate (%)</label>
              <input
                type="number"
                value={invoiceData.taxRate}
                onChange={(e) => setInvoiceData((prev) => ({ ...prev, taxRate: Number(e.target.value) }))}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Notes</label>
            <textarea
              value={invoiceData.notes}
              onChange={(e) => setInvoiceData((prev) => ({ ...prev, notes: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
              rows={3}
              placeholder="Additional notes for the client..."
            />
          </div>

          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Terms & Conditions</label>
            <textarea
              value={invoiceData.terms}
              onChange={(e) => setInvoiceData((prev) => ({ ...prev, terms: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
              rows={2}
            />
          </div>

          {/* Invoice Summary */}
          <div className="p-6 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
            <h4 className="text-white font-semibold mb-4">Invoice Summary</h4>

            {/* Services */}
            <div className="space-y-2 mb-4">
              {selectedBooking.booking_services.map((service, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">
                    {service.services.name} × {service.quantity}
                  </span>
                  <span className="text-white">₹{(service.services.price * service.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Subtotal</span>
                <span className="text-white font-semibold">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Tax ({invoiceData.taxRate}%)</span>
                <span className="text-white font-semibold">₹{tax.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-lg border-t border-white/10 pt-2">
                <span className="text-white font-bold">Total</span>
                <span className="text-white font-bold">₹{total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => setShowPreview(true)}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all duration-300"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={generatePDF}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all duration-300"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
            <button
              onClick={sendInvoice}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
            >
              <FileText className="w-4 h-4" />
              Generate & Send
            </button>
          </div>
        </div>
      )}

      {/* Invoice Preview Modal */}
      {showPreview && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Invoice Preview</h2>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            {/* Invoice Content */}
            <div className="space-y-6">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-purple-600">Wedding Studio</h1>
                  <p className="text-gray-600">Professional Photography & Videography</p>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-gray-900">INVOICE</h2>
                  <p className="text-gray-600">{invoiceData.invoiceNumber}</p>
                </div>
              </div>

              {/* Client & Invoice Details */}
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Bill To:</h3>
                  <div className="text-gray-600">
                    <p className="font-medium">{selectedBooking.clients?.name}</p>
                    <p>{selectedBooking.clients?.email}</p>
                    <p>{selectedBooking.clients?.phone}</p>
                    {selectedBooking.clients?.address && <p>{selectedBooking.clients.address}</p>}
                  </div>
                </div>
                <div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Issue Date:</span>
                      <span className="text-gray-900">{new Date(invoiceData.issueDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Due Date:</span>
                      <span className="text-gray-900">{new Date(invoiceData.dueDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Event Date:</span>
                      <span className="text-gray-900">{new Date(selectedBooking.start_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Services Table */}
              <div>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 text-gray-900">Service</th>
                      <th className="text-center py-2 text-gray-900">Qty</th>
                      <th className="text-right py-2 text-gray-900">Rate</th>
                      <th className="text-right py-2 text-gray-900">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedBooking.booking_services.map((service, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-2 text-gray-900">{service.services.name}</td>
                        <td className="py-2 text-center text-gray-600">{service.quantity}</td>
                        <td className="py-2 text-right text-gray-600">₹{service.services.price.toLocaleString()}</td>
                        <td className="py-2 text-right text-gray-900">
                          ₹{(service.services.price * service.quantity).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="text-gray-900">₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax ({invoiceData.taxRate}%):</span>
                    <span className="text-gray-900">₹{tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                    <span className="text-gray-900">Total:</span>
                    <span className="text-gray-900">₹{total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Notes & Terms */}
              {invoiceData.notes && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Notes:</h3>
                  <p className="text-gray-600 text-sm">{invoiceData.notes}</p>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Terms & Conditions:</h3>
                <p className="text-gray-600 text-sm">{invoiceData.terms}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
