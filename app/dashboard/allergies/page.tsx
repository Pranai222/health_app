import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getAllergies } from "@/lib/database/health-records"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, ArrowLeft, Plus, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { formatDate } from "@/lib/utils/date-helpers"
import { AllergyForm } from "@/components/allergy-form"

export default async function AllergiesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const allergies = await getAllergies(user.id)

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "mild":
        return "bg-yellow-100 text-yellow-800"
      case "moderate":
        return "bg-orange-100 text-orange-800"
      case "severe":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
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
              <h1 className="text-2xl font-bold text-gray-900">Allergies</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Add New Allergy Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-orange-600" />
                Add New Allergy
              </CardTitle>
              <CardDescription>Record a new allergy or sensitivity</CardDescription>
            </CardHeader>
            <CardContent>
              <AllergyForm />
            </CardContent>
          </Card>

          {/* Allergies List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                  Your Allergies ({allergies.length})
                </CardTitle>
                <CardDescription>Manage your known allergies and sensitivities</CardDescription>
              </CardHeader>
              <CardContent>
                {allergies.length > 0 ? (
                  <div className="space-y-4">
                    {allergies.map((allergy) => (
                      <div key={allergy.id} className="p-4 border border-orange-200 rounded-lg bg-orange-50/50">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-medium text-gray-900">{allergy.allergen}</h3>
                              <Badge className={getSeverityColor(allergy.severity)}>{allergy.severity}</Badge>
                            </div>
                            {allergy.reaction && (
                              <p className="text-base text-gray-700 mb-2">
                                <span className="font-medium">Reaction:</span> {allergy.reaction}
                              </p>
                            )}
                            {allergy.diagnosed_date && (
                              <p className="text-sm text-gray-600 mb-2">
                                Diagnosed: {formatDate(allergy.diagnosed_date)}
                              </p>
                            )}
                            {allergy.notes && (
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Notes:</span> {allergy.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <AlertTriangle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No allergies recorded</h3>
                    <p className="text-gray-600 mb-6">Add your first allergy to start tracking your sensitivities.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
