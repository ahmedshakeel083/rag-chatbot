import { UIMessage, streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){
  try {
    const { messages } : { messages: UIMessage[] } = await request.json()
    const result = streamText({
      model: openai.responses("gpt-5-mini"),
      messages: await convertToModelMessages(messages),
      providerOptions: {
        openai: {
          reasoningSummary: "auto",
          reasoningEffort: "low"
        }
      }
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream, sendReasoning: true }),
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