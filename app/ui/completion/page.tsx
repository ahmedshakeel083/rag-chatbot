"use client"
import {useState, useRef } from "react"

export default function CompletionPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isEmpty, setIsEmpty] = useState(true)
  const [completion, setCompletion] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInput = (e: React.InputEvent<HTMLInputElement>) => {
    const empty = e.currentTarget.value.trim().length === 0;
    if (empty !== isEmpty) setIsEmpty(empty); // only re-renders on transition
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const prompt = inputRef.current?.value.trim() || ""
    setLoading(true)
    setCompletion("")

    try {
      const response = await fetch("/api/completion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      })

      const data = await response.json()
      setCompletion(data.text)

      if(!response.ok) {
        throw new Error(data.error || "Failed to generate completion from the server.")
      }
    } catch (error) {
      console.error("Completion request failed:", error)
      setError(error instanceof Error ? error.message : "Failed to generate completion from the catch block.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          {error}
        </div>
      )}
      {loading && <p className="text-blue-500 mb-4">Loading...</p>}
      {completion && (
        <div className="border-gray-300 p-4 rounded-md mb-4 w-full max-w-md">
          <p className="">{completion}</p>
        </div>
      )}
      <form
        className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 flex items-center justify-center space-x-4 bg-gray-900 border-t border-gray-300"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          name="prompt"
          ref={inputRef}
          onInput={handleInput}
          placeholder="Enter your prompt..."
          className="border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
        >
          Generate
        </button>
      </form>
    </div>
  )
}