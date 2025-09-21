import { openai } from "@ai-sdk/openai"
import {
  convertToModelMessages,
  type InferUITools,
  stepCountIs,
  streamText,
  tool,
  type UIDataTypes,
  type UIMessage,
  validateUIMessages,
} from "ai"
import { z } from "zod"

export const maxDuration = 30

const calculateSumTool = tool({
  description: "Calculate the sum of two numbers",
  inputSchema: z.object({
    a: z.number().describe("First number"),
    b: z.number().describe("Second number"),
  }),
  execute: async ({ a, b }) => a + b,
})

const getWeatherInformationTool = tool({
  description: "Get weather information for a specific city",
  inputSchema: z.object({
    city: z.string().describe("The city name to get weather for"),
  }),
  async *execute({ city }) {
    yield { state: "loading" as const }

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const weatherOptions = ["sunny", "cloudy", "rainy", "snowy", "windy", "partly cloudy"]
    const weather = weatherOptions[Math.floor(Math.random() * weatherOptions.length)]
    const temperature = Math.floor(Math.random() * 40) + 40 // 40-80°F

    yield {
      state: "ready" as const,
      temperature,
      weather,
    }
  },
})

const askForConfirmationTool = tool({
  description: "Ask the user for confirmation before proceeding with an action",
  inputSchema: z.object({
    message: z.string().describe("The confirmation message to show to the user"),
  }),
  outputSchema: z.string(),
})

const tools = {
  calculateSum: calculateSumTool,
  getWeatherInformation: getWeatherInformationTool,
  askForConfirmation: askForConfirmationTool,
} as const

export type AIToolsMessage = UIMessage<never, UIDataTypes, InferUITools<typeof tools>>

export async function POST(req: Request) {
  const body = await req.json()

  const messages = await validateUIMessages<AIToolsMessage>({
    messages: body.messages,
    tools,
  })

  const result = streamText({
    model: openai.responses("gpt-5"),
    messages: convertToModelMessages(messages),
    stopWhen: stepCountIs(10),
    tools,
    system: `You are an advanced AI agent with multiple capabilities. You are helpful, intelligent, and can:

1. Perform mathematical calculations using the calculateSum tool
2. Get weather information for any city using the getWeatherInformation tool  
3. Ask for user confirmation when needed using the askForConfirmation tool

Be conversational, helpful, and showcase your capabilities when appropriate. If a user asks about weather, use the weather tool. If they ask for calculations, use the math tool. Always be engaging and explain what you're doing.

When users ask general questions, provide thoughtful responses and suggest how your tools might be helpful for related tasks.`,
  })

  return result.toUIMessageStreamResponse({
    onFinish: (options) => {
      console.log("AI Agent conversation finished:", options)
    },
  })
}
