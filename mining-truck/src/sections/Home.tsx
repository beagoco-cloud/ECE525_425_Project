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

// Facts about haul trucks. Figures are reported ranges from industry and research
// sources (listed in SOURCES), not guarantees for every mine.
const FACTS = [
  ['50–60%', 'of mining costs can come from loading and hauling, according to one study. It is often the biggest cost a mine can control.'],
  ['25–40%', 'of hauling cost is fuel, depending on the site, so wasted driving and idling cost money and add emissions.'],
  ['15–30%', 'lower load-and-haul costs are reported by operators and equipment makers for mature driverless truck systems.'],
]

// How haul trucks have moved from human drivers toward AI, in plain steps
const STEPS = [
  ['Driver-operated trucks', 'A person drives every load, so speed, routes, and loading vary from shift to shift.'],
  ['Fleet management', 'GPS and dispatch software track trucks and assign jobs using fixed rules.'],
  ['Autonomous haulage', 'Driverless trucks follow set routes in a closed zone. They don\'t take breaks or shift changes, so they drive more consistently.'],
  ['AI on top', 'Models learn from site data to decide which truck goes where, use less fuel, and predict breakdowns before they happen.'],
]

const APPLICATIONS = [
  [
    'Giving trucks instructions in plain language',
    'A supervisor could type a job like "move 3 rocks from the rock pile to the crusher," and a language model turns it into steps the truck can follow. Every step is checked before the truck moves. (LLM tab)',
  ],
  [
    'Trucks that see what they carry',
    'Cameras and computer vision can recognize and count material at a site, so the truck knows what it is picking up without someone checking by hand. The same idea could help spot hazards. (Computer Vision tab)',
  ],
  [
    'Seeing, understanding, and acting together',
    'A vision-language-action model combines both, so a truck can take an instruction and carry it out using what its own cameras see. (VLA tab)',
  ],
]

// Wider uses of AI for haul fleets that this site describes but does not simulate
const BEYOND = [
  ['Smarter dispatch', 'Rule-based dispatch struggles when conditions change. In one simulation study, AI dispatch moved 23–33% more material and cut truck waiting times by up to 55%. These are simulation results, not field-proven numbers.'],
  ['Fuel savings', 'Analytics that find wasteful road sections and coach drivers have been reported to cut hauling fuel use by 5–10%.'],
  ['Predictive maintenance', 'Sensor data and machine learning can flag faults and tyre wear early, so trucks break down less often.'],
]

const SOURCES = [
  ['Skillings: Autonomous haulage ROI (2026)', 'https://www.skillings.net/autonomous-haulage-roi-2026-the-hard-data-behind-the-0.50-tonne-savings-target/'],
  ['Skillings: Autonomous mining technology (2026)', 'https://www.skillings.net/autonomous-mining-technology-2026-5684-trucks-and-the-cost-curve/'],
  ['McKinsey: Advanced analytics for fuel optimization in open-pit mining', 'https://karriere.mckinsey.de/~/media/mckinsey/industries/metals%20and%20mining/our%20insights/advanced%20analytics%20can%20help%20achieve%20fuel%20optimization%20in%20open%20pit%20mining/advanced-analytics-can-help-achieve-fuel-optimization-in-open-pit-mining_vf.pdf'],
  ['Mining.com: AI boosts mining truck efficiency', 'https://www.mining.com/ai-boosts-mining-trucks-efficiency-with-55-shorter-queues/'],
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
.home-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
.home-fact { background: white; border: 1px solid #c9c2b4; border-left: 4px solid var(--accent); border-radius: 8px; padding: 14px 18px; }
.home-fact strong { display: block; font-size: 1.8rem; line-height: 1.1; color: var(--header); }
.home-fact p { margin: 6px 0 0; line-height: 1.5; color: #4a463f; }
.home-steps { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; counter-reset: step; }
.home-steps li { background: white; border: 1px solid #c9c2b4; border-radius: 8px; padding: 14px 16px; }
.home-steps li:last-child { border-color: var(--accent); background: #fbf1d9; }
.home-steps b { display: block; margin-bottom: 4px; }
.home-steps b::before { counter-increment: step; content: counter(step) ". "; color: #8a5a00; }
.home-steps span { color: #4a463f; line-height: 1.5; }
.home-sources { margin: 8px 0 0; padding-left: 18px; font-size: 0.88rem; line-height: 1.6; color: #5f5a52; }
.home-sources a { color: #8a5a00; }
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
            <h2 className="home-title">AI for Autonomous Haul Trucks</h2>
            <p className="home-lead">
              Haul trucks move almost everything a surface mine digs up, and hauling is one of the
              biggest costs in mining. Driverless trucks already run at many large mines. AI could
              make them easier to direct, better at understanding their surroundings, and cheaper
              to run. This site explains how, and lets you try a few of these ideas on a small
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
          <h3 className="home-heading">Why haul trucks matter</h3>
          <div className="home-facts">
            {FACTS.map(([num, text]) => (
              <div key={num} className="home-fact">
                <strong>{num}</strong>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <p className="home-note">
            These are reported ranges. Results depend on each mine's roads, fleet, and plan, so no
            single number applies everywhere.
          </p>
        </section>

        <section>
          <h3 className="home-heading">From drivers to AI</h3>
          <ol className="home-steps">
            {STEPS.map(([title, text]) => (
              <li key={title}>
                <b>{title}</b>
                <span>{text}</span>
              </li>
            ))}
          </ol>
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
          <h3 className="home-heading">What you can try on this site</h3>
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
        </section>

        <section>
          <h3 className="home-heading">Beyond this site</h3>
          <ol className="home-apps">
            {BEYOND.map(([title, text], i) => (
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
            Like any AI, these need careful testing and safety limits before they control heavy
            equipment. The simulated truck on this site is a teaching model, not a real control
            system.
          </p>
          <ul className="home-sources">
            {SOURCES.map(([label, url]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer">{label}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}