import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getReminders, getUpcomingReminders } from "@/lib/database/reminders"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, ArrowLeft, Plus, Bell, Clock } from "lucide-react"
import Link from "next/link"
import { formatDateTime, getDaysUntil } from "@/lib/utils/date-helpers"
import { ReminderForm } from "@/components/reminder-form"
import { RemindersList } from "@/components/reminders-list"

export default async function RemindersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const [allReminders, upcomingReminders] = await Promise.all([
    getReminders(user.id),
    getUpcomingReminders(user.id, 72), // Next 3 days
  ])

  const getTypeColor = (type: string) => {
    switch (type) {
      case "medication":
        return "bg-green-100 text-green-800"
      case "appointment":
        return "bg-blue-100 text-blue-800"
      case "vaccination":
        return "bg-purple-100 text-purple-800"
      case "checkup":
        return "bg-orange-100 text-orange-800"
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
              <h1 className="text-2xl font-bold text-gray-900">Reminders & Notifications</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Upcoming Reminders Alert */}
        {upcomingReminders.length > 0 && (
          <Card className="mb-8 border-orange-200 bg-orange-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-800">
                <Bell className="h-5 w-5" />
                Upcoming Reminders ({upcomingReminders.length})
              </CardTitle>
              <CardDescription>You have reminders in the next 3 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingReminders.slice(0, 3).map((reminder) => (
                  <div key={reminder.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-orange-600" />
                      <div>
                        <p className="font-medium text-gray-900">{reminder.title}</p>
                        <p className="text-sm text-gray-600">{formatDateTime(reminder.reminder_date)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getTypeColor(reminder.reminder_type)}>{reminder.reminder_type}</Badge>
                      <span className="text-sm font-medium text-orange-700">
                        {getDaysUntil(reminder.reminder_date)} days
                      </span>
                    </div>
                  </div>
                ))}
                {upcomingReminders.length > 3 && (
                  <p className="text-sm text-gray-600 text-center pt-2">
                    And {upcomingReminders.length - 3} more upcoming reminders...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Add New Reminder Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-blue-600" />
                Create Reminder
              </CardTitle>
              <CardDescription>Set up a new health reminder or notification</CardDescription>
            </CardHeader>
            <CardContent>
              <ReminderForm />
            </CardContent>
          </Card>

          {/* Reminders List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-blue-600" />
                  All Reminders ({allReminders.length})
                </CardTitle>
                <CardDescription>Manage your health reminders and notifications</CardDescription>
              </CardHeader>
              <CardContent>
                <RemindersList reminders={allReminders} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
