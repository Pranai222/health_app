import { createClient } from "@/lib/supabase/server"
import { createReminder } from "@/lib/database/reminders"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const reminderData = await request.json()
    const newReminder = await createReminder(user.id, reminderData)

    if (!newReminder) {
      return NextResponse.json({ error: "Failed to create reminder" }, { status: 500 })
    }

    return NextResponse.json(newReminder)
  } catch (error) {
    console.error("Reminder creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
