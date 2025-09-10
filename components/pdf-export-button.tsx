"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { generateHealthRecordsPDF } from "@/lib/utils/pdf-generator"
import type { ButtonProps } from "@/components/ui/button"

interface PDFExportButtonProps extends ButtonProps {
  data: any
  filename: string
  children: React.ReactNode
}

export function PDFExportButton({ data, filename, children, ...buttonProps }: PDFExportButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const { toast } = useToast()

  const handleExport = async () => {
    setIsGenerating(true)

    try {
      await generateHealthRecordsPDF(data, filename)
      toast({
        title: "PDF Generated",
        description: "Your health records PDF has been downloaded successfully.",
      })
    } catch (error) {
      console.error("PDF generation error:", error)
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button {...buttonProps} onClick={handleExport} disabled={isGenerating}>
      {isGenerating ? "Generating..." : children}
    </Button>
  )
}
