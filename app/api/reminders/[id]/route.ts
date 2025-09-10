import { deleteReminder } from "@/lib/database/reminders"
import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const success = await deleteReminder(id)

    if (!success) {
      return NextResponse.json({ error: "Failed to delete reminder" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Reminder deletion error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
