# v4, the pin wall

The design authority for r-zeeshan.dev on the `redesign/v4` branch. It replaces Blueprint and v3 (`docs/design/blueprint/`), which stay as history.

## The idea

A pin-art board: press on one side and it appears on the other. That is the work this site sells, getting AI into software that has no way in. The wall is the one loud thing on the site. Everything around it stays flat and quiet, so do not add a second effect that competes with it.

The wall shows Zeeshan's portrait, the Dr. AIgent story, one relief per project, the 404 page, and whatever a visitor types in the contact block.

## Colour

Tokens are CSS variables in `src/index.css`, exposed in `tailwind.config.ts`.

| Token | Value | Use |
|---|---|---|
| `--teal` | `#00706c` | The wall. Must stay equal to the ground colour in `src/pins/engine.ts` |
| `--deep` | `#02302f` | Break it, the footer, the About band |
| `--chart` | `#f9d2cb` | ECG paper: buttons on teal, reviews, facts |
| `--blush` | `#fdf1ee` | Reading ground |
| `--ink`, `--ink-2` | `#02302f`, `#2e5250` | Text on chart and blush |
| `--trace` | `#ab2612` | The AI step or a failure. Never decoration |
| `--on-teal`, `--on-teal-2` | `#ffeae5`, `#cfe6e2` | Text on teal and deep |

Each featured project sits on a ground taken from its own interface (`ground` in `src/lib/home.ts`).

## Type

- Special Gothic Expanded One for headings: `.d1` to `.d4`. One weight only, so never add bold or italic.
- Special Gothic Variable for everything else.
- Both are self-hosted through fontsource. No request goes to Google Fonts.
- No label above a heading, no all caps, no single word picked out in another colour.

## Shape and motion

- Buttons are pins: they have a side and sink when pressed. Pictures and windows are square.
- No cards, soft shadows, chips or gradients as decoration.
- Pictures arrive through a dot mask (`.press-in`, scroll-driven CSS). Browsers without it show the picture.
- Pages cross-fade with view transitions. `<ScrollRestoration />` opens new pages at the top, so never set `scroll-behavior: smooth` on `html`, and use `<Link to="#id">` for in-page links.

## The engine (`src/pins/`)

- `engine.ts`: raw WebGL2, no library. Each pin is a spring simulated on the CPU and drawn as one instance; the shader adds shading and shadows. Settled pins are skipped and the loop stops when nothing moves.
- `scenes.ts`: a scene paints a small 2D canvas, red for height and green for tone (0 teal, 1 white). `projectScenes` has one entry per case study slug.
- `PinWall.tsx`: fills its positioned parent. `target` is a DOM box, so the layout stays in CSS and the relief follows it.
- The canvas is decorative and `aria-hidden`. Whatever it shows must also be in the text beside it.
- Reduced motion shows the finished relief at once. Without WebGL2, or if the context is lost, `still` is shown.

## Adding a project

1. Add the case study to `src/lib/work.ts`.
2. Add a scene under the same slug in `scenes.ts`, and a time in `AT` in `scripts/render-pins.mjs`.
3. Run `npm run render:pins` for the still and the share image. Do not edit `src/pins` while it runs.

## Changing the portrait

`public/pins/portrait.webp` holds height in red and tone in green. Run a monocular depth model on `public/profile-photo.jpg`, then `node scripts/portrait-relief.mjs <depth.png>`, then `npm run render:pins`.

## Floor

Contrast 4.5:1, targets 44px, a visible focus outline, no sideways scroll from 390px up. Check `/work/...` pages with a server that resolves clean URLs: `vite preview` answers `/work` with the home page and logs false hydration errors. Use a trailing slash there.
