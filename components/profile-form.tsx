"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import type { Profile, UpdateProfileData } from "@/lib/types/health-records"
import type { User } from "@supabase/supabase-js"
import { formatDateForInput } from "@/lib/utils/date-helpers"

interface ProfileFormProps {
  user: User
  profile: Profile | null
}

export function ProfileForm({ user, profile }: ProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<UpdateProfileData>({
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    date_of_birth: profile?.date_of_birth || "",
    phone_number: profile?.phone_number || "",
    emergency_contact_name: profile?.emergency_contact_name || "",
    emergency_contact_phone: profile?.emergency_contact_phone || "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to update profile")
      }

      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field: keyof UpdateProfileData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="first_name" className="text-base">
            First Name
          </Label>
          <Input
            id="first_name"
            type="text"
            value={formData.first_name || ""}
            onChange={(e) => handleChange("first_name", e.target.value)}
            className="h-12 text-base"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="last_name" className="text-base">
            Last Name
          </Label>
          <Input
            id="last_name"
            type="text"
            value={formData.last_name || ""}
            onChange={(e) => handleChange("last_name", e.target.value)}
            className="h-12 text-base"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date_of_birth" className="text-base">
          Date of Birth
        </Label>
        <Input
          id="date_of_birth"
          type="date"
          value={formatDateForInput(formData.date_of_birth)}
          onChange={(e) => handleChange("date_of_birth", e.target.value)}
          className="h-12 text-base"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone_number" className="text-base">
          Phone Number
        </Label>
        <Input
          id="phone_number"
          type="tel"
          value={formData.phone_number || ""}
          onChange={(e) => handleChange("phone_number", e.target.value)}
          className="h-12 text-base"
          placeholder="(555) 123-4567"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Emergency Contact</h3>
        <div className="space-y-2">
          <Label htmlFor="emergency_contact_name" className="text-base">
            Emergency Contact Name
          </Label>
          <Input
            id="emergency_contact_name"
            type="text"
            value={formData.emergency_contact_name || ""}
            onChange={(e) => handleChange("emergency_contact_name", e.target.value)}
            className="h-12 text-base"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="emergency_contact_phone" className="text-base">
            Emergency Contact Phone
          </Label>
          <Input
            id="emergency_contact_phone"
            type="tel"
            value={formData.emergency_contact_phone || ""}
            onChange={(e) => handleChange("emergency_contact_phone", e.target.value)}
            className="h-12 text-base"
            placeholder="(555) 123-4567"
          />
        </div>
      </div>

      <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
        {isLoading ? "Updating..." : "Update Profile"}
      </Button>
    </form>
  )
}
