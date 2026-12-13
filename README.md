# Haul Control (mining-truck)
Team members: Jordan Hill, Bea Goco, Diana Zarif

![Haul Control app](mining-truck/images/interface.png)

An interactive website that proposes some applications of AI in the mining industry. A 3D haul truck drives around a simulated mine, and you can control it with plain-English commands such as "bring granite from the rock pile to the crusher". The other tabs explain how a language model, computer vision, and a vision-language-action (VLA) model could each help run a mine, and a built-in tutorial walks first-time visitors through it.

Built with React, TypeScript, Vite, and React Three Fiber. The language model runs on your own computer through Ollama.

## What's on the site

| Tab | What it shows |
| --- | --- |
| **Home** | The page the site opens on. Explains the purpose of the site, what each tab does, and the AI applications it proposes, with buttons that jump to each tab. |
| **Mining Site Visualization** | The 3D mine. Drive the truck with the manual dropdown or by typing commands. Has three sub-tabs: **Site**, **Command log** (everything you and the truck did), and **Help**. |
| **LLM** | Traces how a typed command becomes an action plan, step by step: tokens, the facts sent to the model, the model's plan, the safety check, and the final truck actions. Has an **Example mode** that works without Ollama. |
| **Computer Vision** | Explains computer vision, lists a short guided set of commands to type, and shows the photo the truck takes each time it arrives at the rock pile, with a rock count. |
| **VLA** | A clickable diagram of a vision-language-action model, showing how vision and language come together to turn input into action and which parts our site actually has. Includes a guided tour. This tab runs no AI. |

### Features across the site

