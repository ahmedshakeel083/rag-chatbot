import { convertToModelMessages, createUIMessageStreamResponse, InferUITools, streamText, toUIMessageStream, UIDataTypes, UIMessage } from "ai"
import { openai } from "@ai-sdk/openai"
// import { anthropic } from "@ai-sdk/anthropic"

const tools = {
  web_search_preview: openai.tools.webSearch({}),
  // web_search: anthropic.tools.webSearch_20260318({
  //   maxUses: 1,
  // }),
}

export type WebSearchChatMessage = UIMessage<never, UIDataTypes, InferUITools<typeof tools>>

export async function POST(request: Request){
  try {
    const { messages }: {messages: WebSearchChatMessage[]} = await request.json()

    const result = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages),
      tools
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        sendSources: true
      })
    })

  } catch (error) {
    if(error instanceof SyntaxError) {
      return Response.json(
        { error: "Request body is invalid"},
        { status: 400}
      )
    }
    const message = error instanceof Error ? error.message : "Failed to fetch the details"
    console.error(error)
    return Response.json({ error : message}, {status: 500})
  }
}