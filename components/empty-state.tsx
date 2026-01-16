import { Card, CardContent } from "@/components/ui/card"
import type { ReactNode } from "react"

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="border-border">
      <CardContent className="flex flex-col items-center justify-center py-16">
        <div className="rounded-full bg-muted p-4 mb-6">{icon}</div>
        <p className="text-lg font-semibold text-foreground mb-2">{title}</p>
        <p className="text-sm text-muted-foreground text-center max-w-xs mb-6">{description}</p>
        {action && <div>{action}</div>}
      </CardContent>
    </Card>
  )
}
