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
import { createMCPClient } from "@ai-sdk/mcp"
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp"
import {z} from "zod"
import { openai } from "@ai-sdk/openai"

const tools = {
  getLocation: tool({
    description: "Find out the location of the user",
    inputSchema: z.object({
      name: z.string().describe("Name of the user to be found")
    }),
    execute: async ({ name }) => {
      if(name === "Aftab Qureshi") return "Jaipur"
      if(name === "Suhel") return "Dehradun"
      if(name === "Abdul Quadir") throw new Error("Catch him, he is not a human")
      return "Never heard of this user"
    }
  }),
  getWeather: tool({
    description: "Get the weather of a Location",
    inputSchema: z.object({
      city: z.string().describe("The location to get the weather for")
    }),
    execute: async ({ city }) => {
      if(city === "Jaipur") return "10C and Fog"
      if(city === "Dehradun") return "50C and Snow"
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

    const httpTransport = new StreamableHTTPClientTransport(
      new URL("https://app.mockmcp.com/servers/5GBy-DHzi7kY/mcp"),
      {
        requestInit: {
          headers: {
            Authorization: "Bearer mcp_m2m_MyDk74hLIPjayCTbG1KfePVJqFrMWdlIHvyTRPlnvyQ_69fafe7bd6ae5d61"
          }
        }
      }
    )

    const mcpClient = await createMCPClient({
      transport: httpTransport
    })

    const mcpTools = await mcpClient.tools()

    const result = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages),
      tools: {...mcpTools, ...tools},
      stopWhen: stepCountIs(3),
      onEnd: async () => await mcpClient.close(),
      onError: async (error) => {
        await mcpClient.close()
        console.error("Error during Streaming ",error)
      }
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