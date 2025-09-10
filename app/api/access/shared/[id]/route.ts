import { revokeSharedAccess } from "@/lib/database/access-control"
import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const success = await revokeSharedAccess(id)

    if (!success) {
      return NextResponse.json({ error: "Failed to revoke shared access" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Shared access revocation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
