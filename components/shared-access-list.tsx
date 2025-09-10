"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Trash2, MoreHorizontal } from "lucide-react"
import { formatDateTime } from "@/lib/utils/date-helpers"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import type { SharedAccess } from "@/lib/types/access-control"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface SharedAccessListProps {
  sharedAccess: SharedAccess[]
}

export function SharedAccessList({ sharedAccess }: SharedAccessListProps) {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})
  const { toast } = useToast()
  const router = useRouter()

  const getAccessTypeColor = (type: string) => {
    switch (type) {
      case "full":
        return "bg-red-100 text-red-800"
      case "view_only":
        return "bg-blue-100 text-blue-800"
      case "emergency_only":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const revokeAccess = async (accessId: string) => {
    setLoadingStates((prev) => ({ ...prev, [accessId]: true }))

    try {
      const response = await fetch(`/api/access/shared/${accessId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to revoke access")
      }

      toast({
        title: "Access revoked",
        description: "The person's access to your health records has been revoked.",
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to revoke access. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoadingStates((prev) => ({ ...prev, [accessId]: false }))
    }
  }

  if (sharedAccess.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No shared access</h3>
        <p className="text-gray-600 mb-6">You haven't granted access to anyone yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {sharedAccess.map((access) => (
        <div key={access.id} className="p-4 border rounded-lg bg-white">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-medium text-gray-900">{access.accessor_email}</h3>
                <Badge className={getAccessTypeColor(access.access_type)}>{access.access_type}</Badge>
              </div>

              <p className="text-sm text-gray-600 mb-2">Granted: {formatDateTime(access.consent_given_at)}</p>

              {access.expires_at && (
                <p className="text-sm text-gray-600 mb-2">Expires: {formatDateTime(access.expires_at)}</p>
              )}

              <div className="flex flex-wrap gap-1 mb-2">
                {Object.entries(access.permissions).map(([permission, allowed]) => (
                  <Badge key={permission} variant={allowed ? "default" : "secondary"} className="text-xs">
                    {permission}
                  </Badge>
                ))}
              </div>

              {access.notes && <p className="text-sm text-gray-600">Notes: {access.notes}</p>}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" disabled={loadingStates[access.id]}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => revokeAccess(access.id)} className="text-red-600">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Revoke Access
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}
    </div>
  )
}
