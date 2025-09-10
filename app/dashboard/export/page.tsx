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
import { getReminders } from "@/lib/database/reminders"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, ArrowLeft, Download, FileText, Database } from "lucide-react"
import Link from "next/link"
import { PDFExportButton } from "@/components/pdf-export-button"
import { DataExportButton } from "@/components/data-export-button"

export default async function ExportPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch all health records data for export
  const [profile, allergies, medications, vaccinations, appointments, conditions, reminders] = await Promise.all([
    getProfile(user.id),
    getAllergies(user.id),
    getMedications(user.id),
    getVaccinations(user.id),
    getAppointments(user.id),
    getMedicalConditions(user.id),
    getReminders(user.id),
  ])

  const healthData = {
    profile,
    allergies,
    medications,
    vaccinations,
    appointments,
    conditions,
    reminders,
    exportDate: new Date().toISOString(),
    userEmail: user.email,
  }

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
              <h1 className="text-2xl font-bold text-gray-900">Export & Backup</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="grid md:grid-cols-2 gap-8">
          {/* PDF Export */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-6 w-6 text-red-600" />
                PDF Export
              </CardTitle>
              <CardDescription>Download your health records as a formatted PDF document</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">Complete Health Summary</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Includes all your health records: profile, allergies, medications, vaccinations, appointments, and
                    medical conditions.
                  </p>
                  <PDFExportButton data={healthData} filename="complete-health-records" variant="default">
                    <Download className="h-4 w-4 mr-2" />
                    Download Complete PDF
                  </PDFExportButton>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-sm text-gray-900 mb-2">Medications</h4>
                    <PDFExportButton
                      data={{ medications, profile, exportDate: healthData.exportDate }}
                      filename="medications-list"
                      variant="outline"
                      size="sm"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      PDF
                    </PDFExportButton>
                  </div>

                  <div className="p-3 bg-orange-50 rounded-lg">
                    <h4 className="font-medium text-sm text-gray-900 mb-2">Allergies</h4>
                    <PDFExportButton
                      data={{ allergies, profile, exportDate: healthData.exportDate }}
                      filename="allergies-list"
                      variant="outline"
                      size="sm"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      PDF
                    </PDFExportButton>
                  </div>

                  <div className="p-3 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-sm text-gray-900 mb-2">Vaccinations</h4>
                    <PDFExportButton
                      data={{ vaccinations, profile, exportDate: healthData.exportDate }}
                      filename="vaccinations-record"
                      variant="outline"
                      size="sm"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      PDF
                    </PDFExportButton>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-sm text-gray-900 mb-2">Appointments</h4>
                    <PDFExportButton
                      data={{ appointments, profile, exportDate: healthData.exportDate }}
                      filename="appointments-history"
                      variant="outline"
                      size="sm"
                    >
                      <Download className="h-3 w-3 mr-1" />
                      PDF
                    </PDFExportButton>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h3 className="font-medium text-gray-900 mb-2">Why export to PDF?</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Share with healthcare providers</li>
                  <li>• Keep offline backup copies</li>
                  <li>• Print for appointments</li>
                  <li>• Emergency medical information</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Data Backup */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-6 w-6 text-blue-600" />
                Data Backup
              </CardTitle>
              <CardDescription>Export your complete health data for backup or transfer</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">Complete Data Export</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Download all your health data in JSON format. This includes everything: records, reminders, and
                    profile information.
                  </p>
                  <DataExportButton data={healthData} filename="healthvault-backup" format="json">
                    <Download className="h-4 w-4 mr-2" />
                    Download JSON Backup
                  </DataExportButton>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">CSV Export</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Export your data in CSV format for use in spreadsheet applications or other health management tools.
                  </p>
                  <DataExportButton data={healthData} filename="healthvault-data" format="csv">
                    <Download className="h-4 w-4 mr-2" />
                    Download CSV Files
                  </DataExportButton>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h3 className="font-medium text-gray-900 mb-2">Data Portability</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Full data ownership and control</li>
                  <li>• Transfer to other health apps</li>
                  <li>• Create personal backups</li>
                  <li>• Comply with data portability rights</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Export Summary */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Your Health Data Summary</CardTitle>
            <CardDescription>Overview of the data available for export</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">{medications.length}</div>
                <div className="text-sm text-gray-600">Medications</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-700">{allergies.length}</div>
                <div className="text-sm text-gray-600">Allergies</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-700">{vaccinations.length}</div>
                <div className="text-sm text-gray-600">Vaccinations</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">{appointments.length}</div>
                <div className="text-sm text-gray-600">Appointments</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
