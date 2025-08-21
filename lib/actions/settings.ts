"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface StudioSettings {
  id?: string
  studio_name: string
  owner_name: string
  email: string
  phone: string
  address: string
  tax_rate: number
  currency: string
  invoice_due_days: number
  time_zone: string
  email_notifications: boolean
  sms_notifications: boolean
  desktop_notifications: boolean
}

// Added default settings fallback
const defaultSettings: StudioSettings = {
  studio_name: "Wedding Studio",
  owner_name: "Studio Owner",
  email: "info@weddingstudio.com",
  phone: "+91 98765 43210",
  address: "Mumbai, Maharashtra, India",
  tax_rate: 18,
  currency: "INR",
  invoice_due_days: 30,
  time_zone: "Asia/Kolkata",
  email_notifications: true,
  sms_notifications: false,
  desktop_notifications: true,
}

export async function getSettings(): Promise<StudioSettings> {
  const supabase = createServerClient()

  try {
    const { data, error } = await supabase.from("settings").select("*").limit(1)

    if (error) {
      if (error.message.includes("does not exist") || error.message.includes("schema cache")) {
        console.warn("Settings table not found, returning default settings")
        return defaultSettings
      }
      console.error("Error fetching settings:", error)
      return defaultSettings
    }

    return data && data.length > 0 ? data[0] : defaultSettings
  } catch (error) {
    console.error("Error fetching settings:", error)
    return defaultSettings
  }
}

export async function updateSettings(settings: Partial<StudioSettings>) {
  const supabase = createServerClient()

  try {
    const { error } = await supabase.from("settings").upsert(
      {
        id: 1, // Use fixed ID since we only want one settings record
        ...settings,
      },
      {
        onConflict: "id",
        ignoreDuplicates: false,
      },
    )

    if (error) {
      if (error.message.includes("does not exist") || error.message.includes("schema cache")) {
        return {
          success: false,
          error: "Settings table not found. Please run the database setup script first.",
          needsSetup: true,
        }
      }
      throw error
    }

    // Revalidate all pages to reflect the changes
    revalidatePath("/")
    revalidatePath("/settings")
    revalidatePath("/invoices")
    revalidatePath("/bookings")
    revalidatePath("/clients")
    revalidatePath("/employees")
    revalidatePath("/calendar")
    revalidatePath("/analytics")

    return { success: true }
  } catch (error) {
    console.error("Error updating settings:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update settings",
      needsSetup: false,
    }
  }
}
