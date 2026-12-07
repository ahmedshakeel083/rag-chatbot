import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

const defaultPrompt = "what industries and factories can use plastic waste"

async function complete(prompt: string) {
  const { text } = await generateText({
    model: openai("gpt-4.1-mini"),
    prompt,
  })

  return text
}

export async function GET(request: Request) { 
  const prompt = new URL(request.url).searchParams.get("prompt")?.trim() || defaultPrompt

  try {
    return new Response.json({ text: await complete(prompt) })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate completion"
    console.error("Completion request failed:", error)
    return new Response.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const prompt =
      typeof body?.prompt === "string" ? body.prompt.trim() || defaultPrompt : defaultPrompt
    return new Response.json({ text: await complete(prompt) })
  } catch (error) {
    if (error instanceof SyntaxError) {
      return new Response.json(
        { error: "Request body must be valid JSON" },
        { status: 400 },
      )
    }

    const message = error instanceof Error ? error.message : "Failed to generate completion"
    console.error("Completion request failed:", error)
    return new Response.json({ error: message }, { status: 500 })
  }
}