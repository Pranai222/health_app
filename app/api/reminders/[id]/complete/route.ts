import { markReminderCompleted } from "@/lib/database/reminders"
import { type NextRequest, NextResponse } from "next/server"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const success = await markReminderCompleted(id)

    if (!success) {
      return NextResponse.json({ error: "Failed to mark reminder as completed" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Reminder completion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
