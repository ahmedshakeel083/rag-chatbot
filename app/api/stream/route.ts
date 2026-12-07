import {
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
} from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){
  try {
    const { prompt} = await request.json()
    const result = streamText({
      model: openai("gpt-4.1-mini"),
      prompt,
    })

    result.usage.then((usage) => {
      console.log("Usage:", usage.inputTokens, "input tokens,", usage.outputTokens, "output tokens,", usage.totalTokens, "total tokens")
    })
    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    })
  } catch (error) {
    if (error instanceof SyntaxError) {
      return new Response.json(
        { error: "Request body must be valid JSON" },
        { status: 400 },
      )
    }
    const message = error instanceof Error ? error.message : "Failed to stream completion"
    console.error("Completion request failed:", error)
    return new Response.json({ error: message }, { status: 500 })
  }
}