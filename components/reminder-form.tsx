"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import type { CreateReminderData } from "@/lib/types/reminders"

export function ReminderForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<CreateReminderData>({
    title: "",
    description: "",
    reminder_type: "custom",
    reminder_date: "",
    frequency: "once",
  })
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/reminders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to create reminder")
      }

      toast({
        title: "Reminder created",
        description: "Your reminder has been successfully set up.",
      })

      // Reset form
      setFormData({
        title: "",
        description: "",
        reminder_type: "custom",
        reminder_date: "",
        frequency: "once",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create reminder. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title" className="text-base">
          Reminder Title *
        </Label>
        <Input
          id="title"
          type="text"
          required
          value={formData.title}
          onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
          className="h-12 text-base"
          placeholder="e.g., Take morning medication"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="reminder_type" className="text-base">
          Type *
        </Label>
        <Select
          value={formData.reminder_type}
          onValueChange={(value: "medication" | "appointment" | "vaccination" | "checkup" | "custom") =>
            setFormData((prev) => ({ ...prev, reminder_type: value }))
          }
        >
          <SelectTrigger className="h-12 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="medication">Medication</SelectItem>
            <SelectItem value="appointment">Appointment</SelectItem>
            <SelectItem value="vaccination">Vaccination</SelectItem>
            <SelectItem value="checkup">Health Checkup</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reminder_date" className="text-base">
          Date & Time *
        </Label>
        <Input
          id="reminder_date"
          type="datetime-local"
          required
          value={formData.reminder_date}
          onChange={(e) => setFormData((prev) => ({ ...prev, reminder_date: e.target.value }))}
          className="h-12 text-base"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="frequency" className="text-base">
          Frequency
        </Label>
        <Select
          value={formData.frequency || "once"}
          onValueChange={(value: "once" | "daily" | "weekly" | "monthly" | "yearly") =>
            setFormData((prev) => ({ ...prev, frequency: value }))
          }
        >
          <SelectTrigger className="h-12 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="once">One time only</SelectItem>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-base">
          Description
        </Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          className="text-base"
          placeholder="Additional details about this reminder..."
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
        {isLoading ? "Creating..." : "Create Reminder"}
      </Button>
    </form>
  )
}
