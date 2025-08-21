"use client"

import { useState } from "react"
import { FileText, Download, Eye, Mail, CheckCircle, Clock, AlertCircle } from "lucide-react"

interface Invoice {
  id: string
  invoice_number: string
  amount: number
  status: string
  issue_date: string
  due_date: string
  created_at: string
  bookings: {
    id: string
    start_date: string
    clients: {
      name: string
      email: string
    } | null
  } | null
}

interface InvoiceListProps {
  invoices: Invoice[]
  showAll?: boolean
}

export default function InvoiceList({ invoices, showAll = false }: InvoiceListProps) {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "text-green-400 bg-green-500/20"
      case "pending":
        return "text-orange-400 bg-orange-500/20"
      case "overdue":
        return "text-red-400 bg-red-500/20"
      case "draft":
        return "text-gray-400 bg-gray-500/20"
      default:
        return "text-gray-400 bg-gray-500/20"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="w-4 h-4" />
      case "pending":
        return <Clock className="w-4 h-4" />
      case "overdue":
        return <AlertCircle className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const downloadInvoice = (invoice: Invoice) => {
    // In a real application, this would download the PDF
    console.log("Downloading invoice:", invoice.invoice_number)
    alert(`Downloading invoice ${invoice.invoice_number}`)
  }

  const sendInvoice = (invoice: Invoice) => {
    // In a real application, this would send the invoice via email
    console.log("Sending invoice:", invoice.invoice_number)
    alert(`Sending invoice ${invoice.invoice_number} to ${invoice.bookings?.clients?.email}`)
  }

  return (
    <>
      <div className="space-y-4">
        {invoices.length > 0 ? (
          invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium group-hover:text-purple-300 transition-colors">
                      {invoice.invoice_number}
                    </h3>
                    <p className="text-gray-400 text-sm">{invoice.bookings?.clients?.name || "Unknown Client"}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div
                        className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(invoice.status)}`}
                      >
                        {getStatusIcon(invoice.status)}
                        {invoice.status}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Invoice Details */}
                  <div className="hidden md:block text-right">
                    <p className="text-white font-semibold">₹{invoice.amount.toLocaleString()}</p>
                    <p className="text-gray-400 text-sm">Due: {formatDate(invoice.due_date)}</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedInvoice(invoice)}
                      className="p-2 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => downloadInvoice(invoice)}
                      className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => sendInvoice(invoice)}
                      className="p-2 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition-all duration-300 opacity-0 group-hover:opacity-100"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Mobile Details */}
              <div className="md:hidden mt-3 flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">₹{invoice.amount.toLocaleString()}</p>
                  <p className="text-gray-400 text-sm">Due: {formatDate(invoice.due_date)}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No invoices yet</p>
            <p className="text-gray-500 text-sm">Generate your first invoice to get started</p>
          </div>
        )}
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Invoice Details</h2>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-gray-600 text-sm">Invoice Number</p>
                <p className="text-gray-900 font-semibold">{selectedInvoice.invoice_number}</p>
              </div>

              <div>
                <p className="text-gray-600 text-sm">Client</p>
                <p className="text-gray-900 font-medium">{selectedInvoice.bookings?.clients?.name}</p>
                <p className="text-gray-600 text-sm">{selectedInvoice.bookings?.clients?.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Amount</p>
                  <p className="text-gray-900 font-semibold text-lg">₹{selectedInvoice.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Status</p>
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedInvoice.status).replace("text-", "text-").replace("bg-", "bg-")}`}
                  >
                    {getStatusIcon(selectedInvoice.status)}
                    {selectedInvoice.status}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Issue Date</p>
                  <p className="text-gray-900">{formatDate(selectedInvoice.issue_date)}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Due Date</p>
                  <p className="text-gray-900">{formatDate(selectedInvoice.due_date)}</p>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => downloadInvoice(selectedInvoice)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  onClick={() => sendInvoice(selectedInvoice)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-purple-500 text-white hover:bg-purple-600 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
