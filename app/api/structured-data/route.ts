import { streamText, Output, createTextStreamResponse, toTextStream } from "ai"
import { openai } from "@ai-sdk/openai"
import { recipeSchema } from "./schema"

export async function POST(request: Request){
  try {
    const { recipe } = await request.json()

    const result = streamText({
      model: openai("gpt-4.1-mini"),
      output: Output.object({ schema: recipeSchema }),
      prompt: `Generate a recipe for ${recipe}.`
    })

    return createTextStreamResponse({
      stream: toTextStream({ stream: result.stream }),
    })

  } catch (error) {
    if (error instanceof SyntaxError) {
      return new Response.json(
        { error: "Request body must be valid JSON" },
        { status: 400 },
      )
    }
    const message = error instanceof Error ? error.message : "Failed to generate recipe"
    console.error("Recipe request failed:", error)
    return new Response.json({ error: message }, { status: 500 })
  }
}