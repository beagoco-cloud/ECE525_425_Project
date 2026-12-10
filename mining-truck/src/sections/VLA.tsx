// The VLA section: a clickable map of a Vision-Language-Action model, and how each part
// shows up in our site. Click a block to see what it does, with a small picture of
// what goes in and comes out. The status labels show how much of each part
// our site actually has. "Follow a command" steps one example through every block, a
// Developer view shows the data behind each block, and "Tour this page" walks a new visitor
// through the layout. This tab is for learning only: it runs no AI.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

type Status = 'live' | 'simplified' | 'planned'

type Part = {
  id: string
  name: string
  kind: 'io' | 'ai'
  status: Status
  // position and size in the diagram (SVG units)
  x: number
  y: number
  w: number
  h: number
  lines: string[]
  role: string // one sentence: what it does
  input: string
  output: string
  haul: string // how it shows up in our site
  under: string // the lower-level detail
}

const PARTS: Part[] = [
  {
    id: 'camera',
    name: 'Camera image',
    kind: 'io',
    status: 'live',
    x: 16, y: 98, w: 118, h: 48,
    lines: ['Camera', 'image'],
    role: 'What the robot sees: one photo from a camera on the robot.',
    input: 'The scene',
    output: 'A grid of pixel values',
    haul: "A camera on the truck takes a 640 × 640 photo at each stop. It is only displayed on the Computer Vision tab.",
    under: 'A model reads the photo as 3 × H × W numbers (red, green, blue), each scaled from 0 to 1.',
  },
  {
    id: 'command',
    name: 'Command',
    kind: 'io',
    status: 'live',
    x: 16, y: 218, w: 118, h: 48,
    lines: ['Command'],
    role: 'What the person wants, typed in plain English.',
    input: 'Typed text',
    output: 'Token IDs (example numbers)',
    haul: 'The text box on the Mining Site tab.',
    under: "Text is split into tokens, and each token becomes an ID from the model's vocabulary. The LLM tab shows this.",
  },
  {
    id: 'vision',
    name: 'Vision encoder',
    kind: 'ai',
    status: 'planned',
    x: 196, y: 98, w: 126, h: 48,
    lines: ['Computer', 'vision'],
    role: 'Turns the photo into vectors the language model can read.',
    input: 'The photo',
    output: 'One vector per image patch',
    haul: 'Not built. The rock counts and types on the Computer Vision tab come from the simulation, not from a model looking at the photo.',
    under: 'A Vision Transformer cuts a 224 × 224 image into 16 × 16 patches: 14 × 14 = 196 patch vectors.',
  },
  {
    id: 'llm',
    name: 'Language model (LLM)',
    kind: 'ai',
    status: 'live',
    x: 196, y: 218, w: 126, h: 48,
    lines: ['LLM'],
    role: 'Reads the command and works out what the person is asking for.',
    input: 'Text tokens',
    output: 'One meaning vector per token',
    haul: 'A local Llama model (through Ollama) reads each command. The LLM tab traces it step by step.',
    under: 'Each token becomes an embedding vector. Attention lets every token look at every other token.',
  },
  {
    id: 'fusion',
    name: 'Multimodal fusion',
    kind: 'ai',
    status: 'planned',
    x: 342, y: 158, w: 112, h: 48,
    lines: ['Multimodal', 'fusion'],
    role: 'Combines what the robot sees with what it was told.',
    input: 'Image vectors + text vectors',
    output: 'One shared sequence',
    haul: 'Not built. It would let "bring granite to the crusher" be matched to the granite the camera actually sees.',
    under: 'Image and text vectors are joined into one sequence, so the word "granite" can attend to the patches that show granite.',
  },
  {
    id: 'decoder',
    name: 'Action decoder',
    kind: 'ai',
    status: 'simplified',
    x: 478, y: 158, w: 118, h: 48,
    lines: ['Action', 'decoder'],
    role: "Turns the model's understanding into robot commands.",
    input: 'The shared sequence',
    output: 'Actions',
    haul: 'Simplified: no trained decoder. The LLM writes named actions, and regular code checks them and plans the trips.',
    under: 'RT-2 splits each motion value into 256 bins and predicts a bin like a word. Our site uses named actions instead.',
  },
  {
    id: 'truck',
    name: 'Haul truck',
    kind: 'io',
    status: 'live',
    x: 642, y: 158, w: 102, h: 48,
    lines: ['Haul truck'],
    role: 'The robot that carries out the actions.',
    input: 'Actions',
    output: 'Movement, and a new state',
    haul: 'The 3D truck on the Mining Site tab drives, loads and dumps rocks.',
    under: 'Actions run in order. Each drive finishes before the next step starts.',
  },
  {
    id: 'state',
    name: 'Robot state',
    kind: 'io',
    status: 'live',
    x: 470, y: 316, w: 134, h: 40,
    lines: ['Robot state'],
    role: 'What the robot knows about itself after acting. It feeds the next decision.',
    input: 'The truck after its last action',
    output: 'Rock counts, rock types and load',
    haul: "Rock counts and rock types at each site, and the truck's load (for example 3 / 6), go with every command. The truck's position is not sent.",
    under: 'Sent as JSON with each request: rocksAt, typesAt and onTruck.',
  },
]

