import { generateSpeech } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){
  try {
    const { text } = await request.json()
  
    const { audio } = await generateSpeech({
      model: openai.speech("tts-1"),
      text
    })

    return new Response(new Uint8Array(audio.uint8Array), {
      headers: {
        "Content-Type": audio.mediaType || "audio/mpeg",
      },
    })
  } catch (error) {
    console.error(error);
    return new Response("Failed to generate audio", {status: 500})
  }
}