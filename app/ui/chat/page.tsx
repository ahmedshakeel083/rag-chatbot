"use client"

import { useState } from "react"
import { useChat } from "@ai-sdk/react"
import { MyUIMessage } from "@/app/api/chat/types"

export default function Chat(){
  // const [messages, setMessages] = useState([])
  const [text, setText] = useState("")
  const { messages, sendMessage, status, error, stop } = useChat<MyUIMessage>()

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!text.trim()) return
    sendMessage({ text })
    setText("")
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      <div className="w-full max-w-md p-4 border border-gray-300 rounded-md mb-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
            {error.message || "An error occurred while processing your request."}
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className="mb-4">
            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
              {message.metadata?.totalTokens && <span>{message.metadata.totalTokens} tokens</span>}
              {message.metadata?.createdAt && <span>@{" "}{new Date(message.metadata.createdAt).toLocaleDateString([], {hour: "2-digit", minute:"2-digit", hour12: true})}</span>}
            </div>
            <strong>{message.role === "user" ? "You" : "AI"}</strong>:
            {message.parts.map((part, index) => {
              switch(part.type){
                case "text":
                  return (
                    <div key={`${message.id}-${index}`} className="whitespace-pre-wrap">
                      {part.text}
                    </div>
                  );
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
        className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 flex items-center justify-center space-x-4 bg-gray-900 border-t border-gray-300">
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
      </form>
    </div>

  )
}