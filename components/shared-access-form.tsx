"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import type { CreateSharedAccessData } from "@/lib/types/access-control"

export function SharedAccessForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState<CreateSharedAccessData>({
    accessor_email: "",
    access_type: "view_only",
    permissions: {
      allergies: true,
      medications: true,
      vaccinations: true,
      appointments: false,
      conditions: true,
    },
    expires_at: "",
    notes: "",
  })
  const { toast } = useToast()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/access/shared", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Failed to grant access")
      }

      toast({
        title: "Access granted",
        description: "The person has been granted access to your health records.",
      })

      // Reset form
      setFormData({
        accessor_email: "",
        access_type: "view_only",
        permissions: {
          allergies: true,
          medications: true,
          vaccinations: true,
          appointments: false,
          conditions: true,
        },
        expires_at: "",
        notes: "",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to grant access. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePermissionChange = (permission: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: checked,
      },
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="accessor_email" className="text-base">
          Email Address *
        </Label>
        <Input
          id="accessor_email"
          type="email"
          required
          value={formData.accessor_email}
          onChange={(e) => setFormData((prev) => ({ ...prev, accessor_email: e.target.value }))}
          className="h-12 text-base"
          placeholder="doctor@example.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="access_type" className="text-base">
          Access Level *
        </Label>
        <Select
          value={formData.access_type}
          onValueChange={(value: "full" | "view_only" | "emergency_only") =>
            setFormData((prev) => ({ ...prev, access_type: value }))
          }
        >
          <SelectTrigger className="h-12 text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="view_only">View Only</SelectItem>
            <SelectItem value="full">Full Access</SelectItem>
            <SelectItem value="emergency_only">Emergency Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label className="text-base">Specific Permissions</Label>
        <div className="space-y-3">
          {Object.entries(formData.permissions).map(([permission, checked]) => (
            <div key={permission} className="flex items-center space-x-2">
              <Checkbox
                id={permission}
                checked={checked}
                onCheckedChange={(checked) => handlePermissionChange(permission, checked as boolean)}
              />
              <Label htmlFor={permission} className="text-sm capitalize">
                {permission.replace("_", " ")}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="expires_at" className="text-base">
          Expiration Date (Optional)
        </Label>
        <Input
          id="expires_at"
          type="date"
          value={formData.expires_at}
          onChange={(e) => setFormData((prev) => ({ ...prev, expires_at: e.target.value }))}
          className="h-12 text-base"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-base">
          Notes (Optional)
        </Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
          className="text-base"
          placeholder="Any additional notes about this access..."
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
        {isLoading ? "Granting Access..." : "Grant Access"}
      </Button>
    </form>
  )
}
