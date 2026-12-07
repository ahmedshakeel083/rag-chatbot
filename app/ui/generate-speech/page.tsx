"use client"

import { useState, useRef, useEffect } from "react"

export default function GenerateSpeech() {
  const [text, setText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasAudio, setHasAudio] = useState(false)

  const audioUrlRef = useRef<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>){
    event.preventDefault()

    setIsLoading(true)
    setError(null)
    setText("")

    if(audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current)
      audioUrlRef.current = null
    }

    if(audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ""
      audioRef.current = null
    }

    try{
      const response = await fetch("/api/generate-speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
      })

      if(!response.ok) throw new Error("Failed to generate audio")

      const blob = await response.blob()
      audioUrlRef.current = URL.createObjectURL(blob)
      audioRef.current = new Audio(audioUrlRef.current)
      setHasAudio(true)
      audioRef.current.play()

      // audio.addEventListener("ended", () => {
      //   URL.revokeObjectURL(audioURL)
      // })

    } catch (error) {
      console.error(error)
      setError(error instanceof Error ? error.message : "Something went wrong")
      setHasAudio(false)
    } finally {
      setIsLoading(false)
    }
  }

  function replayAudio(){
    if(audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play()
    }
  }

  useEffect(() => {
    return () => {
      if(audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
      if(audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ""
      } 
    }
  }, [])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      {error && (
        <p className="mb-4 text-red-500">
          {error}
        </p>
      )}
      {isLoading && <p className="mb-4 text-blue-500">Generating Speech...</p>}

      {hasAudio && !isLoading && (
        <button
          onClick={replayAudio}
          className="mb-4 px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          Replay Audio
        </button>
      )}
      <form
        className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 flex items-center justify-center space-x-4 bg-gray-900 border-t border-gray-300"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          name="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Enter your prompt..."
          className="border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
          disabled= {isLoading}
        >
          Generate
        </button>
      </form>
    </div>
  )
}