import ThreeBackground from "@/components/three-background"
import Sidebar from "@/components/sidebar"
import CalendarClient from "@/components/calendar-client"
import { createServerClient } from "@/lib/supabase/server"

async function getCalendarData() {
  const supabase = createServerClient()

  try {
    const { data: bookings } = await supabase
      .from("bookings")
      .select(`
        *,
        clients (name, email, phone),
        booking_services (
          quantity,
          services (name, price)
        )
      `)
      .order("start_date", { ascending: true })

    return {
      bookings: bookings || [],
    }
  } catch (error) {
    console.error("Error fetching calendar data:", error)
    return {
      bookings: [],
    }
  }
}

export default async function CalendarPage() {
  const data = await getCalendarData()

  return (
    <div className="min-h-screen">
      <ThreeBackground />
      <Sidebar />

      <CalendarClient initialData={data} />
    </div>
  )
}