const STATUS_LABEL: Record<Status, string> = {
  live: 'Working in our site',
  simplified: 'Simplified in our site',
  planned: 'Not built in our site',
}
const STATUS_SHORT: Record<Status, string> = { live: 'Working', simplified: 'Simplified', planned: 'Not built' }
// Box outline for each status in the diagram
const DASH: Record<Status, string | undefined> = { live: undefined, simplified: '1.5 3', planned: '6 3' }

// Arrows in the diagram
const ARROWS = [
  'M134 122 H192', // camera -> vision
  'M134 242 H192', // command -> LLM
  'M322 122 H332 V172 H338', // vision -> fusion
  'M322 242 H332 V192 H338', // LLM -> fusion
  'M454 182 H474', // fusion -> decoder
  'M596 182 H638', // decoder -> truck
  'M693 206 V336 H608', // truck -> state
  'M470 336 H392 V300', // state -> back into the model
]

// One command followed through every block, in order
const WALK_COMMAND = 'bring granite to the crusher'
const WALK: { id: string; text: string }[] = [
  { id: 'camera', text: 'The camera takes a photo of the rock pile.' },
  { id: 'command', text: 'The person types "bring granite to the crusher."' },
  { id: 'vision', text: 'The vision encoder turns the photo into patch vectors, including the patches showing each rock.' },
  { id: 'llm', text: 'The LLM works out the request: move granite, and the destination is the crusher.' },
  { id: 'fusion', text: 'Fusion links the word "granite" to the rocks in the photo that look like granite.' },
  { id: 'decoder', text: 'The decoder outputs actions: drive to the pile, pick up the granite, drive to the crusher, dump.' },
  { id: 'truck', text: 'The truck carries out the actions.' },
  { id: 'state', text: 'The new state (granite now at the crusher) goes back in with the next command.' },
]

const REPO_FILE = 'https://github.com/beagoco-cloud/ECE525_425_Project/blob/main/mining-truck/src/sections/VLA.tsx'

// "Tour this page": each step points at one area of the page (matched by data-tour)
const TOUR: { target: string; title: string; text: string }[] = [
  { target: 'intro', title: 'What this page is', text: 'A VLA (Vision-Language-Action model) takes a camera image and a command, and outputs robot actions. This page explains how one works.' },
  { target: 'diagram', title: 'The diagram', text: 'Each box is one part of a VLA. Arrows show how data flows, from the camera and command on the left to the haul truck on the right.' },
  { target: 'legend', title: 'Box outlines', text: 'Solid boxes are working in our site, dotted ones are simplified, and grey dashed ones are not built.' },
  { target: 'detail', title: 'Look inside a box', text: 'Click any box in the diagram. This panel shows what it does, a picture of what goes in and comes out, and what happens under the hood.' },
  { target: 'walk', title: 'Follow a command', text: 'Press Start to follow one command through every box, one step at a time.' },
  { target: 'dev', title: 'Developer view', text: 'Turn this on to see the data behind the selected box, with a link to the code on GitHub.' },
  { target: 'learn', title: 'How a VLA learns', text: 'Three steps showing how a real VLA is trained from recorded robot demonstrations.' },
  { target: 'site', title: 'In our site', text: 'Which parts of a VLA our website has, and which are simplified or not built.' },
  { target: 'why', title: 'Why a VLA for a haul truck?', text: "How a VLA truck would differ from today's driverless trucks, and what is in the way." },
  { target: 'reading', title: 'Further reading', text: 'The research papers this page is based on, if you want to go deeper.' },
]


// ---------- small pictures for each part ----------

const PIX = ['#8a6f4e', '#a8875f', '#6e5a43', '#c2a57c', '#594a3a', '#9b7d57', '#b89a70', '#7a6449']

function Pixels({ n = 6 }: { n?: number }) {
  return (
    <div className="vz-pixels" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
      {Array.from({ length: n * n }, (_, i) => (
        <span key={i} style={{ background: PIX[(i * 7 + (i >> 2)) % PIX.length] }} />
      ))}
    </div>
  )
}

function Chips({ items, tone = 'word' }: { items: string[]; tone?: 'word' | 'num' | 'act' | 'key' }) {
  return (
    <div className="vz-chips">
      {items.map((t, i) => (
        <span key={i} className={`vz-chip ${tone}`}>
          {t}
        </span>
      ))}
    </div>
  )
}

