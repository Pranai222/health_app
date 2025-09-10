import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getMedications } from "@/lib/database/health-records"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, ArrowLeft, Plus, Pill, Calendar, User } from "lucide-react"
import Link from "next/link"
import { MedicationForm } from "@/components/medication-form"
import { MedicationsList } from "@/components/medications-list"

export default async function MedicationsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const medications = await getMedications(user.id)
  const activeMedications = medications.filter((med) => med.is_active)
  const inactiveMedications = medications.filter((med) => !med.is_active)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Button asChild variant="ghost" size="sm" className="mr-4">
                <Link href="/dashboard">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
              <Heart className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Medications Management</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="text-center">
            <CardContent className="pt-6">
              <Pill className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{activeMedications.length}</div>
              <p className="text-sm text-gray-600">Active Medications</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Calendar className="h-8 w-8 text-gray-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{inactiveMedications.length}</div>
              <p className="text-sm text-gray-600">Past Medications</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <User className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{medications.length}</div>
              <p className="text-sm text-gray-600">Total Records</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Add New Medication Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-green-600" />
                Add Medication
              </CardTitle>
              <CardDescription>Record a new medication or prescription</CardDescription>
            </CardHeader>
            <CardContent>
              <MedicationForm />
            </CardContent>
          </Card>

          {/* Medications List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5 text-green-600" />
                  Your Medications ({medications.length})
                </CardTitle>
                <CardDescription>Manage your current and past medications</CardDescription>
              </CardHeader>
              <CardContent>
                <MedicationsList medications={medications} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
