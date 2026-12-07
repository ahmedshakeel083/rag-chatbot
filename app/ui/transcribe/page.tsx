"use client"

import { useState, useRef } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, TranscriptionResult } from "ai"
import Image from "next/image"

export default function Transcribe(){
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [transcript, setTranscript] = useState<TranscriptionResult | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function resetForm(){
    setFile(null)
    setTranscript(null)
    setError(null)
    if(fileRef.current) fileRef.current.value = ""
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>){
    const file = event.target.files?.[0]
    if(file) {
      setFile(file)
      setTranscript(null)
      setError(null)
    }

  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>){
    event.preventDefault()

    if(!file) {
      setError("Please select a file to upload")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("audio", file)

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData
      })

      if(!response.ok) throw new Error("Failed to transcribe audio")
      
      const data = await response.json()
      setTranscript(data)
      setFile(null)
      if(fileRef.current) fileRef.current.value = ""
    } catch (error) {
      console.error("Error in transcribing audio",error)
      setError(error instanceof Error ? error.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen  pb-36">
      <div className="w-full max-w-md p-4 border border-gray-300 rounded-md mb-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
            {error || "An error occurred while processing your request."}
          </div>
        )}
        {/* {messages.map((message) => (
          <div key={message.id} className="mb-4">
            <strong>{message.role === "user" ? "You" : "AI"}</strong>:
            {message.parts.map((part, index) => {
              switch(part.type){
                case "text":
                  return (
                    <div key={`${message.id}-${index}`} className="whitespace-pre-wrap">
                      {part.text}
                    </div>
                  );
                case "file":
                  if(part.mediaType?.startsWith("image/")){
                    return <Image
                      key={`${message.id}-${index}`}
                      src={part.url}
                      alt={part.filename ?? `attachement-${index}`}
                      width={500}
                      height={500}
                    />
                  }
                  if(part.mediaType?.startsWith("application/pdf")){
                    return <iframe
                      key={`${message.id}-${index}`}
                      src={part.url}
                      width={500}
                      height={600}
                      title={part.filename ?? `attachement-${index}`}
                    />
                  }
                  return null;
                default:
                  return null
              }
            })}
          </div>
        ))} */}
        {transcript?.text && !isLoading && (
          <div className="mb-8 p-4 bg-zinc-100 rounded-lg dark:bg-zinc-800">
            <h3 className="font-semi-bold mb-2">Transcript</h3>
            <p className="whitespace-pre-wrap">{transcript.text}</p>
          </div>
        )}
      </div>
      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 flex items-center justify-center bg-gray-900 border-t border-gray-300"
      >
        <div className="flex flex-col gap-2">
          {file && (
            <div className="flex items-center justify=between text-sm text-gray-600 dark:text-gray-400">
              <span className="">{file?.name}</span>
              <button type="button" onClick={resetForm} className="text-red-500 hover:text-red-600">Remove</button>
            </div>
          )}
          <div className="flex items-center gap-2">

            {/* <label htmlFor="audio-upload">
              {files?.length ? `${files.length} files attached` : "Attach Files"}
            </label>
            <input
              id="audio-upload"
              className="hidden"
              type="file"
              ref={fileRef}
              onChange={(event) => {
                if(event.target.files) setFile(event.target.files)
              }}
            /> */}
          </div>
          <div className="flex gap-2">
            <label htmlFor="audio-upload" className="flex-1 p-2 border border-zinc-300 dark:border-zinc-700 rounded dark:bg-zinc-800 shadow-xl cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-700 text-center">
              {file ? `Change File ` : "Select Audio File"}
            </label>
            <input
              id="audio-upload"
              className="hidden"
              type="file"
              accept="audio/*"
              ref={fileRef}
              onChange={handleFileChange}
            />
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
              disabled={isLoading || !file}
            >
              Generate
            </button>
          </div>
        </div>
      </form>
    </div>

  )
}