"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import type { CreateMedicationData } from "@/lib/types/health-records"

export function MedicationForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<CreateMedicationData>({
    name: "",
    dosage: "",
    frequency: "",
    prescribed_by: "",
    start_date: "",
    end_date: "",
    notes: "",
    is_active: true,
  })
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const sanitizedData = {
        ...formData,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
      }

      console.log("[v0] Submitting medication form with data:", sanitizedData)

      const response = await fetch("/api/medications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(sanitizedData),
      })

      console.log("[v0] Medication API response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error("[v0] Failed to add medication:", response.status, errorData)
        throw new Error(errorData.error || "Failed to add medication")
      }

      const result = await response.json()
      console.log("[v0] Medication saved successfully:", result)

      if (result && result.id) {
        toast({
          title: "Medication added",
          description: "Your medication has been successfully recorded.",
        })

        // Reset form
        setFormData({
          name: "",
          dosage: "",
          frequency: "",
          prescribed_by: "",
          start_date: "",
          end_date: "",
          notes: "",
          is_active: true,
        })

        router.refresh()
      } else {
        throw new Error("Invalid response from server")
      }
    } catch (error) {
      console.error("[v0] Error adding medication:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add medication. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-base">
          Medication Name *
        </Label>
        <Input
          id="name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          className="h-12 text-base"
          placeholder="e.g., Lisinopril"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="dosage" className="text-base">
          Dosage
        </Label>
        <Input
          id="dosage"
          type="text"
          value={formData.dosage}
          onChange={(e) => setFormData((prev) => ({ ...prev, dosage: e.target.value }))}
          className="h-12 text-base"
          placeholder="e.g., 10mg"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="frequency" className="text-base">
          Frequency
        </Label>
        <Input
          id="frequency"
          type="text"
          value={formData.frequency}
          onChange={(e) => setFormData((prev) => ({ ...prev, frequency: e.target.value }))}
          className="h-12 text-base"
          placeholder="e.g., Once daily"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="prescribed_by" className="text-base">
          Prescribed By
        </Label>
        <Input
          id="prescribed_by"
          type="text"
          value={formData.prescribed_by}
          onChange={(e) => setFormData((prev) => ({ ...prev, prescribed_by: e.target.value }))}
          className="h-12 text-base"
          placeholder="e.g., Dr. Smith"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date" className="text-base">
            Start Date
          </Label>
          <Input
            id="start_date"
            type="date"
            value={formData.start_date}
            onChange={(e) => setFormData((prev) => ({ ...prev, start_date: e.target.value }))}
            className="h-12 text-base"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end_date" className="text-base">
            End Date
          </Label>
          <Input
            id="end_date"
            type="date"
            value={formData.end_date}
            onChange={(e) => setFormData((prev) => ({ ...prev, end_date: e.target.value }))}
            className="h-12 text-base"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="is_active"
          checked={formData.is_active}
          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_active: !!checked }))}
        />
        <Label htmlFor="is_active" className="text-base">
          Currently taking this medication
        </Label>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-base">
          Notes
        </Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
          className="text-base"
          placeholder="Additional notes about this medication..."
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
        {isLoading ? "Adding..." : "Add Medication"}
      </Button>
    </form>
  )
}
