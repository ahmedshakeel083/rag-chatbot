import { transcribe } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request:Request){
  try {
    const formData = await request.formData()
    const audioFile = formData.get("audio") as File

    if(!audioFile) {
      return new Response("No audio file uploaded", { status: 400})
    }

    const arrayBuffer = await audioFile.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)

    const transcript = await transcribe({
      model: openai.transcription("whisper-1"),
      audio: uint8Array
    })

    return Response.json(transcript)
  } catch (error) {
    console.error("Failed to transcribe audio",error)
    return new Response("Failed to transcribe audio", { status: 500 })
  }
}