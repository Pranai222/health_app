import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getProfile,
  getAllergies,
  getMedications,
  getVaccinations,
  getAppointments,
  getMedicalConditions,
} from "@/lib/database/health-records"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, Plus, Calendar, Pill, Shield, Stethoscope, AlertTriangle, Download, Users } from "lucide-react"
import Link from "next/link"
import { formatDateTime, isUpcoming, getDaysUntil } from "@/lib/utils/date-helpers"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch all health records data
  const [profile, allergies, medications, vaccinations, appointments, conditions] = await Promise.all([
    getProfile(user.id),
    getAllergies(user.id),
    getMedications(user.id),
    getVaccinations(user.id),
    getAppointments(user.id),
    getMedicalConditions(user.id),
  ])

  const upcomingAppointments = appointments.filter(
    (apt) => isUpcoming(apt.appointment_date) && apt.status === "scheduled",
  )
  const activeMedications = medications.filter((med) => med.is_active)
  const activeConditions = conditions.filter((cond) => cond.status === "active" || cond.status === "chronic")

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">HealthVault</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-base text-gray-600">Welcome, {profile?.first_name || user.email}</span>
              <Button asChild variant="outline">
                <Link href="/dashboard/profile">Profile</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/export">Export</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/access">Access</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="text-center">
            <CardContent className="pt-6">
              <Calendar className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{upcomingAppointments.length}</div>
              <p className="text-sm text-gray-600">Upcoming Appointments</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Pill className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{activeMedications.length}</div>
              <p className="text-sm text-gray-600">Active Medications</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{allergies.length}</div>
              <p className="text-sm text-gray-600">Known Allergies</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <Stethoscope className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{activeConditions.length}</div>
              <p className="text-sm text-gray-600">Active Conditions</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upcoming Appointments */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  Upcoming Appointments
                </CardTitle>
                <CardDescription>Your next scheduled appointments</CardDescription>
              </div>
              <Button asChild size="sm">
                <Link href="/dashboard/appointments">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length > 0 ? (
                <div className="space-y-4">
                  {upcomingAppointments.slice(0, 3).map((appointment) => (
                    <div key={appointment.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{appointment.doctor_name}</p>
                        <p className="text-sm text-gray-600">{appointment.specialty}</p>
                        <p className="text-sm text-blue-600">{formatDateTime(appointment.appointment_date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {getDaysUntil(appointment.appointment_date)} days
                        </p>
                      </div>
                    </div>
                  ))}
                  {upcomingAppointments.length > 3 && (
                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href="/dashboard/appointments">View All Appointments</Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No upcoming appointments</p>
                  <Button asChild>
                    <Link href="/dashboard/appointments">Schedule Appointment</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Medications */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5 text-green-600" />
                  Active Medications
                </CardTitle>
                <CardDescription>Your current medications</CardDescription>
              </div>
              <Button asChild size="sm">
                <Link href="/dashboard/medications">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {activeMedications.length > 0 ? (
                <div className="space-y-4">
                  {activeMedications.slice(0, 3).map((medication) => (
                    <div key={medication.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{medication.name}</p>
                        <p className="text-sm text-gray-600">{medication.dosage}</p>
                        <p className="text-sm text-green-600">{medication.frequency}</p>
                      </div>
                    </div>
                  ))}
                  {activeMedications.length > 3 && (
                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <Link href="/dashboard/medications">View All Medications</Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Pill className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No active medications</p>
                  <Button asChild>
                    <Link href="/dashboard/medications">Add Medication</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Manage Your Health Records</CardTitle>
              <CardDescription>Quick access to all your health information</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
                <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
                  <Link href="/dashboard/allergies">
                    <AlertTriangle className="h-6 w-6 mb-2 text-orange-600" />
                    Allergies
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
                  <Link href="/dashboard/medications">
                    <Pill className="h-6 w-6 mb-2 text-green-600" />
                    Medications
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
                  <Link href="/dashboard/vaccinations">
                    <Shield className="h-6 w-6 mb-2 text-blue-600" />
                    Vaccinations
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
                  <Link href="/dashboard/appointments">
                    <Calendar className="h-6 w-6 mb-2 text-purple-600" />
                    Appointments
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
                  <Link href="/dashboard/conditions">
                    <Stethoscope className="h-6 w-6 mb-2 text-red-600" />
                    Conditions
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
                  <Link href="/dashboard/export">
                    <Download className="h-6 w-6 mb-2 text-indigo-600" />
                    Export & Backup
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-20 flex-col bg-transparent">
                  <Link href="/dashboard/access">
                    <Users className="h-6 w-6 mb-2 text-teal-600" />
                    Access Control
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
