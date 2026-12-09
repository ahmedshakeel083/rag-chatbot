import { embed } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){
  const { text } = await request.json()

  const result = await embed({
    model: openai.embeddingModel("text-embedding-3-small"),
    value: text
  })

  return Response.json(result)
}