// A short stack of colored bars standing for one vector
function Vec({ seed, color }: { seed: number; color: string }) {
  return (
    <span className="vz-vec">
      {[0, 1, 2, 3].map((k) => (
        <i key={k} style={{ width: `${30 + ((seed * 37 + k * 23) % 70)}%`, background: color }} />
      ))}
    </span>
  )
}

function Vecs({ n, color }: { n: number; color: string }) {
  return (
    <div className="vz-vecs">
      {Array.from({ length: n }, (_, i) => (
        <Vec key={i} seed={i + 1} color={color} />
      ))}
    </div>
  )
}

const Arrow = () => (
  <span className="vz-arrow" aria-hidden="true">
    →
  </span>
)

function Flow({ from, to, children }: { from: string; to: string; children: ReactNode }) {
  return (
    <figure className="vz">
      <div className="vz-row">{children}</div>
      <figcaption>
        <b>In:</b> {from} <span aria-hidden="true">→</span> <b>Out:</b> {to}
      </figcaption>
    </figure>
  )
}

function PartPicture({ part }: { part: Part }) {
  const io = { from: part.input, to: part.output }
  switch (part.id) {
    case 'camera':
      return (
        <Flow {...io}>
          <div className="vz-photo">
            <Pixels n={8} />
          </div>
          <Arrow />
          <div className="vz-tensor">
            <span>R</span>
            <span>G</span>
            <span>B</span>
            <small>3 × 640 × 640</small>
          </div>
        </Flow>
      )
    case 'command':
      return (
        <Flow {...io}>
          <Chips items={['move', '3', 'rocks', 'to', 'the', 'crusher']} />
          <Arrow />
          <Chips tone="num" items={['3714', '18', '23902', '311', '279', '62453']} />
        </Flow>
      )
    case 'vision':
      return (
        <Flow {...io}>
          <div className="vz-photo patched">
            <Pixels n={4} />
          </div>
          <Arrow />
          <Vecs n={8} color="#8a5a2b" />
          <small className="vz-note">…196 patches</small>
        </Flow>
      )
    case 'llm':
      return (
        <Flow {...io}>
          <Chips items={['move', '3', 'rocks']} />
          <Arrow />
          <Vecs n={3} color="#e0a526" />
        </Flow>
      )
    case 'fusion':
      return (
        <Flow {...io}>
          <div className="vz-stack">
            <Vecs n={4} color="#8a5a2b" />
            <Chips items={['bring', 'granite', 'to', 'crusher']} />
          </div>
          <Arrow />
          <div className="vz-merged">
            {['#8a5a2b', '#8a5a2b', '#8a5a2b', '#8a5a2b', '#e0a526', '#e0a526', '#e0a526', '#e0a526'].map((c, i) => (
              <Vec key={i} seed={i + 3} color={c} />
            ))}
          </div>
        </Flow>
      )
    case 'decoder':
      return (
        <figure className="vz">
          <div className="vz-compare">
            <div>
              <b>Real VLA (RT-2)</b>
              <div className="vz-bins" aria-label="256 bins, one chosen">
                {Array.from({ length: 32 }, (_, i) => (
                  <span key={i} className={i === 21 ? 'on' : ''} />
                ))}
              </div>
              <small>Picks 1 of 256 bins for each motion value</small>
            </div>
            <div>
              <b>Our site</b>
              <Chips tone="act" items={['moveTo rockPile', 'pickUp 3', 'moveTo crusher', 'dropOff']} />
              <small>Named actions, checked by code</small>
            </div>
          </div>
        </figure>
      )
    case 'truck':
      return (
        <Flow {...io}>
          <Chips tone="act" items={['drive', 'load', 'drive', 'dump']} />
          <Arrow />
          <Chips tone="key" items={['Crusher: 3 rocks']} />
        </Flow>
      )
    case 'state':
      return (
        <Flow {...io}>
          <div className="vz-json">
            <div>
              <span className="k">rocksAt</span> rockPile 7 · crusher 3
            </div>
            <div>
              <span className="k">typesAt</span> granite 2 · basalt 1 …
            </div>
            <div>
              <span className="k">onTruck</span> 0 / 6
            </div>
          </div>
          <Arrow />
          <Chips tone="key" items={['next command']} />
        </Flow>
      )
    default:
      return null
  }
}

// ---------- small icons for the learning and comparison cards ----------

const IconPhoto = () => (
  <svg viewBox="0 0 40 30" className="vz-icon" aria-hidden="true">
    <rect x="1" y="1" width="38" height="28" rx="3" fill="#f3efe8" stroke="#8a5a2b" strokeWidth="2" />
    <path d="M4 26 L15 13 L22 20 L28 15 L36 26 Z" fill="#a8875f" />
    <circle cx="29" cy="8" r="3" fill="#e0a526" />
  </svg>
)

