"use client"

import type React from "react"

import { useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from "ai"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, Zap, Code, Calculator, Cloud, MessageSquare, Sparkles, Send, Bot } from "lucide-react"
import { AIMessage } from "./ai-message"
import { CapabilityCard } from "./capability-card"
import type { AIToolsMessage } from "@/app/api/ai-agent/route"

const capabilities = [
  {
    icon: Calculator,
    title: "Mathematical Computing",
    description: "Solve complex equations, perform calculations, and analyze mathematical problems",
    color: "bg-chart-1",
  },
  {
    icon: Cloud,
    title: "Weather Intelligence",
    description: "Get real-time weather information for any location worldwide",
    color: "bg-chart-2",
  },
  {
    icon: Code,
    title: "Code Generation",
    description: "Generate, debug, and optimize code in multiple programming languages",
    color: "bg-chart-3",
  },
  {
    icon: Brain,
    title: "Data Analysis",
    description: "Process and analyze complex datasets with intelligent insights",
    color: "bg-chart-4",
  },
]

export function AIAgent() {
  const [inputValue, setInputValue] = useState("")

  const { messages, sendMessage, addToolResult, status } = useChat<AIToolsMessage>({
    transport: new DefaultChatTransport({ api: "/api/ai-agent" }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,

    async onToolCall({ toolCall }) {
      if (toolCall.toolName === "getWeatherInformation") {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1500))
      }

      if (toolCall.toolName === "askForConfirmation") {
        // Let the UI handle confirmation
        return
      }
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim() && status !== "in_progress") {
      sendMessage({ text: inputValue })
      setInputValue("")
    }
  }

  const handleCapabilityClick = (capability: string) => {
    const prompts = {
      "Mathematical Computing": "Calculate the square root of 144 and show me the steps",
      "Weather Intelligence": "What's the weather like in San Francisco?",
      "Code Generation": "Write a Python function to find prime numbers",
      "Data Analysis": "Analyze the trend in global temperature data",
    }

    const prompt = prompts[capability as keyof typeof prompts]
    if (prompt) {
      sendMessage({ text: prompt })
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
            <Bot className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            AI Agent Pro
          </h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
          Your intelligent assistant powered by advanced AI capabilities. Ask questions, solve problems, and explore the
          future of AI interaction.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4">
          <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20">
            <Sparkles className="h-3 w-3 mr-1" />
            GPT-5 Powered
          </Badge>
          <Badge variant="outline">Multi-Tool Enabled</Badge>
        </div>
      </div>

      <Tabs defaultValue="chat" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Chat Interface
          </TabsTrigger>
          <TabsTrigger value="capabilities" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Capabilities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="space-y-6">
          {/* Chat Interface */}
          <Card className="border-2 border-primary/10 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5 border-b">
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                AI Conversation
              </CardTitle>
              <CardDescription>
                Start a conversation with your AI agent. Try asking about weather, math, coding, or any complex topic.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {/* Messages */}
              <div className="h-96 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-12">
                    <Bot className="h-12 w-12 mx-auto mb-4 text-primary/50" />
                    <p className="text-lg font-medium mb-2">Ready to assist you!</p>
                    <p>Ask me anything - from complex calculations to weather updates.</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <AIMessage key={message.id} message={message} onAddToolResult={addToolResult} />
                  ))
                )}
                {status === "in_progress" && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span>AI is thinking...</span>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="border-t bg-muted/30 p-4">
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask me anything... (e.g., 'What's the weather in Tokyo?' or 'Calculate 15% of 240')"
                    disabled={status === "in_progress"}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    disabled={!inputValue.trim() || status === "in_progress"}
                    className="bg-primary hover:bg-primary/90"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="capabilities" className="space-y-6">
          {/* Capabilities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {capabilities.map((capability, index) => (
              <CapabilityCard key={index} {...capability} onClick={() => handleCapabilityClick(capability.title)} />
            ))}
          </div>

          {/* Quick Actions */}
          <Card className="border-accent/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-accent">
                <Sparkles className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>Try these example prompts to see the AI agent in action</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  "What's the weather in New York?",
                  "Calculate compound interest for $1000 at 5% for 10 years",
                  "Write a sorting algorithm in JavaScript",
                  "Explain quantum computing in simple terms",
                ].map((prompt, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="justify-start text-left h-auto p-3 hover:bg-accent/10 hover:border-accent/30 bg-transparent"
                    onClick={() => sendMessage({ text: prompt })}
                  >
                    <MessageSquare className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="text-sm">{prompt}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
