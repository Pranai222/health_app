"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Pill, Calendar, User, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils/date-helpers"
import type { Medication } from "@/lib/types/health-records"

interface MedicationsListProps {
  medications: Medication[]
}

export function MedicationsList({ medications }: MedicationsListProps) {
  const [isDeleting, setIsDeleting] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  const activeMedications = medications.filter((med) => med.is_active)
  const inactiveMedications = medications.filter((med) => !med.is_active)

  const handleDelete = async (id: string) => {
    setIsDeleting(id)
    try {
      const response = await fetch(`/api/medications/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete medication")
      }

      toast({
        title: "Medication deleted",
        description: "The medication record has been removed.",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete medication. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDeleting(null)
    }
  }

  const MedicationCard = ({ medication }: { medication: Medication }) => (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Pill className="h-4 w-4 text-green-600" />
              <h3 className="font-semibold text-gray-900">{medication.name}</h3>
              <Badge variant={medication.is_active ? "default" : "secondary"}>
                {medication.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>

            <div className="space-y-1 text-sm text-gray-600">
              {medication.dosage && (
                <p>
                  <span className="font-medium">Dosage:</span> {medication.dosage}
                </p>
              )}
              {medication.frequency && (
                <p>
                  <span className="font-medium">Frequency:</span> {medication.frequency}
                </p>
              )}
              {medication.prescribed_by && (
                <p className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span className="font-medium">Prescribed by:</span> {medication.prescribed_by}
                </p>
              )}
              {medication.start_date && (
                <p className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span className="font-medium">Started:</span> {formatDate(medication.start_date)}
                </p>
              )}
              {medication.end_date && (
                <p className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span className="font-medium">Ended:</span> {formatDate(medication.end_date)}
                </p>
              )}
              {medication.notes && (
                <p>
                  <span className="font-medium">Notes:</span> {medication.notes}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-2 ml-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDelete(medication.id)}
              disabled={isDeleting === medication.id}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  if (medications.length === 0) {
    return (
      <div className="text-center py-8">
        <Pill className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 mb-4">No medications recorded yet</p>
        <p className="text-sm text-gray-500">Add your first medication using the form on the left</p>
      </div>
    )
  }

  return (
    <Tabs defaultValue="active" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="active">Active ({activeMedications.length})</TabsTrigger>
        <TabsTrigger value="inactive">Past ({inactiveMedications.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="active" className="mt-4">
        {activeMedications.length > 0 ? (
          <div className="space-y-4">
            {activeMedications.map((medication) => (
              <MedicationCard key={medication.id} medication={medication} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Pill className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No active medications</p>
          </div>
        )}
      </TabsContent>

      <TabsContent value="inactive" className="mt-4">
        {inactiveMedications.length > 0 ? (
          <div className="space-y-4">
            {inactiveMedications.map((medication) => (
              <MedicationCard key={medication.id} medication={medication} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No past medications</p>
          </div>
        )}
      </TabsContent>
    </Tabs>
  )
}