const IconGear = () => (
  <svg viewBox="0 0 30 30" className="vz-icon" aria-hidden="true">
    <circle cx="15" cy="15" r="9" fill="none" stroke="#8a5a2b" strokeWidth="5" strokeDasharray="4 3" />
    <circle cx="15" cy="15" r="4" fill="#e0a526" />
  </svg>
)

const IconRobot = () => (
  <svg viewBox="0 0 34 30" className="vz-icon" aria-hidden="true">
    <rect x="5" y="7" width="24" height="18" rx="4" fill="#fbf4e2" stroke="#2b2a28" strokeWidth="2" />
    <circle cx="13" cy="16" r="2.5" fill="#2b2a28" />
    <circle cx="21" cy="16" r="2.5" fill="#2b2a28" />
    <path d="M17 7 V2" stroke="#2b2a28" strokeWidth="2" />
    <circle cx="17" cy="2" r="2" fill="#e0a526" />
  </svg>
)

const LEARN = [
  {
    icon: <IconPhoto />,
    title: '1. Recorded examples',
    picture: <Chips items={['photo', '"pick up the can"', '→ what the robot did']} />,
    text: 'People record robots doing tasks.',
  },
  {
    icon: <IconGear />,
    title: '2. Practice',
    picture: (
      <div className="vz-guess">
        <span className="vz-chip act">guess: left</span>
        <span className="vz-ne">≠</span>
        <span className="vz-chip key">real: right</span>
      </div>
    ),
    text: 'The model guesses the action, compares it with the real one, and adjusts its weights.',
  },
  {
    icon: <IconRobot />,
    title: '3. Trained VLA',
    picture: <div className="vz-big">970,000 demos</div>,
    text: (
      <>
        In{' '}
        <a href="https://arxiv.org/abs/2406.09246" target="_blank" rel="noreferrer">
          OpenVLA (Kim et al., 2024)
        </a>
        , the researchers trained their model on about 970,000 recorded robot demonstrations.
      </>
    ),
  },
]

const COMPARE = [
  ['Gets its jobs from', 'Dispatch software and set routes', 'A person describing the job in words'],
  ['Finds its way with', 'High-precision GPS and a site map', 'Camera images, plus other sensors'],
  ['A new kind of job', 'Engineers have to set it up', 'Could follow a new instruction'],
]

const BLOCKERS = ['Still research', 'Too slow for truck computers', 'Hard to prove safe', 'Little mining training data']

