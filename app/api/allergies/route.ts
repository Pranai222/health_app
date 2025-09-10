import { createClient } from "@/lib/supabase/server"
import { createAllergy } from "@/lib/database/health-records"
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

    const allergyData = await request.json()
    const newAllergy = await createAllergy(user.id, allergyData)

    if (!newAllergy) {
      return NextResponse.json({ error: "Failed to create allergy" }, { status: 500 })
    }

    return NextResponse.json(newAllergy)
  } catch (error) {
    console.error("Allergy creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
