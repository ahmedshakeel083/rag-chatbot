import { streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream, UIMessage } from "ai"
import { registry } from "./models"

export async function POST(request: Request){
  try {
    const { messages } : { messages: UIMessage[] } = await request.json()
    const result = streamText({
      model: registry.languageModel("openai:smart"),
      messages: await convertToModelMessages(messages)
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ 
        stream: result.stream
      }),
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