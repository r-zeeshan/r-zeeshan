# v5, "the house"

Read `STORY.md` first: the design exists to tell it. This file is the source of truth for the UI on this branch. The other version, the pin wall (v4), lives on the branch `redesign/v4`.

## The idea
A miniature house, cut open. Eight rooms are the eight real projects, the attic is Zeeshan's, and one room is empty: the visitor's. Night is the problem, day is the problem solved, lamplight is the way from one to the other. The house is the one bold thing; everything around it is flat and quiet.

## Tokens (`src/index.css`)
| Token | Value | Use |
|---|---|---|
| `--night` | `#343b5e` | The sky before. Same value in `src/house/sky.ts`. |
| `--night-2` | `#262c49` | Footer, limits, screenshots, floating header |
| `--day` | `#d3e3eb` | The sky after. Same value in `src/house/sky.ts`. |
| `--white` | `#f8fafb` | Reading surfaces |
| `--ink`, `--ink-2` | `#1d2136`, `#434860` | Text |
| `--cut` | `#dd5a40` | The cut edge of walls and floors: thick lines and frames, never text |
| `--brick` | `#a93820` | The same red for text |
| `--lamp` | `#f6c750` | Only for things that act, always with ink text |

Headings: Young Serif, one weight, `.t1` to `.t4`. Everything else: Schibsted Grotesk. Sentence case.
Corners: buttons and fields 9px; the house, its frames and its panels are square.

## How the house works
- `src/house/kit.ts`: patches (quads, boxes, lathes), in groups that are there `always`, `before` or `after`; packs them into one light map per room.
- `src/house/world.ts`: every room, the people, where Zeeshan stands (`SPOT`), light map sizes (`MAP`).
- `src/house/figure.ts`: the people. Stop-motion figures with round heads and dot eyes, and with fingers, creased clothes, combed hair and shoes. `people.ts` holds the types and the tubes and sheets they are made of.
- `src/house/surface.ts`: what things are made of (`mat`: wood, knit, cloth, metal and so on). The shader draws the grain and the shine, so there are no texture files.
- `src/house/screens.ts`: pictures on screens and walls. Real product screens use the files in `public/screens` (demo data only); the rest are drawn.
- `src/house/House.ts`: the three.js renderer. The light is baked, so it only mixes three grey layers per room (lamp, daylight, screens). Only the room the camera is at is drawn in full detail; the others, and the whole house from afar, use every second point of the same shapes. That is what keeps it light enough for phones.
- `src/house/HouseView.tsx`: the React wrapper. Shows a still first, loads three.js when it comes near the screen, keeps the still if there is no WebGL. Always `aria-hidden`: what it shows must also be in the text beside it.

After changing anything in `kit.ts` or `world.ts`:
1. `npm run bake:house -- <room>` (all rooms without a name; `--draft` for a quick look). A geometry change moves the room's light map, so the old one no longer fits.
2. `npm run render:house` (stills, share images, icons; or one of `stills`, `og`, `icons`).

## Pages
- **Home**: `Tour`, `Limits`, `HowItGoes`, `Reviews`, `Questions`, `YourRoom`. Copy in `src/lib/story.ts`.
- **What each room shows** (checked against the project notes and the client code, Dec 25 2026):
  - Dr. AIgent: before there is no AI. The doctor writes the whole visit note and types it into the clinic's records program while the patient waits. After, a microphone listens, the note is written, the doctor checks it and one yellow button puts it in that program: "Same patient" first, then "Note added". The program is drawn, never a real or named one.
  - Jema AIgent: the same change in a clinic of Korean medicine, plus what the patient takes home: the herbs and their own report on a phone.
  - Slack agents: one robot plans product work, the other writes code. Before, a request waits for a sleeping approver; after, a sealed space each and "Approved". Two clocks, four hours apart.
  - DietTalk: paper diaries before; after, a photo of the same plate, a lab report, and the doctor looking at the record. A scale, because it was a weight program.
  - CuePilates: the class does the exercise on the screen (flat back bridge). Only equipment the app knows: reformers, a box, a jump board.
  - Production rescue: a conference schedule that is gone and a bug list; after, the schedule is back, the list is ticked, and the database refuses to be deleted.
  - TrueCert: before, staff sit with the client; after, the client fills it in and AI says what is missing. No certificate on the wall: we do not claim one was awarded.
  - Invoice AI: a recycling company, invoices that all look different (one by hand), someone typing them in; after, a repeat is marked "Already saved".
  - Attic: the second screen lists what was built, never what is "running".
  - Zeeshan never stands in front of the thing that was built.
- **Tour**: one sticky canvas behind three screens (the house, the rooms, the attic). The rooms are one `<details>` list. From 981px the open story is pinned under the room. Below that nothing is picked at first: the list is eight rows with a small picture of each room, and a tap opens that room on a full screen of its own (`.stage[data-sheet]`: the live room edge to edge, Before and After, the story, the booking button). The address becomes `/#room`, so the phone's back button closes it. Why (Zeeshan, Dec 24 2026): a room pinned to the top half with the story below it left visitors not knowing what to do.
- The camera frames the hidden `.view` boxes, so the layout is CSS. The words get a wall of their own (`.panel`). On phones the house opens the page and scrolls away with it.
- **Work**: the rooms under one roof, strongest project first, the empty room last. Point at one and the other lights go out. On phones each project is a row with the client's sentence.
- **Case study**: the room with a light switch, then the problem beside what was built, the flow, the screens, and the hard parts as a list opened one at a time (`.asks`; phones start with four and a "Show all" button).
- **`Ask`** closes the inner pages: one heading, one line, book or email. **`YourRoom`** closes Home and Work. Nothing typed there is sent or stored; it goes on the wall and into the email draft.

- **Phones**: reviews, screenshots, the four limits, the four steps and the About stories sit in a `.swipe` row with the next one showing at the edge. Nothing is cut, the page stays short. Technical make-up is `madeOf` in `work.ts`, the last line of the hard parts.

## Rules
- Contrast at least 4.5:1, targets at least 44px, visible focus.
- Reduced motion: every change is instant and nothing loops.
- Header: `night` on `/` and `/about`, ink on every other page. A new page that opens dark must be added in `Navigation.tsx`.
- People are stop-motion figures, never realistic. Only Zeeshan's resembles a real person (beard, hair swept back). Do not make a figure resemble a real client.
- A figure's hair or body is part of the baked light: change it and its room goes black in patches until it is baked again.
