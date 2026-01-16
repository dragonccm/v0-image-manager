"use client"

import { CheckCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"

interface SuccessAlertProps {
  message: string
  onDismiss?: () => void
  autoClose?: number
}

export function SuccessAlert({ message, onDismiss, autoClose = 3000 }: SuccessAlertProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        onDismiss?.()
      }, autoClose)
      return () => clearTimeout(timer)
    }
  }, [autoClose, onDismiss])

  if (!isVisible) return null

  return (
    <div className="flex items-center justify-between gap-3 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-2">
        <CheckCircle className="w-5 h-5 flex-shrink-0" />
        <span>{message}</span>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsVisible(false)}
        className="h-6 w-6 p-0 text-green-600 hover:bg-green-100"
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  )
}
