import { 
  UIMessage, 
  streamText, 
  convertToModelMessages, 
  createUIMessageStreamResponse, 
  toUIMessageStream,
  tool, 
  stepCountIs,
  generateImage,
  UIDataTypes,
  InferUITools
} from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"

const number = 1024
const tools = {
  generateImage: tool({
    description: "Create an image from a prompt",
    inputSchema: z.object({
      prompt: z.string().describe("The prompt to generate an image for")
    }),
    execute: async ({ prompt }) => {
      const { image } = await generateImage({
        model: openai.imageModel("gpt-image-2.5-sunburst"),
        prompt,
        size: `${number}x${number}`,
        providerOptions: {
          openai: {
            quality: "high"
          }
        }
      })
      return image.base64
    },
    toModelOutput: ({ output }) => {
      return {
        type: "content",
        value: [{
          type: "file",
          mediaType: "image/png",
          data: { type: "data", data: output }
        }]
      }
    }
  })
}

export type ChatTools = InferUITools<typeof tools>
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>

export async function POST(request: Request){
  try {
    const { messages }  : { messages : ChatMessage[] }= await request.json()

    const result = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages, { tools }),
      tools,
      stopWhen: stepCountIs(2)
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