const CSS = `
.vla { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: minmax(260px, 0.75fr) minmax(0, 1.6fr); grid-auto-rows: max-content; align-items: start; gap: 24px 32px; padding: 4px 4px 24px; }
@media (max-width: 1000px) { .vla { grid-template-columns: minmax(0, 1fr); } }
.vla-left { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.vla-eyebrow { margin: 0; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #8a5a00; }
.vla-title { margin: -8px 0 0; font-size: 2rem; line-height: 1.15; }
.vla-lead { margin: 0; font-size: 1.05rem; line-height: 1.55; }
.vla-card { background: white; border: 1px solid #c9c2b4; border-radius: 6px; padding: 12px 14px; }
.vla-card small { display: block; font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: #5f5a52; margin-bottom: 8px; }
.vla-status { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.vla-status td { padding: 5px 4px 5px 0; border-bottom: 1px solid #ebe5da; }
.vla-status tr:last-child td { border-bottom: none; }
.vla-status td:last-child { text-align: right; }
.vla-honest { margin: 10px 0 0; padding: 8px 10px; background: #fbf1d9; border-radius: 6px; font-size: 0.88rem; line-height: 1.45; }
.vla-pill { padding: 2px 8px; border-radius: 10px; font-size: 0.78rem; font-weight: 600; white-space: nowrap; }
.vla-pill.live { background: #e3f0e3; color: #1e5c24; }
.vla-pill.simplified { background: #e8eef6; color: #23466e; }
.vla-pill.planned { background: #ece6dc; color: #5f5a52; }
.vla-links { margin: 0; padding-left: 18px; font-size: 0.9rem; line-height: 1.7; }
.vla-links a { color: #8a5a00; }
.vla-panel { background: white; border: 1px solid #c9c2b4; border-radius: 8px; min-width: 0; }
.vla-panel-head { display: flex; align-items: center; justify-content: flex-start; gap: 12px; flex-wrap: wrap; padding: 10px 18px; border-bottom: 1px solid #c9c2b4; }
.vla-panel-head h3 { margin: 0; font-size: 1.05rem; }
.vla-diagram { padding: 12px 12px 4px; }
.vla-diagram svg { width: 100%; height: auto; display: block; }
.vla-node { cursor: pointer; }
.vla-node:focus { outline: none; }
.vla-node:focus-visible rect.vla-box { stroke: #2b2a28; stroke-width: 3; }
.vla-detail { border-top: 1px solid #c9c2b4; padding: 14px 18px 18px; display: flex; flex-direction: column; gap: 12px; }
.vla-detail-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.vla-detail-head h4 { margin: 0; font-size: 1.2rem; }
.vla-role { margin: 0; font-size: 1rem; line-height: 1.45; }
.vla-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
@media (max-width: 1200px) { .vla-two { grid-template-columns: minmax(0, 1fr); } }
.vla-block { font-size: 0.92rem; line-height: 1.45; }
.vla-block b { display: block; font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; color: #5f5a52; margin-bottom: 2px; }
.vla-block p { margin: 0; }
.vla-under { background: #2b2a28; color: #f3efe8; border-radius: 6px; padding: 10px 12px; }
.vla-under b { color: #c9c2b4; }
.vla-devbtn { margin-left: auto; background: white; color: #2b2a28; border: 1px solid #c9c2b4; border-radius: 6px; padding: 5px 10px; font-size: 0.82rem; font-weight: 600; font-family: ui-monospace, Menlo, Consolas, monospace; cursor: pointer; }
.vla-devbtn.on { background: #2b2a28; color: #e0a526; border-color: #2b2a28; }
.vla-walk { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 0 18px 12px; padding: 10px 12px; background: #fbf4e2; border: 1px solid #e0a526; border-radius: 6px; font-size: 0.92rem; }
.vla-walk code { background: white; border: 1px solid #e0c98f; border-radius: 4px; padding: 1px 5px; }
.vla-walk-step { flex: 1; min-width: 200px; line-height: 1.4; }
.vla-walk-btns { display: flex; gap: 6px; margin-left: auto; }
.vla-walk button:disabled { opacity: 0.4; cursor: default; }
.vla-dev { background: #1e1d1b; border-radius: 6px; overflow: hidden; }
.vla-dev-head { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 8px 12px; font-size: 0.82rem; color: #c9c2b4; border-bottom: 1px solid #3a3835; }
.vla-dev-head a { color: #e0a526; }
.vla-dev pre { margin: 0; padding: 10px 12px; color: #f3efe8; font-size: 0.78rem; line-height: 1.5; overflow-x: auto; white-space: pre-wrap; word-break: break-word; }
.vla-intro { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
.vla-spot { outline: 3px solid #e0a526; outline-offset: 4px; border-radius: 8px; box-shadow: 0 0 0 9999px rgba(43, 42, 40, 0.18); position: relative; z-index: 2; }
g.vla-spot { outline: none; box-shadow: none; }
g.vla-spot rect { stroke: #e0a526; stroke-width: 3; }
.vla-tourcard { position: fixed; right: 24px; bottom: 24px; z-index: 50; width: min(340px, calc(100vw - 32px)); background: #2b2a28; color: #f3efe8; border-radius: 10px; padding: 14px 16px; box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35); display: flex; flex-direction: column; gap: 6px; }
.vla-tourcard small { font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: #c9c2b4; }
.vla-tourcard b { font-size: 1.05rem; }
.vla-tourcard p { margin: 0; line-height: 1.45; font-size: 0.93rem; }
.vla-tourbtns { display: flex; gap: 6px; justify-content: flex-end; margin-top: 6px; }
.vla-tourbtns button:disabled { opacity: 0.4; cursor: default; }
.vla-tourskip { margin-right: auto; background: transparent; color: #c9c2b4; border: none; text-decoration: underline; cursor: pointer; }
.vla-wide { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; }
@media (max-width: 1100px) { .vla-wide { grid-template-columns: minmax(0, 1fr); } }
.vla-wide section { background: white; border: 1px solid #c9c2b4; border-radius: 8px; padding: 14px 18px 18px; }
.vla-wide h3 { margin: 0 0 12px; font-size: 1.05rem; }
.vla-learn { display: flex; flex-direction: column; gap: 8px; }
.vla-learn > div { background: #f3efe8; border-radius: 6px; padding: 10px; display: grid; grid-template-columns: 38px minmax(0, 1fr); column-gap: 8px; row-gap: 4px; font-size: 0.86rem; line-height: 1.4; }
.vla-learn > div > svg { grid-row: 1 / span 3; }
.vla-learn > div > *:not(svg) { grid-column: 2; }
.vla-learn b { font-size: 0.9rem; }
.vla-learn p { margin: 0; color: #4a463f; }
.vla-learn a { color: #8a5a00; }
.vla-note { margin: 8px 0 0; font-size: 0.86rem; color: #5f5a52; }
.vla-cmp { width: 100%; border-collapse: collapse; font-size: 0.88rem; line-height: 1.35; }
.vla-cmp th, .vla-cmp td { text-align: left; padding: 7px 8px; border-bottom: 1px solid #ebe5da; vertical-align: top; }
.vla-cmp thead th { font-size: 0.75rem; letter-spacing: 0.05em; text-transform: uppercase; color: #5f5a52; }
.vla-cmp tbody th { font-weight: 600; color: #5f5a52; width: 28%; }
.vla-cmp td.vla-col { background: #fbf4e2; }
.vla-block-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.vla-block-row span { background: #ece6dc; color: #4a463f; border-radius: 12px; padding: 3px 10px; font-size: 0.82rem; font-weight: 600; }
.vla-block-row b { width: 100%; font-size: 0.75rem; letter-spacing: 0.05em; text-transform: uppercase; color: #5f5a52; }

/* pictures */
.vz { margin: 0; background: #f8f5ef; border: 1px solid #e2dbcd; border-radius: 6px; padding: 10px 12px; }
.vz figcaption { margin-top: 8px; font-size: 0.82rem; color: #5f5a52; }
.vz-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-height: 56px; }
.vz-arrow { color: #8a5a00; font-weight: 700; font-size: 1.2rem; }
.vz-photo { width: 56px; border: 2px solid #8a5a2b; border-radius: 4px; overflow: hidden; }
.vz-pixels { display: grid; aspect-ratio: 1; }
.vz-pixels span { display: block; }
.vz-photo.patched .vz-pixels { gap: 2px; background: white; }
.vz-tensor { display: flex; align-items: center; gap: 3px; }
.vz-tensor span { width: 26px; height: 26px; border: 1px solid #2b2a28; border-radius: 3px; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; color: white; }
.vz-tensor span:nth-child(1) { background: #b8564a; }
.vz-tensor span:nth-child(2) { background: #5f9152; }
.vz-tensor span:nth-child(3) { background: #4f6f9e; }
.vz-tensor small { margin-left: 8px; font-size: 0.78rem; color: #5f5a52; }
.vz-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.vz-chip { padding: 2px 7px; border-radius: 4px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.78rem; border: 1px solid #c9c2b4; background: white; white-space: nowrap; }
.vz-chip.word { background: #fbf1d9; border-color: #e0a526; }
.vz-chip.num { background: #2b2a28; color: #f3efe8; border-color: #2b2a28; }
.vz-chip.act { background: #e8eef6; border-color: #9db3cf; }
.vz-chip.key { background: #e3f0e3; border-color: #9cc59f; }
.vz-vecs, .vz-merged { display: flex; gap: 4px; align-items: flex-end; }
.vz-vec { display: inline-flex; flex-direction: column; gap: 2px; width: 22px; }
.vz-vec i { display: block; height: 5px; border-radius: 2px; }
.vz-note { font-size: 0.78rem; color: #5f5a52; }
.vz-stack { display: flex; flex-direction: column; gap: 6px; }
.vz-compare { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
@media (max-width: 700px) { .vz-compare { grid-template-columns: minmax(0, 1fr); } }
.vz-compare > div { display: flex; flex-direction: column; gap: 6px; }
.vz-compare b { font-size: 0.75rem; letter-spacing: 0.05em; text-transform: uppercase; color: #5f5a52; }
.vz-compare small { font-size: 0.8rem; color: #5f5a52; }
.vz-bins { display: flex; gap: 2px; align-items: flex-end; height: 26px; }
.vz-bins span { flex: 1; height: 40%; background: #d8cfbf; border-radius: 1px; }
.vz-bins span.on { height: 100%; background: #e0a526; }
.vz-json { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.78rem; background: #2b2a28; color: #f3efe8; border-radius: 4px; padding: 6px 8px; line-height: 1.6; }
.vz-json .k { color: #e0a526; margin-right: 4px; }
.vz-icon { width: 34px; height: 28px; }
.vz-guess { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.vz-ne { font-weight: 700; color: #a33a2b; }
.vz-big { font-size: 1.3rem; font-weight: 700; color: #8a5a00; line-height: 1; }
`

