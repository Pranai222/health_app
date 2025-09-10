import { respondToAccessRequest } from "@/lib/database/access-control"
import { type NextRequest, NextResponse } from "next/server"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { status } = await request.json()

    const success = await respondToAccessRequest(id, status)

    if (!success) {
      return NextResponse.json({ error: "Failed to respond to access request" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Access request response error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
