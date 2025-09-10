"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, Clock, CheckCircle, Trash2, MoreHorizontal } from "lucide-react"
import { formatDateTime, isUpcoming, getDaysUntil } from "@/lib/utils/date-helpers"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import type { Reminder } from "@/lib/types/reminders"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface RemindersListProps {
  reminders: Reminder[]
}

export function RemindersList({ reminders }: RemindersListProps) {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})
  const { toast } = useToast()
  const router = useRouter()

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

  const markCompleted = async (reminderId: string) => {
    setLoadingStates((prev) => ({ ...prev, [reminderId]: true }))

    try {
      const response = await fetch(`/api/reminders/${reminderId}/complete`, {
        method: "PATCH",
      })

      if (!response.ok) {
        throw new Error("Failed to mark reminder as completed")
      }

      toast({
        title: "Reminder completed",
        description: "The reminder has been marked as completed.",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update reminder. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoadingStates((prev) => ({ ...prev, [reminderId]: false }))
    }
  }

  const deleteReminder = async (reminderId: string) => {
    setLoadingStates((prev) => ({ ...prev, [reminderId]: true }))

    try {
      const response = await fetch(`/api/reminders/${reminderId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete reminder")
      }

      toast({
        title: "Reminder deleted",
        description: "The reminder has been successfully deleted.",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete reminder. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoadingStates((prev) => ({ ...prev, [reminderId]: false }))
    }
  }

  if (reminders.length === 0) {
    return (
      <div className="text-center py-12">
        <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No reminders set</h3>
        <p className="text-gray-600 mb-6">Create your first reminder to stay on top of your health.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {reminders.map((reminder) => (
        <div
          key={reminder.id}
          className={`p-4 border rounded-lg ${
            reminder.is_completed
              ? "bg-gray-50 border-gray-200"
              : isUpcoming(reminder.reminder_date)
                ? "bg-blue-50 border-blue-200"
                : "bg-white border-gray-200"
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {reminder.is_completed ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : isUpcoming(reminder.reminder_date) ? (
                  <Clock className="h-5 w-5 text-blue-600" />
                ) : (
                  <Bell className="h-5 w-5 text-gray-400" />
                )}
                <h3 className={`text-lg font-medium ${reminder.is_completed ? "text-gray-500" : "text-gray-900"}`}>
                  {reminder.title}
                </h3>
                <Badge className={getTypeColor(reminder.reminder_type)}>{reminder.reminder_type}</Badge>
                {reminder.is_completed && <Badge variant="secondary">Completed</Badge>}
              </div>

              <p className="text-base text-gray-700 mb-2">{formatDateTime(reminder.reminder_date)}</p>

              {reminder.frequency && reminder.frequency !== "once" && (
                <p className="text-sm text-gray-600 mb-2">Repeats: {reminder.frequency}</p>
              )}

              {reminder.description && <p className="text-sm text-gray-600 mb-2">{reminder.description}</p>}

              {isUpcoming(reminder.reminder_date) && !reminder.is_completed && (
                <p className="text-sm font-medium text-blue-600">
                  {getDaysUntil(reminder.reminder_date) === 0
                    ? "Due today"
                    : `Due in ${getDaysUntil(reminder.reminder_date)} days`}
                </p>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" disabled={loadingStates[reminder.id]}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!reminder.is_completed && (
                  <DropdownMenuItem onClick={() => markCompleted(reminder.id)}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark Complete
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => deleteReminder(reminder.id)} className="text-red-600">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}
    </div>
  )
}
