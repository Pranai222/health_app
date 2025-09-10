import { createClient } from "@/lib/supabase/server"
import { createSharedAccess } from "@/lib/database/access-control"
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

    const accessData = await request.json()
    const newAccess = await createSharedAccess(user.id, accessData)

    if (!newAccess) {
      return NextResponse.json({ error: "Failed to create shared access" }, { status: 500 })
    }

    return NextResponse.json(newAccess)
  } catch (error) {
    console.error("Shared access creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
