const response = await fetch("http://localhost:3000/api/semantic-search", {
  method: "POST",
  headers: { "Content-Type": "application/json"},
  body: JSON.stringify({ "query": "A scifi movie about space"})
})

const data = await response.json()

console.log(data)