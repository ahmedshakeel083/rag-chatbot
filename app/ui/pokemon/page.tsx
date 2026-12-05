"use client"

import { useState } from "react"
import { useObject } from "@ai-sdk/react"
import { pokemonListSchema } from "@/app/api/pokemon/schema"

export default function PokemonPage() {
  const [type, setType] = useState("")
  
  const { object, isLoading, error, submit, stop } = useObject({
    api: "/api/pokemon",
    schema: pokemonListSchema,
  })

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!type.trim()) return
    submit({ type })
    setType("")
  }

  return (
    <div className="flex flex-col w-full max-w-2xl pt-12 pb-24 mx-auto">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          {error.message || "An error occurred while processing your request."}
        </div>
      )}
      {object?.elements?.length > 0 && (
        <div className="space-y-8">
            {object?.elements?.map((pokemon: { name: string; abilities: string[] }) => (
              <div key={pokemon?.name}  className="bg-zinc-50 dark:bg-zinc-800 p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-bold mb-2">{pokemon?.name}</h3>
                <ul className="grid grid-cols-2 gap-4">
                  {pokemon?.abilities?.map((ability, index) => (
                    <li key={index} className="bg-zinc-100 dark:bg-zinc-700 p-3 rounded-md">
                      {ability}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 left-0 right-0 w-full max-w-2xl mx-auto p-4 flex items-center justify-center space-x-4 bg-gray-900 border-t border-gray-300">
        <div className="w-full max-w-2xl flex gap-2">
          <input
            type="text"
            placeholder="Enter a Pokemon type (e.g., fire, water, grass)"
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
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