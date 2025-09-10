import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createMedication } from "@/lib/database/health-records"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const medicationData = await request.json()

    if (!medicationData.name || medicationData.name.trim() === "") {
      return NextResponse.json({ error: "Medication name is required" }, { status: 400 })
    }

    const medication = await createMedication(user.id, medicationData)

    if (!medication) {
      return NextResponse.json({ error: "Failed to create medication" }, { status: 500 })
    }

    return NextResponse.json(medication)
  } catch (error) {
    console.error("Error creating medication:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
