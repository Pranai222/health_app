"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { exportHealthData } from "@/lib/utils/data-exporter"
import type { ButtonProps } from "@/components/ui/button"

interface DataExportButtonProps extends ButtonProps {
  data: any
  filename: string
  format: "json" | "csv"
  children: React.ReactNode
}

export function DataExportButton({ data, filename, format, children, ...buttonProps }: DataExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false)
  const { toast } = useToast()

  const handleExport = async () => {
    setIsExporting(true)

    try {
      await exportHealthData(data, filename, format)
      toast({
        title: "Data Exported",
        description: `Your health data has been exported as ${format.toUpperCase()} successfully.`,
      })
    } catch (error) {
      console.error("Data export error:", error)
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Button {...buttonProps} onClick={handleExport} disabled={isExporting}>
      {isExporting ? "Exporting..." : children}
    </Button>
  )
}
