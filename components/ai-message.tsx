"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User, Bot, Calculator, Cloud, CheckCircle, XCircle, Loader2 } from "lucide-react"
import type { AIToolsMessage } from "@/app/api/ai-agent/route"

interface AIMessageProps {
  message: AIToolsMessage
  onAddToolResult: (params: { tool: string; toolCallId: string; output: string }) => void
}

export function AIMessage({ message, onAddToolResult }: AIMessageProps) {
  const isUser = message.role === "user"

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div className={`flex-1 max-w-[80%] ${isUser ? "text-right" : "text-left"}`}>
        <Card className={`p-4 ${isUser ? "bg-accent text-accent-foreground ml-auto" : "bg-card border-primary/10"}`}>
          {message.parts.map((part, index) => {
            switch (part.type) {
              case "text":
                return (
                  <div key={index} className="whitespace-pre-wrap">
                    {part.text}
                  </div>
                )

              case "tool-calculateSum":
                return (
                  <div key={index} className="space-y-2">
                    {part.state === "input-available" && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calculator className="h-4 w-4" />
                        <span>
                          Calculating: {part.input.a} + {part.input.b}
                        </span>
                      </div>
                    )}
                    {part.state === "output-available" && (
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-chart-1/10 text-chart-1">
                          <Calculator className="h-3 w-3 mr-1" />
                          Result: {part.output}
                        </Badge>
                      </div>
                    )}
                  </div>
                )

              case "tool-getWeatherInformation":
                return (
                  <div key={index} className="space-y-2">
                    {part.state === "input-available" && (
                      <div className="flex items-center gap-2 text-sm">
                        <Loader2 className="h-4 w-4 animate-spin text-chart-2" />
                        <span>Getting weather for {part.input.city}...</span>
                      </div>
                    )}
                    {part.state === "output-available" && (
                      <div className="space-y-2">
                        {part.output.state === "loading" ? (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Fetching weather data...</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-chart-2/10 text-chart-2">
                              <Cloud className="h-3 w-3 mr-1" />
                              {part.input.city}: {part.output.weather}, {part.output.temperature}°F
                            </Badge>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )

              case "tool-askForConfirmation":
                return (
                  <div key={index} className="space-y-3">
                    {part.state === "input-available" && (
                      <div className="space-y-3">
                        <p className="text-sm font-medium">{part.input.message}</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => {
                              onAddToolResult({
                                tool: "askForConfirmation",
                                toolCallId: part.toolCallId,
                                output: "Yes, confirmed.",
                              })
                            }}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Yes
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              onAddToolResult({
                                tool: "askForConfirmation",
                                toolCallId: part.toolCallId,
                                output: "No, denied",
                              })
                            }}
                          >
                            <XCircle className="h-3 w-3 mr-1" />
                            No
                          </Button>
                        </div>
                      </div>
                    )}
                    {part.state === "output-available" && (
                      <Badge variant="outline" className="text-xs">
                        Response: {part.output}
                      </Badge>
                    )}
                  </div>
                )

              default:
                return null
            }
          })}
        </Card>
      </div>
    </div>
  )
}