- **Play tutorial** (top right) opens a guided walkthrough with short quizzes. See [The tutorial](#the-tutorial).
- **Give feedback** (top right, next to Play tutorial) opens a feedback form in a new browser tab.
- **Rock panel:** when the truck parks at a location, a panel in the top left of the 3D scene titled "Rock Surfaces Scanned and Identified by Truck" shows a picture of every rock there, labeled by type (granite, basalt, limestone, or sandstone). It updates as the truck loads and unloads.
- **Use AI checkbox:** under the command box on the Site tab. It chooses how typed commands are understood. See [How typed commands are handled](#how-typed-commands-are-handled).

## What you need to install

1. **Git** or **GitHub Desktop**, to download the project
2. **Node.js** (the LTS version), from [nodejs.org](https://nodejs.org). This also installs `npm`.
3. **VS Code** (recommended), from [code.visualstudio.com](https://code.visualstudio.com)
4. **Ollama**, from [ollama.com](https://ollama.com). It runs the AI model on your computer.

> **Ollama is optional for a quick look.** Everything on the site works without it except sending commands to the AI. The tutorial, the manual controls, the built-in command parser, the Computer Vision tab, the VLA tab, and the LLM tab's **Example mode** all work without Ollama.

## Setup (first time only)

1. **Download the project.** In GitHub Desktop, choose File → Clone repository and pick this repo, or run:
   ```
   git clone <repository-url>
   ```
2. **Open the project folder** (the one containing `package.json`, named `mining-truck`) in VS Code.
3. **Open a terminal in VS Code** (Terminal → New Terminal) and install the project's dependencies:
   ```
   npm install
   ```
   This can take a minute or two. Warnings about security audits or install scripts can be ignored.
4. **Download the AI model** (about 5 GB, so it takes a few minutes):
   ```
   ollama pull llama3.1:8b
   ```
   Check that it worked with `ollama list`. The model needs roughly 8 GB of free memory.

## Running the project

You'll have up to three things running at once. Start them in this order.

1. **Ollama.** On Windows and Mac it usually starts by itself after install and runs in the background (look for the llama icon near the clock or in the menu bar). To check, open <http://localhost:11434> in your browser. It should say "Ollama is running." If it isn't running, open Ollama from the Start menu, or run `ollama serve` in a terminal and leave it open.
2. **The AI server.** In a VS Code terminal, from the `mining-truck` folder:
   ```
   node server-ollama.js
   ```
   Leave it running. It should print `Ollama API server running on http://localhost:3001`. This small server sits between the website and Ollama. **If you change `server-ollama.js`, stop it with `Ctrl + C` and start it again.**
3. **The website.** Open a **second** terminal (click the `+` in the terminal panel) and run:
   ```
   npm run dev
   ```
   Open the address it prints in your browser. Because the site is set up to be hosted under a project folder, the address includes that folder: <http://localhost:5173/ECE525_425_Project/>. If you open plain `http://localhost:5173` you'll see an error page.

To stop anything, click in its terminal and press `Ctrl + C`.

> No API key or account is needed. Everything runs on your own computer.
>
> **The AI only works in this development mode** (`npm run dev`). On a built or deployed copy of the site, the AI is switched off on purpose and the **Use AI** checkbox is greyed out. Simple commands still work there.

## How typed commands are handled

Under the command box on the Site tab there is a **Use AI (Ollama) for typed commands** checkbox. It starts unchecked.

| Checkbox | What happens to your command |
| --- | --- |
| **Unchecked** | Handled instantly by the built-in parser (and the tutorial's scripted commands), with no AI and no Ollama needed. If the parser can't understand the command, the site says so and your text stays in the box so you can tick the checkbox and send it again. |
| **Checked** | Every command is sent to the AI (Ollama). It can understand more kinds of wording and multi-step commands, but it is slower, and a small model can still make mistakes. Check the "AI plan" line in the **Command log** tab to see exactly what it understood. |

The built-in parser handles **one simple step**, for example:

- `go to the camp`
- `move 3 rocks from the rock pile to the crusher`
- `bring granite from the rock pile to the crusher`
- `move 2 rocks to the quarry`

Commands with several steps, places, or rock types (for example "go to the camp, then the crusher, then back to camp", or "bring granite and basalt to the crusher") are left for the AI. The truck holds up to 6 rocks, and the places on the map are the Rock pile, Crusher, Camp, and Quarry. Refresh the page to put all rocks back on the rock pile.

### What happens when you press Send with the AI

1. The website sends your text, the list of places, the rock types, and what rocks are where to `/api/command`.
2. Vite forwards that request to `server-ollama.js` on port 3001.
3. The server asks the Ollama model (`llama3.1:8b`) to reply with a list of commands in a fixed format.
4. The website checks every command against the real map, drops anything invalid, and plans round trips for any "move rocks" step.
5. The truck carries out the plan.

The **LLM** tab shows each of these steps for any command you type.

## The tutorial

Click **Play tutorial** (top right). It switches to the Mining Site Visualization tab and walks through:

1. Why AI in mining
2. LLMs, then a short quiz
3. Computer vision, then a short quiz
4. VLAs, then a short quiz
5. **Driving without AI:** try the manual dropdown while the tutorial box steps aside so you can watch the truck
6. **Why you'd want an LLM**, then plain-English sample commands (pre-programmed, so they don't call the AI and don't need Ollama)
7. **What computer vision looks for:** a picture, description, and "look for" clues for each of the four rock types
8. **The truck can tell them apart:** sample commands that pick up only certain kinds of rock, with the rock panel showing what the truck scanned
9. A closing slide pointing to the other tabs

Back is always available, and a quiz won't let you continue until you pick the right answer. The tutorial never needs Ollama.

## Troubleshooting

**`npm` is not recognized.** Node.js isn't installed or the terminal doesn't know about it yet. Install Node.js (LTS), then fully close and reopen VS Code.

**PowerShell says "running scripts is disabled."** Run this once in the VS Code terminal, then open a new terminal:
```
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Alternatively, switch the terminal to Command Prompt from the dropdown next to the `+` button.

**`vite` is not recognized.** Dependencies aren't installed. Run `npm install` in the `mining-truck` folder.

**Could not read `package.json` (ENOENT).** The terminal is in the wrong folder. Move into the folder that contains `package.json` (for example `cd mining-truck`).

**The browser shows an error page or nothing at `localhost:5173`.** Open the full address that `npm run dev` printed, including `/ECE525_425_Project/`.

**The page is blank, or an import error shows after editing files.** Hard refresh the browser with `Ctrl + Shift + R`. If it persists, stop `npm run dev` with `Ctrl + C` and start it again.

**"I couldn't reach the AI" on the website, or `ECONNREFUSED` in the AI server's terminal.** Ollama isn't running. Open <http://localhost:11434>. If it doesn't say "Ollama is running," start Ollama (Start menu, or `ollama serve` in a terminal). You don't need to restart the other two terminals.

**The Use AI checkbox is greyed out.** The AI is only available when the site is started with `npm run dev`. Check that your browser address starts with `localhost`.

**`Error: Ollama returned 500` with a CUDA error.** Ollama is crashing on an NVIDIA graphics driver that's too old for its GPU code. The best fix is to install the latest driver from [nvidia.com/drivers](https://www.nvidia.com/drivers) and restart. As a workaround, stop Ollama completely, then start it with CUDA turned off in PowerShell:
```
$env:CUDA_VISIBLE_DEVICES="-1"
ollama serve
```
That setting only lasts for that terminal window. To make it permanent for your Windows account, run this once, then quit Ollama and open it again:
```
[Environment]::SetEnvironmentVariable("CUDA_VISIBLE_DEVICES", "-1", "User")
```
(To undo it, run the same command with `$null` instead of `"-1"`.) If it still fails, also set `$env:OLLAMA_VULKAN="0"` before `ollama serve` to force plain CPU mode. Test the model on its own with `ollama run llama3.1:8b`.

To stop an Ollama that has no tray icon (for example one started with `ollama serve`), run `Get-Process *ollama* | Stop-Process -Force`.

**AI replies are very slow, or the server prints `UND_ERR_HEADERS_TIMEOUT`.** The model took too long to answer. Run `ollama ps` while it's loaded and check the PROCESSOR column. "100% CPU" means it's running without the GPU, which is much slower. The server gives up after 2 minutes and caps the answer length. Hard commands (such as ones that need sorting) are the slowest. You can switch to a smaller, faster model: run `ollama pull llama3.2:3b` and change the `MODEL` line at the top of `server-ollama.js`, then restart the server.

**The AI ignores a rock type.** Make sure the AI server was restarted after `server-ollama.js` was last changed.

**Thousands of changed files in GitHub Desktop.** `node_modules` is being tracked. Make sure a `.gitignore` contains `node_modules`, `dist`, and `.env`.

**Slow installs or odd errors in a OneDrive folder.** OneDrive tries to sync every file in `node_modules`. Cloning the project to a folder outside OneDrive (for example `C:\Projects`) avoids this.

## Customizing

| To change... | Edit... |
| --- | --- |
| The AI model | the `MODEL` line at the top of `server-ollama.js` (and `ollama pull` that model) |
| The tutorial slides, quizzes, and sample commands | the `STEPS`, `SAMPLES`, and `VISION_SAMPLES` lists in `src/components/Tutorial.tsx` |
| The feedback form link | `FEEDBACK_URL` at the top of `src/components/Tutorial.tsx` |
| The text on the Home page | `src/sections/Home.tsx` |
| The preview picture on the Home page | replace `public/site-preview.png` |
| The places on the map | `src/landmarks.ts` |
| The guided Computer Vision commands | `src/scenarios.ts` |
| The rock pictures | the folders in `public/rocks/` (see below) |

**About the rock pictures:** `public/rocks/` holds 12 images for each rock type (named `00.jpg` through `11.jpg`). They were generated by `rock_images.py`. To use real photos instead, put your photos in the same folders with the same file names. Square crops around 256 x 256 pixels work best. Don't run `rock_images.py` again afterward, since it overwrites those files.

## Other commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site in development mode (the only mode where the AI works) |
| `npm run build` | Checks the TypeScript and builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Checks the code with Oxlint |

The site's address is set up for hosting on GitHub Pages under a repository named `ECE525_425_Project` (the `base` setting in `vite.config.ts`). If the repository is ever renamed, change that setting to match.

## Project layout

```
mining-truck/
├── server-ollama.js        Small Express server (port 3001) that asks Ollama to turn a command into truck actions
├── vite.config.ts          Vite settings: the hosting folder, and forwarding /api requests to the server above
├── rock_images.py          Script that generated the rock pictures in public/rocks
├── package.json            Dependencies and scripts
├── public/
│   ├── rocks/              Rock pictures (granite, basalt, limestone, sandstone)
│   └── site-preview.png    Picture shown on the Home page
└── src/
    ├── App.tsx             Page layout and the five tabs
    ├── Scene.tsx           The 3D site (ground, landmarks, rocks, truck)
    ├── Truck.tsx           The truck model and its driving/loading animation
    ├── TruckCamera.tsx     Takes the photo from the truck's point of view
    ├── RockMesh.tsx        How a rock looks in the 3D scene
    ├── interpret.ts        Sends commands to the server and checks the reply
    ├── localParser.ts      The instant built-in parser for simple commands
    ├── scenarios.ts        Scripted commands for the guided Computer Vision demo
    ├── landmarks.ts        The named places on the map
    ├── rocks.ts, trips.ts  Rock types and positions, and round-trip planning
    ├── vision.ts           Rock detection model loader (not connected yet)
    ├── visionStore.ts      Holds the latest photo the truck took
    ├── components/
    │   ├── Tutorial.tsx    The "Play tutorial" walkthrough, quizzes, and feedback button
    │   └── SiteRocks.tsx   The rock panel over the 3D scene
    └── sections/
        ├── Home.tsx
        ├── MiningSiteVisualization.tsx
        ├── LLM.tsx
        ├── ComputerVision.tsx
        └── VLA.tsx
```

A trained rock-detection model is not connected yet (`vision.ts` is commented out), so the rock labels and counts do not come from a trained model.
