"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createEmployee(formData: {
  name: string
  email: string
  phone: string
  role: string
  hourly_rate: number
}) {
  const supabase = createServerClient()

  try {
    const { data, error } = await supabase
      .from("employees")
      .insert([
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          hourly_rate: formData.hourly_rate,
        },
      ])
      .select()

    if (error) throw error

    revalidatePath("/employees")
    return { success: true, data }
  } catch (error) {
    console.error("Error creating employee:", error)
    return { success: false, error: "Failed to create employee" }
  }
}

export async function updateEmployee(
  employeeId: string,
  formData: {
    name: string
    email: string
    phone: string
    role: string
    hourly_rate: number
  },
) {
  const supabase = createServerClient()

  try {
    const { data, error } = await supabase.from("employees").update(formData).eq("id", employeeId).select()

    if (error) throw error

    revalidatePath("/employees")
    return { success: true, data }
  } catch (error) {
    console.error("Error updating employee:", error)
    return { success: false, error: "Failed to update employee" }
  }
}

export async function deleteEmployee(employeeId: string) {
  const supabase = createServerClient()

  try {
    const { data: assignments } = await supabase.from("booking_assignments").select("id").eq("employee_id", employeeId)

    if (assignments && assignments.length > 0) {
      return { success: false, error: "Cannot delete employee with active work assignments" }
    }

    const { error } = await supabase.from("employees").delete().eq("id", employeeId)

    if (error) throw error

    revalidatePath("/employees")
    return { success: true }
  } catch (error) {
    console.error("Error deleting employee:", error)
    return { success: false, error: "Failed to delete employee" }
  }
}

export async function assignWork(formData: {
  employee_id: string
  booking_id: string
  hours_assigned: number
  rate_per_hour: number
  role?: string
}) {
  const supabase = createServerClient()

  try {
    const total_charge = formData.hours_assigned * formData.rate_per_hour

    const { data, error } = await supabase
      .from("booking_assignments")
      .insert([
        {
          employee_id: formData.employee_id,
          booking_id: formData.booking_id,
          hours_assigned: formData.hours_assigned,
          rate_per_hour: formData.rate_per_hour,
          total_charge: total_charge,
          role: formData.role || "General",
        },
      ])
      .select()

    if (error) throw error

    revalidatePath("/employees")
    return { success: true, data }
  } catch (error) {
    console.error("Error assigning work:", error)
    return { success: false, error: "Failed to assign work" }
  }
}

export async function updateWorkAssignment(
  assignmentId: string,
  formData: {
    hours_assigned: number
    rate_per_hour: number
    role?: string
  },
) {
  const supabase = createServerClient()

  try {
    const total_charge = formData.hours_assigned * formData.rate_per_hour

    const { data, error } = await supabase
      .from("booking_assignments")
      .update({
        hours_assigned: formData.hours_assigned,
        rate_per_hour: formData.rate_per_hour,
        total_charge: total_charge,
        role: formData.role,
      })
      .eq("id", assignmentId)
      .select()

    if (error) throw error

    revalidatePath("/employees")
    return { success: true, data }
  } catch (error) {
    console.error("Error updating work assignment:", error)
    return { success: false, error: "Failed to update work assignment" }
  }
}

export async function getAvailableBookings() {
  const supabase = createServerClient()

  try {
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        id,
        start_date,
        end_date,
        status,
        clients (
          name
        )
      `)
      .in("status", ["confirmed", "active"])
      .order("start_date", { ascending: true })

    if (error) throw error

    return { success: true, data: data || [] }
  } catch (error) {
    console.error("Error fetching bookings:", error)
    return { success: false, error: "Failed to fetch bookings", data: [] }
  }
}
