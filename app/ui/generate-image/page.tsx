"use client"

import Image from "next/image"
import { useState } from "react"

export default function GenerateImage(){
  const [prompt, setPrompt] = useState("")
  const [src, setSrc] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>){
    e.preventDefault()
    setIsLoading(true)
    setPrompt("")
    setError(null)

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ prompt })
      })
  
      const data = await response.json()
  
      if(!response.ok) throw new Error(data.error || "Unable to generate image for input")
      
      setSrc(`data:image/png;base64,${data}`)

    } catch (error) {
      console.error(error)
      setError(error instanceof Error ? error.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }
  return (
    <div className="flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          {error || "An error occurred while processing your request."}
        </div>
      )}
      <div className="relative w-full aspect-square mb-20">
        {isLoading ? (
          <div className="w-full h-full animate-pulse bg-gray-300 rounded-lg" />
        ) : src && (
          <Image
            className="w-full h-full object-cover rounded-lg shadow-lg"
            src={src}
            alt="Generate Image"
            width={1024}
            height={1024}
          />
        )}
      </div>
      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 flex items-center justify-center bg-gray-900 border-t border-gray-300"
      >
        <div className="flex gap-2">
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              type="text"
              placeholder="Describe the type of image you want to create"
              className="bg-gray-800 text-gray-300 placeholder:text-gray-500 border border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
              disabled={isLoading}
              >
                Generate
              </button>
          </div>
      </form>

    </div>
  )
}