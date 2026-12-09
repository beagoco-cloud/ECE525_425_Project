// The Home section: the page the site opens on. It explains what the site is for
// and what each tab does. Styles live in this file so no other CSS file needs to change.
// Colors come from the site theme in index.css (--header, --accent, --bg, --text).
import { useState } from 'react'

type Props = {
  onGo: (section: string) => void // jumps to another tab
}

// Tab names must match the names in SECTIONS in App.tsx exactly
const TABS = [
  {
    name: 'Mining Site Visualization',
    button: 'Open the site',
    blurb:
      'The simulated mine. Drive the haul truck with a dropdown, or type a command in plain English like "move 3 rocks from the rock pile to the crusher" and watch it carry out the job.',
  },
  {
    name: 'LLM',
    button: 'See how it works',
    blurb:
      'A large language model turns your typed command into an action plan the truck can follow. This tab breaks down each step, from splitting your words into tokens to checking the plan for safety.',
  },
  {
    name: 'Computer Vision',
    button: 'See what the truck sees',
    blurb:
      'Each time the truck arrives at the rock pile, its camera takes a photo and counts the types of rocks it sees. This tab shows what the truck saw.',
  },
  {
    name: 'VLA',
    button: 'Explore the diagram',
    blurb:
      'A clickable diagram of a vision-language-action model. It shows how vision and language come together to turn input into action, and which parts are already working in this project.',
  },
]

const APPLICATIONS = [
  [
    'Talking to machines in plain language',
    'Operators and dispatchers give instructions in everyday words instead of menus and codes, and a language model turns them into steps a machine can follow. (LLM tab)',
  ],
  [
    'Seeing the site',
    'Cameras and computer vision identify and count material automatically, so people spend less time checking by hand, and the same idea could help spot hazards. (Computer Vision tab)',
  ],
  [
    'Machines that see, understand, and act',
    'Combining the two, so a vehicle can take an instruction and carry it out using what its own cameras see. (VLA tab)',
  ],
]

const CSS = `
.home { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 4px 32px; }
.home-inner { max-width: 1100px; display: flex; flex-direction: column; gap: 28px; }
.home-hero { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 28px; align-items: center; }
@media (max-width: 900px) { .home-hero { grid-template-columns: minmax(0, 1fr); } }
.home-shot { margin: 0; }
.home-shot img { width: 100%; display: block; border: 1px solid #c9c2b4; border-radius: 8px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15); }
.home-shot figcaption { margin-top: 6px; font-size: 0.85rem; color: #5f5a52; }
.home-eyebrow { margin: 0; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #8a5a00; }
.home-title { margin: 4px 0 0; font-size: 2.2rem; line-height: 1.15; }
.home-lead { margin: 12px 0 0; font-size: 1.1rem; line-height: 1.6; max-width: 42em; }
.home h3.home-heading { margin: 0 0 12px; font-size: 1.2rem; }
.home-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
.home-card { background: white; border: 1px solid #c9c2b4; border-radius: 8px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; }
.home-card h4 { margin: 0; font-size: 1.05rem; }
.home-card p { margin: 0; line-height: 1.5; color: #4a463f; flex: 1; }
.home-card .go { align-self: flex-start; }
.home-apps { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px; }
.home-apps li { display: grid; grid-template-columns: 30px minmax(0, 1fr); gap: 12px; }
.home-num { width: 28px; height: 28px; border-radius: 14px; background: var(--header); color: white; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.home-apps b { display: block; margin-top: 3px; }
.home-apps span { color: #4a463f; line-height: 1.5; }
.home-note { margin: 12px 0 0; color: #5f5a52; font-size: 0.93rem; line-height: 1.5; }
.home-start { background: #fbf1d9; border: 1px solid var(--accent); border-radius: 8px; padding: 16px 20px; }
.home-start h3 { margin: 0 0 6px; }
.home-start p { margin: 0; line-height: 1.55; }
`

export default function Home({ onGo }: Props) {
  // If the screenshot file is missing, hide the picture instead of showing a broken icon
  const [hasImage, setHasImage] = useState(true)

  return (
    <div className="home">
      <style>{CSS}</style>

      <div className="home-inner">
        <div className="home-hero">
          <header>
            <p className="home-eyebrow">Haul Control</p>
            <h2 className="home-title">Applications of AI in Mining</h2>
            <p className="home-lead">
              Mining is dangerous, expensive, and repetitive, which makes it a good place to use AI.
              This site proposes a few ways AI could help, and lets you try each one on a small
              simulated mine with a 3D haul truck.
            </p>
          </header>

          {hasImage && (
            <figure className="home-shot">
              <img
                src={`${import.meta.env.BASE_URL}site-preview.png`}
                alt="The simulated mine with the haul truck, rock pile, crusher, camp, and quarry"
                onError={() => setHasImage(false)}
              />
              <figcaption>The simulated mine. You can drive the truck yourself.</figcaption>
            </figure>
          )}
        </div>

        <section className="home-start">
          <h3>Where to start</h3>
          <p>
            New here? Click <b>Play tutorial</b> in the top right for a short guided walkthrough
            with quizzes. Then explore the tabs below in any order. When you're done, the{' '}
            <b>Give feedback</b> button next to it helps us improve the site.
          </p>
        </section>

        <section>
          <h3 className="home-heading">What each tab does</h3>
          <div className="home-grid">
            {TABS.map((tab) => (
              <div key={tab.name} className="home-card">
                <h4>{tab.name}</h4>
                <p>{tab.blurb}</p>
                <button className="go" onClick={() => onGo(tab.name)}>
                  {tab.button}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="home-heading">AI applications this site proposes</h3>
          <ol className="home-apps">
            {APPLICATIONS.map(([title, text], i) => (
              <li key={title}>
                <span className="home-num">{i + 1}</span>
                <div>
                  <b>{title}</b>
                  <span>{text}</span>
                </div>
              </li>
            ))}
          </ol>
          <p className="home-note">
            Like any AI, these would need careful testing and safety limits before they control
            heavy equipment.
          </p>
        </section>
      </div>
    </div>
  )
}