"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, X, Clock } from "lucide-react"
import { formatDateTime } from "@/lib/utils/date-helpers"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import type { AccessRequest } from "@/lib/types/access-control"

interface AccessRequestsListProps {
  requests: AccessRequest[]
}

export function AccessRequestsList({ requests }: AccessRequestsListProps) {
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})
  const { toast } = useToast()
  const router = useRouter()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "approved":
        return "bg-green-100 text-green-800"
      case "denied":
        return "bg-red-100 text-red-800"
      case "expired":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const respondToRequest = async (requestId: string, status: "approved" | "denied") => {
    setLoadingStates((prev) => ({ ...prev, [requestId]: true }))

    try {
      const response = await fetch(`/api/access/requests/${requestId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error("Failed to respond to request")
      }

      toast({
        title: `Request ${status}`,
        description: `The access request has been ${status}.`,
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to respond to request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoadingStates((prev) => ({ ...prev, [requestId]: false }))
    }
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No access requests</h3>
        <p className="text-gray-600 mb-6">You don't have any pending access requests.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div key={request.id} className="p-4 border rounded-lg bg-white">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-medium text-gray-900">{request.requester_email}</h3>
                <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
              </div>

              <p className="text-sm text-gray-600 mb-2">Requesting: {request.requested_access_type} access</p>
              <p className="text-sm text-gray-600 mb-2">Requested: {formatDateTime(request.created_at)}</p>

              {request.reason && <p className="text-sm text-gray-600 mb-2">Reason: {request.reason}</p>}

              <div className="flex flex-wrap gap-1">
                {Object.entries(request.requested_permissions).map(([permission, requested]) => (
                  <Badge key={permission} variant={requested ? "default" : "secondary"} className="text-xs">
                    {permission}
                  </Badge>
                ))}
              </div>
            </div>

            {request.status === "pending" && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => respondToRequest(request.id, "approved")}
                  disabled={loadingStates[request.id]}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => respondToRequest(request.id, "denied")}
                  disabled={loadingStates[request.id]}
                >
                  <X className="h-4 w-4 mr-1" />
                  Deny
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
