"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

interface BookingData {
  clientId?: string
  newClient?: {
    name: string
    email: string
    phone: string
    address: string
  }
  isNewClient: boolean
  startDate: string
  endDate: string
  durationType: string
  selectedServices: Array<{ id: string; name: string; price: number; quantity: number; price_at_booking: string }>
  selectedPackage?: { id: string; name: string; price: number } | null
  assignedEmployees: Array<{
    id: string
    name: string
    role: string
    charge: string
    hours: string
  }>
  advanceAmount: number
  specialRequirements: string
}

export async function createBooking(formData: BookingData) {
  const supabase = createServerClient()

  try {
    let clientId = formData.clientId

    // Create new client if needed
    if (formData.isNewClient && formData.newClient) {
      const { data: newClient, error: clientError } = await supabase
        .from("clients")
        .insert([
          {
            name: formData.newClient.name,
            email: formData.newClient.email,
            phone: formData.newClient.phone,
            address: formData.newClient.address,
          },
        ])
        .select()
        .single()

      if (clientError) {
        throw new Error(`Failed to create client: ${clientError.message}`)
      }

      clientId = newClient.id
    }

    if (!clientId) {
      throw new Error("Client ID is required")
    }

    let servicesTotal = 0
    if (formData.selectedServices.length > 0) {
      servicesTotal = formData.selectedServices.reduce((sum, service) => {
        const price = Number.parseFloat(service.price_at_booking) || 0
        return sum + price * service.quantity
      }, 0)
    }

    const packageTotal = formData.selectedPackage ? formData.selectedPackage.price : 0
    const employeeTotal = formData.assignedEmployees.reduce((sum, employee) => {
      return sum + (Number.parseFloat(employee.charge) || 0)
    }, 0)

    const totalAmount = servicesTotal + packageTotal + employeeTotal

    // Create booking
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .insert([
        {
          client_id: clientId,
          start_date: formData.startDate,
          end_date: formData.endDate || formData.startDate,
          booking_date: new Date().toISOString().split("T")[0], // Add current date as booking_date
          duration_type: formData.durationType,
          total_amount: totalAmount,
          advance_amount: formData.advanceAmount,
          pending_amount: totalAmount - formData.advanceAmount,
          other_requirements: formData.specialRequirements, // Map to correct column name
          status: "pending",
        },
      ])
      .select()
      .single()

    if (bookingError) {
      throw new Error(`Failed to create booking: ${bookingError.message}`)
    }

    if (formData.selectedServices.length > 0) {
      const bookingServices = formData.selectedServices.map((service) => ({
        booking_id: booking.id,
        service_id: service.id,
        quantity: service.quantity,
        unit_price: Number.parseFloat(service.price_at_booking) || 0,
        total_price: (Number.parseFloat(service.price_at_booking) || 0) * service.quantity,
      }))

      const { error: servicesError } = await supabase.from("booking_services").insert(bookingServices)

      if (servicesError) {
        throw new Error(`Failed to add services: ${servicesError.message}`)
      }
    }

    if (formData.assignedEmployees.length > 0) {
      const employeeAssignments = formData.assignedEmployees.map((employee) => ({
        booking_id: booking.id,
        employee_id: employee.id,
        hours_assigned: Number.parseFloat(employee.hours) || 0,
        rate_per_hour: Number.parseFloat(employee.charge) / (Number.parseFloat(employee.hours) || 1),
        total_charge: Number.parseFloat(employee.charge) || 0,
      }))

      const { error: employeeError } = await supabase.from("booking_assignments").insert(employeeAssignments)

    if (employeeError) {
  console.error("🚨 Employee assignment failed! Full error object:", employeeError) // full details
  console.error("📌 Error message:", employeeError.message) // short reason
  throw new Error(`Failed to assign employees: ${employeeError.message}`)
}

    }

    revalidatePath("/bookings")
    revalidatePath("/")
    revalidatePath("/calendar")
    revalidatePath("/employees")

    return { success: true, booking }
  } catch (error) {
    console.error("Error creating booking:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error occurred" }
  }
}

export async function updateBookingStatus(bookingId: string, status: string) {
  const supabase = createServerClient()

  try {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", bookingId)

    if (error) {
      throw new Error(`Failed to update booking status: ${error.message}`)
    }

    revalidatePath("/bookings")
    revalidatePath("/")
    revalidatePath("/calendar")

    return { success: true }
  } catch (error) {
    console.error("Error updating booking status:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error occurred" }
  }
}

export async function deleteBooking(bookingId: string) {
  const supabase = createServerClient()

  try {
    await supabase.from("booking_services").delete().eq("booking_id", bookingId)
    await supabase.from("booking_assignments").delete().eq("booking_id", bookingId)

    // Delete booking
    const { error } = await supabase.from("bookings").delete().eq("id", bookingId)

    if (error) {
      throw new Error(`Failed to delete booking: ${error.message}`)
    }

    revalidatePath("/bookings")
    revalidatePath("/")
    revalidatePath("/calendar")
    revalidatePath("/employees")

    return { success: true }
  } catch (error) {
    console.error("Error deleting booking:", error)
    return { success: false, error: error instanceof Error ? error.message : "Unknown error occurred" }
  }
}
