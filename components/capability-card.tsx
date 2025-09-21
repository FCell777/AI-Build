"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { type LucideIcon, ArrowRight } from "lucide-react"

interface CapabilityCardProps {
  icon: LucideIcon
  title: string
  description: string
  color: string
  onClick: () => void
}

export function CapabilityCard({ icon: Icon, title, description, color, onClick }: CapabilityCardProps) {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:border-primary/30 cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${color} text-white`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg group-hover:text-primary transition-colors">{title}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
        <Button
          onClick={onClick}
          variant="outline"
          size="sm"
          className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-all bg-transparent"
        >
          Try it now
          <ArrowRight className="h-3 w-3 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </CardContent>
    </Card>
  )
}
