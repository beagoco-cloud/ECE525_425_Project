// Backend that uses an open-source model running on your own computer through Ollama.
// This version keeps the instructions short and leans on examples, which small models follow better.
import express from 'express'

const OLLAMA_URL = 'http://localhost:11434/api/chat'
const MODEL = 'llama3.1:8b' // change this to any model you've pulled with Ollama

const app = express()
app.use(express.json())

app.post('/api/command', async (req, res) => {
  const { prompt, landmarks, capacity, state, rockTypes } = req.body ?? {}
  if (typeof prompt !== 'string' || !Array.isArray(landmarks)) {
    return res.status(400).json({ error: 'Bad request' })
  }

  const cap = Number.isInteger(capacity) ? capacity : 6
  const ids = landmarks.map((l) => l.id)
  const rocksAt = state?.rocksAt ?? {}
  const typesAt = state?.typesAt ?? {}
  // The kinds of rock the site knows about (sent by the website)
  const types =
    Array.isArray(rockTypes) && rockTypes.length > 0 && rockTypes.every((t) => typeof t === 'string')
      ? rockTypes
      : ['granite', 'basalt', 'limestone', 'sandstone']
  const onTruck = Number.isInteger(state?.onTruck) ? state.onTruck : 0
  const placeList = landmarks
    .map((l) => {
      const mix = Object.entries(typesAt[l.id] ?? {})
        .map(([type, n]) => `${type} ${n}`)
        .join(', ')
      return `- ${l.id} (${l.label}): ${rocksAt[l.id] ?? 0} rocks${mix ? ` (${mix})` : ''}`
    })
    .join('\n')

  // Ollama forces the model's answer to match this shape.
  const schema = {
    type: 'object',
    properties: {
      commands: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            action: { type: 'string', enum: ['moveTo', 'pickUp', 'dropOff', 'moveRocks'] },
            target: { type: 'string', enum: ids },
            from: { type: 'string', enum: ids },
            to: { type: 'string', enum: ids },
            count: { type: 'integer' },
            rockType: { type: 'string', enum: types },
          },
          required: ['action'],
        },
      },
      reply: { type: 'string' },
    },
    required: ['commands', 'reply'],
  }

  const system = `You control a mining truck. Answer with JSON: a list of "commands" and a short "reply".

Commands:
- moveTo: drive to a place (needs "target")
- pickUp: load rocks at the place where the truck is (optional "count", optional "rockType")
- dropOff: unload all rocks at the place where the truck is
- moveRocks: carry rocks from one place to another (needs "from" and "to"; leave out "count" to move all of them; optional "rockType")

Rock types: ${types.join(', ')}. Only set "rockType" when the user names a type of rock. Only set "count" when the user gives a number.

Places and the rocks there now:
${placeList}
On the truck: ${onTruck} (it holds ${cap} at most)

"from X to Y" means from = X and to = Y. "The pile" means the Rock pile.

Examples:
"go to the camp" -> {"commands":[{"action":"moveTo","target":"camp"}],"reply":"Heading to the camp."}
"move 3 rocks from the rock pile to the crusher" -> {"commands":[{"action":"moveRocks","from":"rockPile","to":"crusher","count":3}],"reply":"Taking 3 rocks to the crusher."}
"take all the rocks from the pile to the camp" -> {"commands":[{"action":"moveRocks","from":"rockPile","to":"camp"}],"reply":"Taking all the rocks to the camp."}
"bring 2 sandstone from the pile to the quarry" -> {"commands":[{"action":"moveRocks","from":"rockPile","to":"quarry","count":2,"rockType":"sandstone"}],"reply":"Taking 2 sandstone rocks to the quarry."}
"take all the granite to the camp" -> {"commands":[{"action":"moveRocks","from":"rockPile","to":"camp","rockType":"granite"}],"reply":"Taking all the granite to the camp."}
"pick up two basalt at the pile and go to the crusher" -> {"commands":[{"action":"moveTo","target":"rockPile"},{"action":"pickUp","count":2,"rockType":"basalt"},{"action":"moveTo","target":"crusher"}],"reply":"Picking up 2 basalt and driving to the crusher."}
"sing a song" -> {"commands":[],"reply":"I can only drive and move rocks."}`

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(120_000), // give up after 2 minutes instead of hanging for 5
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        format: schema,
        keep_alive: '30m', // keep the model loaded between commands so later ones start faster
        // temperature 0 = more consistent commands; num_predict stops a runaway answer
        options: { temperature: 0, num_predict: 400 },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt.slice(0, 500) },
        ],
      }),
    })
    if (!response.ok) throw new Error(`Ollama returned ${response.status}`)

    const data = await response.json()
    res.json(JSON.parse(data.message.content)) // { commands: [...], reply: "..." }
  } catch (err) {
    if (err?.name === 'TimeoutError') {
      console.error('The AI took longer than 2 minutes. Run "ollama ps" to see if it is on the CPU.')
    } else {
      console.error(err)
    }
    res.status(500).json({ error: 'The AI request failed' })
  }
})

app.listen(3001, () => console.log('Ollama API server running on http://localhost:3001'))