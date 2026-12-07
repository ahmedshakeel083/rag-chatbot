import { streamText, Output, createTextStreamResponse, toTextStream } from "ai"
import { pokemonSchema } from "./schema";
import {openai} from "@ai-sdk/openai";

export async function POST(request: Request) {
  try {
    const { type } = await request.json();
  
    const result = streamText({
      model: openai("gpt-4.1-mini"),
      output: Output.array({ element: pokemonSchema }),
      prompt: `Generate a list of 10 ${type} pokemon with their abilities.`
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
    const message = error instanceof Error ? error.message : "Failed to generate pokemon list"
    console.error("Pokemon request failed:", error)
    return new Response.json({ error: message }, { status: 500 })
  }

}