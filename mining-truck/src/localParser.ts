import { LANDMARKS } from './landmarks'
import { ROCK_TYPES } from './rocks'
import { PILE } from './scenarios'
import type { Command } from './interpret'

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
}

// Finds a landmark mentioned in a piece of text, e.g. "the rock pile" -> 'rockPile'
function findPlace(s: string): string | null {
  return LANDMARKS.find((l) => s.includes(l.label.toLowerCase()))?.id ?? null
}

// Handles simple typed commands without the AI server:
//   "bring granite from the rock pile to the camp"
//   "move 2 rocks to the quarry"
//   "go to the camp"
// Returns null if the text isn't one of these.
export function parseLocal(text: string): Command[] | null {
  const t = text.toLowerCase()

  // Moving rocks (any type, or all types if none is named)
  if (/\b(move|bring|take|carry|haul|deliver|send)\b/.test(t)) {
    const toMatch = t.match(/\bto\b(.*)$/)
    const to = toMatch ? findPlace(toMatch[1]) : null
    if (to) {
      const rockType = ROCK_TYPES.find((r) => t.includes(r))
      const fromMatch = t.match(/\bfrom\b(.*?)(\bto\b|$)/)
      const from = (fromMatch && findPlace(fromMatch[1])) || PILE

      let count: number | undefined
      if (!/\b(all|every|rest|remaining)\b/.test(t)) {
        const digit = t.match(/\b(\d+)\b/)
        const word = Object.keys(NUMBER_WORDS).find((w) => new RegExp(`\\b${w}\\b`).test(t))
        count = digit ? parseInt(digit[1], 10) : word ? NUMBER_WORDS[word] : undefined
      }
      return [{ action: 'moveRocks', from, to, count, rockType }]
    }
  }

  // Just driving somewhere
  if (/\b(go|drive|head|return)\b/.test(t)) {
    const place = findPlace(t)
    if (place) return [{ action: 'moveTo', target: place }]
  }

  return null
}