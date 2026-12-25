# r-zeeshan.dev

Personal portfolio for Zeeshan Hameed, an AI engineer. Positioning (Dec 17 2026): clinical AI and AI agents, shipped on web, desktop, mobile and cloud. Vite + React 18 + Tailwind 3, statically generated with `vite-react-ssg` (one real HTML file per route). `npm run build` also writes the sitemap.

## Design authority

**`docs/design/v5/STORY.md` (what the site says) and `docs/design/v5/DESIGN.md` (how it looks, "the house") are the source of truth for the UI on this branch.** `docs/design/blueprint/` is history. The pin wall version (v4) lives on the branch `redesign/v4`.

- One signature element: a cutaway miniature house in 3D (three.js, baked light, `src/house/`). Everything around it is flat and quiet.
- The client is the main character. Home page copy is for someone who does not write code; technical detail belongs in the case studies.
- Night is the problem, day is the problem solved. Lamp yellow is only for things that act, red is the cut edge of the house. Young Serif for headings, Schibsted Grotesk for text, self-hosted. No emojis, no em or en dashes in copy.
- Logo mark: a house with the Z (`src/components/ui/Mark.tsx`, `public/favicon.svg`).

### Where things live

- Tokens and all component styles: `src/index.css`, exposed as Tailwind colours in `tailwind.config.ts`. Use `hov:` instead of `hover:` so every hover is gated behind `(hover: hover) and (pointer: fine)`.
- `src/house/`: `world.ts` (the rooms), `figure.ts` (the people), `people.ts` (their types, tubes and sheets), `surface.ts` (materials, drawn in the shader), `kit.ts` (geometry), `House.ts` (renderer), `screens.ts` (pictures on screens), `HouseView.tsx` (React wrapper), `sky.ts` (the two sky colours, also in `index.css`).
- Home page story: `src/lib/story.ts` (`ROOMS`, `LIMITS`, `STEPS`, `QUESTIONS`). Keep every line true to `src/lib/work.ts` and the reviews.
- Sections in `src/components/sections/`: `Tour` (hero, the pick-a-room screen, attic, over one sticky canvas; below 981px the house scrolls away, nothing is picked at first, and a room opens on its own full screen at `/#room`, so the back button closes it), `Limits` (what the software refuses to do), `HowItGoes`, `Reviews`, `Questions`, `YourRoom` (the empty room, on Home and Work: the visitor's words on the wall, then a call or an email), `Ask` (the short contact block that ends every other page).
- Case study diagrams are data: the `diagram` field of each entry in `src/lib/work.ts`, drawn by `src/components/ui/FlowDiagram.tsx`. Nodes must be backed by that case study's text. At most one node is `ai`.
- Header (`src/components/sections/Navigation.tsx`): Work, Blog, About, Resume (`RESUME_HREF`, new tab), then "Book a call". Below 768px the four links sit behind a Menu button and "Book a call" stays visible.
- Blog (`src/lib/blog.ts`, page `src/pages/BlogPost.tsx`): every post has `facts` and an automatic "On this page" list. The first slug in `related` picks the room shown on the blog list and beside the title (`src/components/ui/NoteRoom.tsx`). `diagram` puts a full-width flow under the title when the whole post is about one flow; `{ diagram }` and `{ table }` blocks go inside the body. The client is named in `facts` only where the post already names it.
- Motion is CSS, plus the house itself. The pre-rendered HTML must be readable without JS. There is no JS animation library; reduced motion is handled in CSS and in the engine.
- Page scroll is handled by `<ScrollRestoration />`: no `scroll-behavior: smooth` on `html`, and in-page links are `<Link to="#id">`.

### Rules that are easy to break

- Keep pages short (Zeeshan, Dec 24 2026). Never make a visitor scroll through every room: a new home section replaces one, and detail goes behind a click or into a case study.
- Text contrast at least 4.5:1. Do not lighten `--ink-2`, `--brick` or `--on-night-2`; never use `--cut` for text.
- Touch targets at least 44px; visible `:focus-visible` outline (3px `--ink`, lamp yellow at night).
- The house is decorative: `aria-hidden`. What it shows must also be in the text beside it.
- No price, discount, "founding" or spots wording anywhere on the site. The free-demo link to auxonai.com/launch was removed on Nov 30 2026 (Zeeshan). Every booking link is `BOOKING_LINK` (the discovery call); the contact block button reads `BOOKING_CALL_LABEL` ("Book a 30-minute call"), and the live Pakistan time appears only in that block.
- No invented numbers, user counts or client metrics. The Upwork line in the hero comes from the live Upwork profile, last read Dec 24 2026 (`UPWORK_PROOF` in `src/lib/site.ts`). No ad-style cover images with baked-in text.
- The blog (`/blog`) is called "Blog" in the header, the footer and its page heading; it was "Notes" until Dec 24 2026. Its link is hidden from the header and footer until `src/lib/blog.ts` has a post.
- Case study screenshots (`screenshots` in `src/lib/work.ts`, files in `public/screens/`) are real captures of the product with fictional or demo data only. Never show real patient, doctor or client data; check each image before adding it.
- Each room in `src/lib/story.ts` must restate what its case study says (order: Dr. AIgent, Jema AIgent, Slack agents, DietTalk, CuePilates, Production rescue, TrueCert, Invoice AI). The empty room must never imply limited places. DietTalk stays in the past tense with its exact wording and "2025 to 2026".
- EMR integration is shipped, never "in progress". Dr. AIgent writes into the clinic's EMR, which is not named (Zeeshan, Dec 17 2026); Jema AIgent writes into four Korean medicine EMRs (한의사랑, OK차트, 닥터스EMR, 한의맥) through the Windows desktop agent (Electron + C#/.NET, Windows UI Automation). Never mention the field-setup tool.
- Medisoom may be named as the client behind Jema AIgent and Dr. AIgent (Zeeshan, Nov 29 2026). That engagement ran June 2025 to November 2026 (Dr. AIgent); Jema AIgent started November 2025: use those timelines, never "to present", and do not claim he still owns or runs the products. Never imply broad adoption.
- No "hire me", "open to roles", "available for contract or full-time", relocation or visa wording anywhere on the site. The resume link is the only hiring signal.
- Testimonials are real Upwork reviews. Never reword and never shorten; always show the full `text`. The wording is copied character for character from Upwork (read Dec 24 2026), so its dashes stay; if a client has not confirmed permission to be named, keep that quote role-only. About shows Danny L (Medisoom); the home page shows Danny L, Aaron Phillips and Tess Bartoli; each case study shows the review named by its `testimonial` field.

## Git

No Claude or Anthropic attribution in commits or PRs: no `Co-Authored-By: Claude`, no "Generated with Claude Code", no session links. This applies to cloud sessions too (`.claude/settings.json` sets it).

## Commands

- `npm run dev` / `npm run build` (SSG + sitemap) / `npm run lint`
- `npm run bake:house [-- --draft] [-- room]`: bakes the light of the house into `public/house`. Needed after any change to `world.ts`, `figure.ts`, `people.ts` or `kit.ts`: until then the changed room shows black patches. All rooms take about half an hour, a draft about three minutes. Needs Node 23.6+.
- `npm run render:house`: draws the stills (`public/house`), share images (`public/og-image.png`, `public/og`) and icons with the site's own renderer. Takes `stills`, `og` or `icons` to do one part. Needs Google Chrome.
- `npm run render:assets -- <folder>`: pictures to build graphics from (LinkedIn posts, covers): every room before and after, and the people and things cut out on a transparent background. The list is `CUTOUTS` in `scripts/render-assets.mjs`; the parts are the `group` names in `world.ts`.
