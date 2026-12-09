"use client"

import React, { useState, useRef } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import Image from "next/image"
import type { ChatMessage } from "@/app/api/tool-generate-image/route"

export default function ToolGenerateImage(){
  const [text, setText] = useState("")
  const [files, setFiles] = useState<FileList | undefined>(undefined)
  const fileRef = useRef<HTMLInputElement>(null)

  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/tool-generate-image"
    })
  })

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>){
    e.preventDefault()
    if (!text.trim()) return
    sendMessage({ text, files })
    setText("")
    setFiles(undefined)

    if(fileRef.current) fileRef.current.value = ""
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen  pb-36">
      <div className="w-full max-w-md p-4 border border-gray-300 rounded-md mb-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
            {error.message || "An error occurred while processing your request."}
          </div>
        )}
        {messages.map((message) => (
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
                  return null
                case "tool-generateImage":
                  switch(part.state) {
                    case "input-streaming":
                      return (
                        <React.Fragment key={`${message.id}-getWeather-${index}`}>
                          <p>Recieving Image Generation request</p>
                          <pre>{JSON.stringify(part.input, null, 2)}</pre>
                        </React.Fragment>
                      );
                    case "input-available":
                      return (
                      <React.Fragment key={`${message.id}-getWeather-${index}`}>
                        <p>Generating Image for {part.input.prompt}</p>
                      </React.Fragment>
                      );
                    case "output-available":
                      return (
                      <React.Fragment key={`${message.id}-getWeather-${index}`}>
                        <p>Generated Image</p>
                        <Image
                          src={`data:image/png;base64,${part.output}`}
                          alt="Generate Image"
                          width={500}
                          height={500}
                          className="rounded-lg"
                        />
                      </React.Fragment>
                    );
                    case "output-error":
                      return (
                      <React.Fragment key={`${message.id}-getWeather-${index}`}>
                        <p>Web search Failed {part.errorText}</p>
                      </React.Fragment>
                    );
                    default:
                      return null
                  }
                default:
                  return null
              }
            })}
          </div>
        ))}
      </div>
      {(status ==="submitted" || status === "streaming") && (
        <div className="text-gray-500 italic">
          AI is thinking...
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 flex items-center justify-center bg-gray-900 border-t border-gray-300"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="file-upload">
              {files?.length ? `${files.length} files attached` : "Attach Files"}
            </label>
            <input
              id="file-upload"
              className="hidden"
              type="file"
              multiple
              ref={fileRef}
              onChange={(event) => {
                if(event.target.files) setFiles(event.target.files)
              }}
            />
          </div>
          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              type="text"
              placeholder="Type your message..."
              className="bg-gray-800 text-gray-300 placeholder:text-gray-500 border border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {status === "submitted" || status === "streaming" ? (
              <button
                type="button"
                onClick={stop}
                className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
                disabled={status !== "ready"}
              >
                Generate
              </button>
            )}
          </div>
        </div>
      </form>
    </div>

  )
}