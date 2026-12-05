"use client"

import { useCompletion } from "@ai-sdk/react"

export default function CompletionPage() {
  const { input, setInput, completion, isLoading, error, handleSubmit, stop } = useCompletion({
    api: "/api/stream",
  })

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      {error && (
        <p className="mb-4 text-red-500">
          {error.message}
        </p>
      )}
      {isLoading && <p className="mb-4 text-blue-500">Loading...</p>}
      {completion && (
        <div className="mb-4 w-full max-w-md rounded-md border border-gray-300 p-4">
          <p>{completion}</p>
        </div>
      )}
      <form
        className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 flex items-center justify-center space-x-4 bg-gray-900 border-t border-gray-300"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          name="prompt"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Enter your prompt..."
          className="border border-gray-300 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {isLoading ? (
          <button
            type="button"
            onClick={stop}
            className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md"
          >
            Stop
          </button>
        ): (
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
          >
            Generate
          </button>
        )}
      </form>
    </div>
  )
}