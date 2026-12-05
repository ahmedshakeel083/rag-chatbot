"use client"

import { useState } from "react"
import { useObject } from "@ai-sdk/react"
import { recipeSchema } from "@/app/api/structured-data/schema"

export default function StructuredDataPage(){
  const [recipe, setRecipe] = useState("")
  const { object, isLoading, error, submit, stop } = useObject({
    api: "/api/structured-data",
    schema: recipeSchema,
  })

  return (
    <div className="flex flex-col w-full max-w-2xl pt-12 pb-24 mx-auto">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          {error.message || "An error occurred while processing your request."}
        </div>
      )}
      {
        object?.recipe && (
          <div className="space-y-6 px-4">
            <h2 className="text-lg font-bold mb-2">{object.recipe.name}</h2>
            {object.recipe?.ingredients && (
              <>
                <h3 className="text-xl font-semibold mb-4">Ingredients:</h3>
                <ul className="grid grid-cols-2 gap-4">
                  {
                    object.recipe.ingredients.map((ingredient, index: number) => (
                      <li key={index} className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-lg">
                        <p className="font-medium">{ingredient?.name}</p>
                        <p className="text-zinc-600 dark:text-zinc-400">{ingredient?.quantity}</p>
                      </li>
                  ))}
                </ul>
              </>
            )}
            {object.recipe?.steps && (
              <>
                <h3 className="text-xl font-semibold mb-4">Instructions:</h3>
                <ol className="space-y-4">
                  {object.recipe.steps.map((step, index: number) => (
                    <li key={index} className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-lg">
                      <span className="font-medium mr-2">{index + 1}.</span> {step}
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        )
      }


      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit({ recipe })
          setRecipe("")
        }}
        className="fixed bottom-0 left-0 right-0 w-full max-w-2xl mx-auto p-4 flex items-center justify-center space-x-4 bg-gray-900 border-t border-gray-300">
        <div className="w-full flex gap-2">
          <input 
            type="text" 
            placeholder="Enter a recipe name..." 
            value={recipe}
            name="recipe"
            onChange={(e) => setRecipe(e.target.value)}
            className="w-full bg-gray-800 text-gray-300 placeholder:text-gray-500 border border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md py-2 px-4"
          />
          {isLoading ? (
            <button
              type="button"
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md"
              onClick={stop}
            >
              Stop
            </button>
          ) : (
            <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md"
          >
            {isLoading ? "Generating..." : "Generate"}
          </button>
          )}
        </div>
      </form>

    </div>
  )
}