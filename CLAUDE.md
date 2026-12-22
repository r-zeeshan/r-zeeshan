# r-zeeshan.dev

Personal portfolio for Zeeshan Hameed, an AI engineer. Positioning (Dec 17 2026): clinical AI and AI agents, shipped on web, desktop, mobile and cloud. Vite + React 18 + Tailwind 3, statically generated with `vite-react-ssg` (one real HTML file per route). `npm run build` also writes the sitemap.

## Design authority

**The v3 design is the single source of truth for the UI. It supersedes Blueprint.** Read `docs/design/blueprint/v3/HANDOFF-r-zeeshan.md` first, then `docs/design/blueprint/v3/v3.css` (tokens and component styles) and the target screens in `docs/design/blueprint/v3/screens/` (`RZ-desktop.png` 1440 and `RZ-phone.png` 390). `docs/design/blueprint/DESIGN.md` points here and keeps the older Blueprint rules as history.

- Light, soft and rounded: `--bg #F6F7FA`, white cards with a soft shadow, recessed `--sunk` panels, `--ink #16294D`. The accent `#FF8A65` is for buttons and progress only; accent text uses `#B23A1E`.
- Work Sans for all UI text. Fraunces (600) only for the home masthead (`.t-hero`), the case study names (`.t-name`) and the page titles (`.t-title`). No emojis, no em or en dashes in copy.
- Logo mark: `docs/design/blueprint/assets/zeeshan-logo-z.svg`.
- Every page was redrawn on Nov 30 2026 from the approved Design canvas "r-zeeshan.dev redesign" (Compact home artboards plus the "Inner pages" page). The Blueprint pieces are gone: no Caveat notes, no square 2px ink boxes, no numbered section headers. Case study diagrams are drawn by `src/components/ui/FlowDiagram.tsx` (rounded boxes, the AI step tinted, left to right and top to bottom below 820px).

### Where things live

- Tokens: CSS variables in `src/index.css`, exposed as Tailwind colours in `tailwind.config.ts` (`bg-paper`, `bg-surface`, `bg-sunk`, `text-ink`, `text-ink-2`, `border-line`, `bg-accent`, `text-accent-text`, `bg-band`, `shadow-card`...). Use `hov:` instead of `hover:` so every hover is gated behind `(hover: hover) and (pointer: fine)`.
- Shared components: `src/components/blueprint/` (`Button`, `Card`, `Logo`, `Container`), `src/components/ui/` (`FlowDiagram` and `MiniDiagram`, `Icons`, `useLocalTime`), `src/components/Quote.tsx` (a review, always in full). Home sections are in `src/components/sections/` (`Hero`, `Stages`, `SelectedWork`, `HomeAbout`, `GetInTouch`). Home-only copy (hero lines, switcher titles, the four stages, stack chips) lives in `src/lib/home.ts`.
- Case study diagrams are data: the `diagram` field of each entry in `src/lib/work.ts`. Nodes must be backed by that case study's text. At most one node is `ai`.
- Notes (`src/lib/blog.ts`, page `src/pages/BlogPost.tsx`, layout approved Dec 22 2026): every post has a `facts` card and an automatic "On this page" list. `diagram` puts a full-width flow under the title when the whole post is about one flow; `{ diagram }` and `{ table }` blocks go inside the body. The client is named in `facts` only where the post already names it.
- The home hero (`.hero` in `src/index.css`) sizes the name, photo (`public/profile-cutout.webp`, cut out from the 877px headshot) and side blocks from the viewport so nothing overlaps between 1000 and 1440px; below 1000px it stacks and the Shipped card is hidden. Center the photo with `translate`, never `transform` (the entrance animation owns `transform`).
- Motion is CSS (`.enter`, `.enter-node`, `.press` in `src/index.css`) so the pre-rendered HTML is readable without JS. Only transform and opacity animate; easing is `cubic-bezier(0.23, 1, 0.32, 1)`; never `ease-in`, never `transition: all`. There is no JS animation library; reduced motion is handled in CSS.

### Rules that are easy to break

- Text contrast at least 4.5:1. Do not lighten `--muted` or `--ink-2`.
- Touch targets at least 44px; visible `:focus-visible` outline (2px `--ink`, light on the dark card).
- Diagrams are decorative: `aria-hidden`. The home hero is a headline plus the profile photo (a `<figure>` with a real `<figcaption>`).
- No price, discount, "founding" or spots wording anywhere on the site. The free-demo link to auxonai.com/launch was removed on Nov 30 2026 (Zeeshan). Every booking link is `BOOKING_LINK` (the discovery call); the contact block button reads `BOOKING_CALL_LABEL` ("Book a 30-minute call"), and the live Pakistan time appears only in that block.
- No invented numbers, user counts or client metrics. The Upwork line in the hero comes from the verified Upwork profile (`UPWORK_PROOF` in `src/lib/site.ts`). No ad-style cover images with baked-in text.
- The "Notes" (`/blog`) route stays, but it is hidden from the nav until `src/lib/blog.ts` has a post.
- Case study screenshots (`screenshots` in `src/lib/work.ts`, files in `public/screens/`) are real captures of the product with fictional or demo data only. Never show real patient, doctor or client data; check each image before adding it.
- Home work-switcher titles and hero lines live in `src/lib/home.ts` (`FEATURED`, order Dr. AIgent, Jema AIgent, Slack agents, DietTalk, since Dec 17 2026; "Also shipped" is four cards in two columns, CuePilates first; a featured project without a screenshot shows its `MiniDiagram`); each must restate what that case study says. DietTalk stays in the past tense with its exact wording and "2025 to 2026".
- EMR integration is shipped, never "in progress". Dr. AIgent writes into the clinic's EMR, which is not named (Zeeshan, Dec 17 2026); Jema AIgent writes into four Korean medicine EMRs (한의사랑, OK차트, 닥터스EMR, 한의맥) through the Windows desktop agent (Electron + C#/.NET, Windows UI Automation). Never mention the field-setup tool.
- Medisoom may be named as the client behind Jema AIgent and Dr. AIgent (Zeeshan, Nov 29 2026). That engagement ran June 2025 to November 2026 (Dr. AIgent); Jema AIgent started November 2025: use those timelines, never "to present", and do not claim he still owns or runs the products. Never imply broad adoption.
- No "hire me", "open to roles", "available for contract or full-time", relocation or visa wording anywhere on the site. The resume link is the only hiring signal.
- Testimonials are real Upwork reviews. Never reword and never shorten; always show the full `text`. The current wording comes from the verified proof doc; if a client has not confirmed permission to be named, keep that quote role-only. The home page and About show Danny L (Medisoom); each case study shows the review named by its `testimonial` field.

## Git

No Claude or Anthropic attribution in commits or PRs: no `Co-Authored-By: Claude`, no "Generated with Claude Code", no session links. This applies to cloud sessions too (`.claude/settings.json` sets it).

## Commands

- `npm run dev` / `npm run build` (SSG + sitemap) / `npm run lint`
- `node scripts/generate-icons.mjs`: favicons, app icons and `public/og-image.png` from the Z mark.
- `node scripts/generate-og.mjs`: `public/og/work-*.png`, drawn from the diagrams in `src/lib/work.ts` (these share images still use the older Blueprint drawing; redraw them to match FlowDiagram when they are next touched). Fonts are bundled in `scripts/fonts` and rendered to outlines, so nothing needs to be installed. Needs Node 23.6+ (it imports `work.ts`).