function onKey(e: KeyboardEvent, fn: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    fn()
  }
}

export default function VLA() {
  const [selected, setSelected] = useState('llm')
  const [walk, setWalk] = useState<number | null>(null) // step of the guided walkthrough, or null
  const [dev, setDev] = useState(false) // Developer view
  const [tour, setTour] = useState<number | null>(null) // step of the page tour, or null
  const root = useRef<HTMLDivElement>(null)
  const part = PARTS.find((p) => p.id === selected) ?? PARTS[0]


  // During the tour, outline the current area and scroll it into view
  useEffect(() => {
    const el = root.current
    if (!el) return
    el.querySelectorAll('.vla-spot').forEach((n) => n.classList.remove('vla-spot'))
    if (tour === null) return
    const target = el.querySelector(`[data-tour="${TOUR[tour].target}"]`)
    if (target) {
      target.classList.add('vla-spot')
      target.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [tour])

  function goWalk(i: number) {
    setWalk(i)
    setSelected(WALK[i].id)
  }

  const ink = '#2b2a28'
  const brown = '#8a5a2b'
  const gold = '#e0a526'
  const arrow = '#6b655c'

  return (
    <div className="vla" ref={root}>
      <style>{CSS}</style>

      {/* LEFT: what a VLA is, and how one learns */}
      <div className="vla-left">
        <div data-tour="intro" className="vla-intro">
          <p className="vla-eyebrow">VLA · Vision-Language-Action model</p>
          <h2 className="vla-title">How a robot sees, reads and acts</h2>
          <p className="vla-lead">
            A VLA takes a camera image and a command, and outputs robot actions. Click any block to look inside it.
          </p>
          <button className="go vla-tourbtn" onClick={() => setTour(0)}>
            Tour this page
          </button>
        </div>



        <section className="vla-card vla-learn-card" aria-label="How a VLA learns" data-tour="learn">
          <small>How a VLA learns</small>
          <div className="vla-learn">
            {LEARN.map((s) => (
              <div key={s.title}>
                {s.icon}
                <b>{s.title}</b>
                {s.picture}
                <p>{s.text}</p>
              </div>
            ))}
          </div>
          <p className="vla-note">
            Our site's LLM was never trained on truck data. It follows instructions written into its prompt.
          </p>
        </section>

        <div className="vla-card" data-tour="reading">
          <small>Further reading</small>
          <ul className="vla-links">
            <li>
              <a href="https://arxiv.org/abs/2307.15818" target="_blank" rel="noreferrer">
                RT-2 (Brohan et al., 2023)
              </a>
            </li>
            <li>
              <a href="https://arxiv.org/abs/2406.09246" target="_blank" rel="noreferrer">
                OpenVLA (Kim et al., 2024)
              </a>
            </li>
            <li>
              <a href="https://arxiv.org/abs/2010.11929" target="_blank" rel="noreferrer">
                Vision Transformer (Dosovitskiy et al., 2021)
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* RIGHT: the diagram and the selected part */}
      <section className="vla-panel" aria-label="VLA model diagram">
        <div className="vla-panel-head">
          <h3>Inside a VLA model</h3>
          <button data-tour="dev" className={`vla-devbtn${dev ? ' on' : ''}`} aria-pressed={dev} onClick={() => setDev(!dev)}>
            {'</>'} Developer view
          </button>
        </div>

        <div className="vla-diagram" data-tour="diagram">
          <svg
            viewBox="0 0 760 372"
            role="group"
            aria-label="VLA model: camera image and command go through computer vision and the LLM, are fused, decoded into actions for the haul truck, and the robot state loops back"
          >
            <defs>
              <marker id="vla-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" fill={arrow} />
              </marker>
            </defs>

            {/* VLA and VLM containers */}
            <g>
              <rect x="166" y="44" width="452" height="252" rx="12" fill="#fbf4e2" stroke={gold} strokeWidth="4" />
              <text x="606" y="70" textAnchor="end" fontSize="20" fontWeight="700" fill="#8a5a00">VLA</text>
              <rect x="182" y="80" width="284" height="200" rx="10" fill="#f3ece2" stroke={brown} strokeWidth="2.5" strokeDasharray="6 4" />
              <text x="456" y="102" textAnchor="end" fontSize="16" fontWeight="700" fill={brown}>VLM</text>
            </g>

            {/* arrows */}
            <g fill="none" strokeWidth="1.8">
              {ARROWS.map((d) => (
                <path key={d} d={d} stroke={arrow} markerEnd="url(#vla-arrow)" />
              ))}
            </g>

            <text x="700" y="270" fontSize="12" fill="#5f5a52">new state</text>

            {/* blocks */}
            {PARTS.map((p) => {
              const on = p.id === selected
              const fill = on ? '#f6e3c2' : p.status === 'planned' ? '#ece6dc' : '#ffffff'
              const stroke = on ? gold : p.kind === 'ai' ? brown : ink
              const cx = p.x + p.w / 2
              const cy = p.y + p.h / 2
              return (
                <g
                  key={p.id}
                  className="vla-node"
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={`${p.name}, ${STATUS_LABEL[p.status]}`}
                  onClick={() => setSelected(p.id)}
                  onKeyDown={(e) => onKey(e, () => setSelected(p.id))}
                >
                  <rect
                    className="vla-box"
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    rx="8"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={on ? 3 : 1.6}
                    strokeDasharray={DASH[p.status]}
                    strokeLinecap="round"
                  />
                  {p.lines.map((line, i) => (
                    <text
                      key={line}
                      x={cx}
                      y={cy + 5 + (i - (p.lines.length - 1) / 2) * 17}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="600"
                      fill={p.status === 'planned' && !on ? '#7a746b' : ink}
                    >
                      {line}
                    </text>
                  ))}
                </g>
              )
            })}

            {/* legend */}
            <g fontSize="12" fill="#5f5a52" data-tour="legend">
              <rect x="16" y="330" width="22" height="14" rx="3" fill="white" stroke={ink} strokeWidth="1.6" />
              <text x="44" y="341">Working</text>
              <rect x="110" y="330" width="22" height="14" rx="3" fill="white" stroke={ink} strokeWidth="1.6" strokeDasharray="1.5 3" strokeLinecap="round" />
              <text x="138" y="341">Simplified</text>
              <rect x="216" y="330" width="22" height="14" rx="3" fill="#ece6dc" stroke={ink} strokeWidth="1.6" strokeDasharray="6 3" />
              <text x="244" y="341">Not built</text>
            </g>
          </svg>
        </div>

        {/* Follow one command through the model */}
        <div className="vla-walk" data-tour="walk">
          {walk === null ? (
            <>
              <span>
                Follow <code>{WALK_COMMAND}</code> through the model.
              </span>
              <button className="go" onClick={() => goWalk(0)}>
                Start
              </button>
            </>
          ) : (
            <>
              <span className="vla-walk-step">
                <b>
                  Step {walk + 1} of {WALK.length}:
                </b>{' '}
                {WALK[walk].text}
              </span>
              <span className="vla-walk-btns">
                <button disabled={walk === 0} onClick={() => goWalk(walk - 1)}>
                  Back
                </button>
                {walk < WALK.length - 1 ? (
                  <button className="go" onClick={() => goWalk(walk + 1)}>
                    Next
                  </button>
                ) : (
                  <button className="go" onClick={() => setWalk(null)}>
                    Done
                  </button>
                )}
              </span>
            </>
          )}
        </div>

        <div className="vla-detail" aria-live="polite" data-tour="detail">
          <div className="vla-detail-head">
            <h4>{part.name}</h4>
            <span className={`vla-pill ${part.status}`}>{STATUS_LABEL[part.status]}</span>
          </div>
          <p className="vla-role">{part.role}</p>

          {dev ? (
            <div className="vla-dev">
              <div className="vla-dev-head">
                <span>
                  Data for this block in <code>PARTS</code> (VLA.tsx)
                </span>
                <a href={REPO_FILE} target="_blank" rel="noreferrer">
                  Open the code on GitHub
                </a>
              </div>
              <pre>{JSON.stringify(part, null, 2)}</pre>
            </div>
          ) : (
            <PartPicture part={part} />
          )}

          <div className="vla-two">
            <div className="vla-block">
              <b>In our site</b>
              <p>{part.haul}</p>
            </div>
            <div className="vla-block vla-under">
              <b>Under the hood</b>
              <p>{part.under}</p>
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM: what our site has of each part, and why a haul truck would want a VLA */}
      <div className="vla-wide">

        <section aria-label="In our site" data-tour="site">
          <h3>In our site</h3>
          <table className="vla-status">
            <tbody>
              {PARTS.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>
                    <span className={`vla-pill ${p.status}`}>{STATUS_SHORT[p.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="vla-honest">
            Not a full VLA: the truck's photo is never used to choose actions.
          </p>
        </section>

        <section aria-label="Why a VLA for a haul truck" data-tour="why">
          <h3>Why a VLA for a haul truck?</h3>
          <table className="vla-cmp">
            <thead>
              <tr>
                <th />
                <th>Driverless trucks today</th>
                <th>A VLA truck</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([row, today, vla]) => (
                <tr key={row}>
                  <th scope="row">{row}</th>
                  <td>{today}</td>
                  <td className="vla-col">{vla}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="vla-block-row">
            <b>What's in the way</b>
            {BLOCKERS.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </section>
      </div>

      {tour !== null && (
        <div className="vla-tourcard" role="dialog" aria-label="Page tour">
          <small>
            Tour · {tour + 1} of {TOUR.length}
          </small>
          <b>{TOUR[tour].title}</b>
          <p>{TOUR[tour].text}</p>
          <div className="vla-tourbtns">
            <button className="vla-tourskip" onClick={() => setTour(null)}>
              Close
            </button>
            <button disabled={tour === 0} onClick={() => setTour(tour - 1)}>
              Back
            </button>
            {tour < TOUR.length - 1 ? (
              <button className="go" onClick={() => setTour(tour + 1)}>
                Next
              </button>
            ) : (
              <button className="go" onClick={() => setTour(null)}>
                Done
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}