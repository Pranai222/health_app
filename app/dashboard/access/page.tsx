import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getSharedAccess, getAccessRequests, getAccessiblePatients } from "@/lib/database/access-control"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, ArrowLeft, Plus, Users, Shield, UserCheck } from "lucide-react"
import Link from "next/link"
import { formatDateTime } from "@/lib/utils/date-helpers"
import { SharedAccessForm } from "@/components/shared-access-form"
import { AccessRequestsList } from "@/components/access-requests-list"
import { SharedAccessList } from "@/components/shared-access-list"

export default async function AccessControlPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const [sharedAccess, accessRequests, accessiblePatients] = await Promise.all([
    getSharedAccess(user.id),
    getAccessRequests(user.id),
    getAccessiblePatients(user.id),
  ])

  const pendingRequests = accessRequests.filter((req) => req.status === "pending")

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
              <h1 className="text-2xl font-bold text-gray-900">Access Control & Sharing</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Pending Requests Alert */}
        {pendingRequests.length > 0 && (
          <Card className="mb-8 border-orange-200 bg-orange-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-800">
                <UserCheck className="h-5 w-5" />
                Pending Access Requests ({pendingRequests.length})
              </CardTitle>
              <CardDescription>You have requests waiting for your approval</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingRequests.slice(0, 3).map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{request.requester_email}</p>
                      <p className="text-sm text-gray-600">Requesting {request.requested_access_type} access</p>
                      <p className="text-sm text-orange-600">{formatDateTime(request.created_at)}</p>
                    </div>
                    <Badge variant="secondary">Pending</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Grant Access Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-blue-600" />
                Grant Access
              </CardTitle>
              <CardDescription>Share your health records with doctors, family, or caregivers</CardDescription>
            </CardHeader>
            <CardContent>
              <SharedAccessForm />
            </CardContent>
          </Card>

          {/* Access Management */}
          <div className="lg:col-span-2 space-y-8">
            {/* Current Shared Access */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-green-600" />
                  People with Access ({sharedAccess.length})
                </CardTitle>
                <CardDescription>Manage who can view your health records</CardDescription>
              </CardHeader>
              <CardContent>
                <SharedAccessList sharedAccess={sharedAccess} />
              </CardContent>
            </Card>

            {/* Access Requests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-600" />
                  Access Requests ({accessRequests.length})
                </CardTitle>
                <CardDescription>Review and respond to access requests</CardDescription>
              </CardHeader>
              <CardContent>
                <AccessRequestsList requests={accessRequests} />
              </CardContent>
            </Card>

            {/* Patients You Can Access */}
            {accessiblePatients.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-blue-600" />
                    Patients You Can Access ({accessiblePatients.length})
                  </CardTitle>
                  <CardDescription>Health records you have been granted access to</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {accessiblePatients.map((access) => (
                      <div key={access.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">Patient Access</p>
                          <p className="text-sm text-gray-600">Access Type: {access.access_type}</p>
                          <p className="text-sm text-gray-600">Granted: {formatDateTime(access.consent_given_at)}</p>
                        </div>
                        <Button asChild size="sm">
                          <Link href={`/dashboard/patient/${access.patient_id}`}>View Records</Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
