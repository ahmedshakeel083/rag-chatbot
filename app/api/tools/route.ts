import { 
  UIMessage,
  InferUITools,
  UIDataTypes,
  streamText,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
  tool, 
  stepCountIs
} from "ai"
import {z} from "zod"
import { openai } from "@ai-sdk/openai"

const tools = {
  getWeather: tool({
    description: "Get the weather of a Location",
    inputSchema: z.object({
      city: z.string().describe("The location to get the weather for")
    }),
    execute: async ({ city }) => {
      if(city === "Sikar") return "10C and Fog"
      if(city === "Guna") return "50C and Snow"
      if(city ==="Bhopal") throw new Error("City is not in the planet Earth")
      return "Unknown"
    }
  })
}

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>

export async function POST(request: Request){
  try {
    const { messages } : { messages: ChatMessage[] } = await request.json()
    const result = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages),
      tools,
      stopWhen: stepCountIs(2)
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    })

  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { error: "Request body must be valid JSON" },
        { status: 400 },
      )
    }
    const message = error instanceof Error ? error.message : "Failed to stream chat completion"
    console.error("Chat Completion request failed:", error)
    return Response.json({ error: message }, { status: 500 })
  }
}