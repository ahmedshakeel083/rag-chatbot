"use client"

import { useState } from "react";

export default function EnumPage(){
  const [text, setText ] = useState<string | "">("");
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [sentiment, setSentiment] = useState<string | "">("")

  async function analyzeSentiment(e: React.SubmitEvent<HTMLFormElement>){
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setText("")

    try {
      const response = await fetch("/api/enum", {
        method: "POST",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify({ text })
      });

      const data = await response.json()

      if(!response.ok) throw new Error(data.error || "Something went wrong")
      
      setSentiment(data)
    } catch (error) {
      console.error("Error:",error)
      setError(error instanceof Error ? error.message : "Something went wrong, Please try again")
    } finally {
      setIsLoading(false)
    }
  }


  return (
    <div className="flex flex-col w-full max-w-2xl pt-12 pb-24 mx-auto">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          {error || "An error occurred while processing your request."}
        </div>
      )}
      {isLoading ? (
        <div className="text-center">Analyzing sentiment</div>
      ) : sentiment ? (
        <div className="text-center text-3xl">
          {sentiment}
        </div>
      ) : null}
      <form
        onSubmit={analyzeSentiment}
        className="fixed bottom-0 left-0 right-0 w-full max-w-2xl mx-auto p-4 flex items-center justify-center space-x-4 bg-gray-900 border-t border-gray-300">
        <div className="w-full max-w-2xl flex gap-2">
          <input
            type="text"
            placeholder="Enter a Pokemon type (e.g., fire, water, grass)"
            name="type"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="p-4 w-full bg-gray-800 text-gray-300 placeholder:text-gray-500 border border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {isLoading ? (
            <button
              onClick={stop}
              type="button"
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
            >
              Generate
            </button>
          )}
        </div>
      </form>

    </div>
  )
}