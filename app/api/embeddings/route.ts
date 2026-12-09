import { embed, embedMany } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){

  const body = await request.json()

  if (typeof body.text !== "string" || body.text.trim() === "") {
    return Response.json({ error: "`text` must be a non-empty string" }, { status: 400 })
  }

  if(Array.isArray(body.texts) && body.texts.length) {
    const { values, embeddings, usage } = await embedMany({
      model: openai.embeddingModel("text-embedding-3-small"),
      values: body.texts,
      maxParallelCalls: 5
    })

    return Response.json({
      values,
      usage,
      embeddings,
      count: embeddings.length,
      dimension: embeddings[0].length 
    })
  }

  const { value, embedding, usage } = await embed({
    model: openai.embeddingModel("text-embedding-3-small"),
    value: body.text
  })

  return Response.json({
    value, embedding, usage, dimension: embedding.length
  })
}