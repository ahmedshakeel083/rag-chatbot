import { generateImage} from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: Request){
  const number = 1024;
  try {
    const { prompt } = await request.json()

    const { image } = await generateImage({
      model: openai.imageModel("dall-e-3"),
      prompt,
      size: `${number}x${number}`,
      providerOptions: {
        openai: {
          style: "vivid",
          quality: "hd"
        }
      }
    })

    return new Response.json(image.base64)
  } catch (error) {
    console.error("Error in generating images, reason:", error);
    return new Response.json("Error in generating images", {status: 500})
  }
}