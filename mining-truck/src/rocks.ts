import manifest from './rockImages.json'

export const CAPACITY = 6 // how many rocks fit on the truck

export const ROCK_TYPES = ['granite', 'basalt', 'limestone', 'sandstone'] as const
export type RockType = (typeof ROCK_TYPES)[number]
export const ROCK_COLORS: Record<RockType, string> = {
  granite: '#b8a59a',
  basalt: '#3a3a3d',
  limestone: '#d8d2c0',
  sandstone: '#c28f5a',
}

export type Rock = {
  id: number
  place: string | null
  type: RockType
  img: string // dataset photo shown in the gallery
  dx: number
  dz: number
  rot: number
  size: number
  from?: [number, number, number]
  t0?: number
}

export function scatter() {
  const angle = Math.random() * Math.PI * 2
  const r = Math.sqrt(Math.random()) * 2.4
  return { dx: Math.cos(angle) * r, dz: Math.sin(angle) * r, rot: Math.random() * Math.PI * 2 }
}

export function makeRocks(place: string, count: number): Rock[] {
  return Array.from({ length: count }, (_, i) => {
    const type = ROCK_TYPES[i % ROCK_TYPES.length]
    const imgs = manifest[type]
    return {
      id: i,
      place,
      type,
      // BASE_URL adds the GitHub Pages folder (/ECE525_425_Project/) in front of the image path
      img: import.meta.env.BASE_URL + imgs[Math.floor(Math.random() * imgs.length)].replace(/^\//, ''),
      size: 0.4 + Math.random() * 0.3,
      ...scatter(),
    }
  })
}