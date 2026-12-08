import { 
  convertToModelMessages, 
  createUIMessageStreamResponse, 
  InferUITools, 
  streamText, 
  tool, 
  toUIMessageStream, 
  UIDataTypes, 
  UIMessage 
} from "ai"
import { openai } from "@ai-sdk/openai"
import {z} from "zod"

const tools = {
  getWeather: tool({
    description: "Find out the weather of the given city",
    inputSchema: z.object({
      city: z.string().describe("Name of the city whose weather is to be found")
    }),
    execute: async ({ city }) => {
      const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=${process.env.WEATHER_API_KEY}&q=${city}`)
      const data = await response.json()
      const weatherData = {
        location:{
          name: data.location.name,
          country: data.location.country,
          localtime: data.location.localtime,
        },
        current:{
          temp_c: data.current.temp_c,
          condition: {
            text: data.current.condition.text,
            code: data.current.condition.code
          }
        }
      }
      return weatherData

    }
  })
}

export type ToolApiChatMessage = UIMessage<never, UIDataTypes, InferUITools<typeof tools>>

export async function POST(request: Request){
  try {
    const { messages }: {messages: ToolApiChatMessage[]} = await request.json()

    const result = streamText({
      model: openai("gpt-4.1-mini"),
      messages: await convertToModelMessages(messages),
      tools
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream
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