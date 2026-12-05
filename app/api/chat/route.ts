import { UIMessage, streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){
  try {
    const { messages } : { messages: UIMessage[] } = await request.json()
    const result = streamText({
      model: openai("gpt-4.1-mini"),
      system: "You are a helpful assistant that responds to user messages in a concise and informative manner. You should not ask the user for more information, and you should not provide any personal opinions or advice. Your responses should be based on factual information and should be as accurate as possible.",
      messages: await convertToModelMessages(messages)
    })

    result.usage.then((usage) => {
      console.log({
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        totalTokens: usage.totalTokens,
      })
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