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
import type { CreateAllergyData } from "@/lib/types/health-records"

export function AllergyForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<CreateAllergyData>({
    allergen: "",
    severity: "mild",
    reaction: "",
    diagnosed_date: "",
    notes: "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/allergies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to create allergy")
      }

      toast({
        title: "Allergy added",
        description: "Your allergy has been successfully recorded.",
      })

      // Reset form
      setFormData({
        allergen: "",
        severity: "mild",
        reaction: "",
        diagnosed_date: "",
        notes: "",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add allergy. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="allergen" className="text-base">
          Allergen *
        </Label>
        <Input
          id="allergen"
          type="text"
          required
          value={formData.allergen}
          onChange={(e) => setFormData((prev) => ({ ...prev, allergen: e.target.value }))}
          className="h-12 text-base"
          placeholder="e.g., Peanuts, Shellfish, Pollen"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="severity" className="text-base">
          Severity *
        </Label>
        <Select
          value={formData.severity}
          onValueChange={(value: "mild" | "moderate" | "severe") =>
            setFormData((prev) => ({ ...prev, severity: value }))
          }
        >
          <SelectTrigger className="h-12 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="mild">Mild</SelectItem>
            <SelectItem value="moderate">Moderate</SelectItem>
            <SelectItem value="severe">Severe</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reaction" className="text-base">
          Reaction
        </Label>
        <Input
          id="reaction"
          type="text"
          value={formData.reaction}
          onChange={(e) => setFormData((prev) => ({ ...prev, reaction: e.target.value }))}
          className="h-12 text-base"
          placeholder="e.g., Hives, Swelling, Difficulty breathing"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="diagnosed_date" className="text-base">
          Date Diagnosed
        </Label>
        <Input
          id="diagnosed_date"
          type="date"
          value={formData.diagnosed_date}
          onChange={(e) => setFormData((prev) => ({ ...prev, diagnosed_date: e.target.value }))}
          className="h-12 text-base"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-base">
          Additional Notes
        </Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
          className="text-base"
          placeholder="Any additional information about this allergy..."
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
        {isLoading ? "Adding..." : "Add Allergy"}
      </Button>
    </form>
  )
}
