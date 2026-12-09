import { UIMessage, streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){
  try {
    const { messages }  : { messages : UIMessage[] }= await request.json()

    const result = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages)
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream
      })
    })
    
  } catch (error) {
    console.error("Error Streaming Multi Modal Chat", error)
    return Response.json({ error: "Error Streaming Multi Modal Chat" }, { status: 500})  
  }
}