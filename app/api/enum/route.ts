import { generateText, Output } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request) {
  try {
    const { text } = await request.json()

    const result = await generateText({
      model: openai("gpt-4.1-mini"),
      output: Output.choice({
        options: ["positive", "negative", "neutral"],
      }),
      prompt: `Classify the sentiment of the following text: ${text}`,
    })

    return new Response.json(result.output)
  } catch (error) {
    console.error("Error classifying sentiment:", error)
    return new Response("Failed to classify sentiment", { status: 500 })
  }
}