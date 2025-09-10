"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Calendar, User, MapPin } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Appointment } from "@/lib/types/health-records"

interface AppointmentFormProps {
  appointment?: Appointment | null
  onClose: () => void
}

export function AppointmentForm({ appointment, onClose }: AppointmentFormProps) {
  const [formData, setFormData] = useState({
    doctor_name: appointment?.doctor_name || "",
    specialty: appointment?.specialty || "",
    appointment_date: appointment?.appointment_date
      ? new Date(appointment.appointment_date).toISOString().slice(0, 16)
      : "",
    location: appointment?.location || "",
    reason: appointment?.reason || "",
    notes: appointment?.notes || "",
    status: appointment?.status || "scheduled",
  })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log("[v0] Submitting appointment form with data:", formData)

      if (!formData.appointment_date) {
        toast({
          title: "Error",
          description: "Please select a valid appointment date and time.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      const appointmentDate = new Date(formData.appointment_date)

      if (isNaN(appointmentDate.getTime())) {
        toast({
          title: "Error",
          description: "Please enter a valid date and time.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      if (appointmentDate < new Date()) {
        toast({
          title: "Error",
          description: "Appointment date cannot be in the past.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      const url = appointment ? `/api/appointments/${appointment.id}` : "/api/appointments"
      const method = appointment ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          appointment_date: appointmentDate.toISOString(),
        }),
      })

      console.log("[v0] Appointment API response status:", response.status)

      if (response.ok) {
        const result = await response.json()
        console.log("[v0] Appointment saved successfully:", result)

        toast({
          title: "Success",
          description: appointment ? "Appointment updated successfully" : "Appointment scheduled successfully",
        })
        onClose()
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error("[v0] Failed to save appointment:", response.status, errorData)

        toast({
          title: "Error",
          description: errorData.error || "Failed to save appointment. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error saving appointment:", error)
      toast({
        title: "Error",
        description: "Network error. Please check your connection and try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          <span>{appointment ? "Edit Appointment" : "Schedule New Appointment"}</span>
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="doctor_name" className="flex items-center space-x-1">
                <User className="w-4 h-4" />
                <span>Doctor Name *</span>
              </Label>
              <Input
                id="doctor_name"
                value={formData.doctor_name}
                onChange={(e) => handleChange("doctor_name", e.target.value)}
                placeholder="Dr. Smith"
                required
                className="text-lg p-3"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="specialty">Specialty</Label>
              <Input
                id="specialty"
                value={formData.specialty}
                onChange={(e) => handleChange("specialty", e.target.value)}
                placeholder="Cardiology, Dermatology, etc."
                className="text-lg p-3"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="appointment_date">Appointment Date & Time *</Label>
            <Input
              id="appointment_date"
              type="datetime-local"
              value={formData.appointment_date}
              onChange={(e) => handleChange("appointment_date", e.target.value)}
              required
              min={new Date().toISOString().slice(0, 16)}
              className="text-lg p-3"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center space-x-1">
              <MapPin className="w-4 h-4" />
              <span>Location</span>
            </Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleChange("location", e.target.value)}
              placeholder="Hospital name or address"
              className="text-lg p-3"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Visit</Label>
            <Input
              id="reason"
              value={formData.reason}
              onChange={(e) => handleChange("reason", e.target.value)}
              placeholder="Annual checkup, follow-up, etc."
              className="text-lg p-3"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value) => handleChange("status", value)}>
              <SelectTrigger className="text-lg p-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Additional notes about the appointment"
              rows={3}
              className="text-lg p-3"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-lg py-3"
            >
              {loading ? "Saving..." : appointment ? "Update Appointment" : "Schedule Appointment"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="text-lg py-3 bg-transparent">
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
