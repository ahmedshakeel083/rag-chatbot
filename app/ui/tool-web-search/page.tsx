"use client"

import React, { useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import type { WebSearchChatMessage } from "@/app/api/tool-web-search/route"

export default function ToolWebSearch(){
  const [text, setText] = useState("")
  const { messages, sendMessage, status, error, stop } = useChat<WebSearchChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/tool-web-search"
    })
  })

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
        {messages.map((message) => {
          const sources = message.parts.filter((part) => part.type === "source-url")
          return (
          <div key={message.id} className="mb-4">
            <strong>{message.role === "user" ? "You" : "AI"}:</strong>
            {message.parts.map((part, index) => {
              switch(part.type){
                case "text":
                  return (
                    <div key={`${message.id}-${index}`} className="whitespace-pre-wrap">
                      {part.text}
                    </div>
                  );
                case "tool-web_search_preview":
                  switch(part.state){
                    case "input-streaming":
                      return (
                        <React.Fragment key={`${message.id}-getWeather-${index}`}>
                          <p>Preparing the Search</p>
                        </React.Fragment>
                      );
                    case "input-available":
                      return (
                      <React.Fragment key={`${message.id}-getWeather-${index}`}>
                        <p>Searching the Web</p>
                      </React.Fragment>
                      );
                    case "output-available":
                      return (
                      <React.Fragment key={`${message.id}-getWeather-${index}`}>
                        <p>Web Search Complete</p>
                        {message.role === "assistant" && sources.length && (
                          <div className="mb-2">
                            <p>Sources: {sources.length}</p>
                            {sources.map((source) => {
                              if(source.type === "source-url") {
                                const { url, title} = source
                                return (
                                  <a key={`${message.id}-${url}`} href={url} target="_blank" rel="noreferrer noopener">{title || url}</a>
                                )
                              }
                            })}
                          </div>
                        )}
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
                  };
                default:
                  return null
              }
            })}
          </div>
        )
        })}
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