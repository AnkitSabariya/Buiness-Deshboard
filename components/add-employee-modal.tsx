"use client"

import { Plus } from "lucide-react"

export default function AddEmployeeModal() {
  const handleAddEmployee = () => {
    window.dispatchEvent(new CustomEvent("openAddEmployeeModal"))
  }

  return (
    <button
      onClick={handleAddEmployee}
      className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105"
    >
      <Plus className="w-4 h-4" />
      Add Employee
    </button>
  )
}
