<div align="center">

# Zeeshan Hameed

### AI Engineer

I build clinical AI and AI agents, and run them in production on web, desktop, mobile and cloud.

[![Website](https://img.shields.io/badge/Website-r--zeeshan.dev-1B2A4A?style=flat-square)](https://r-zeeshan.dev)
[![Upwork](https://img.shields.io/badge/Upwork-Top%20Rated%20Plus-6FDA44?style=flat-square&logo=upwork&logoColor=white)](https://www.upwork.com/freelancers/~01e1f21ebe6cbf41ea)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-r--zeeshan-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://linkedin.com/in/r-zeeshan)

</div>

---

## What I do

Most of my work is taking AI that works in a demo and getting it to run inside real software, the kind
doctors or a whole team use every day.

- **Clinical AI.** Notes, reports, patient apps and EMR integration.
- **AI agents** that work inside the tools a team already uses.
- **Web, desktop and mobile apps** with AI built in, taken to production on AWS, Google Cloud or Azure.

## Selected work

| Product | What it is |
|---|---|
| **Dr. AIgent** | Clinical AI for doctors in Korea. It records the consultation and writes a structured SOAP note, with a backup model behind every AI step. |
| **Jema AIgent** | Clinical AI platform for Korean medicine doctors: AI reports from visit recordings and patient records. |
| **EMR desktop agent** | Clinic EMRs had no API, so I built a Windows agent (Electron and C#/.NET, Windows UI Automation) that writes the note into the chart. It checks the right patient is open first and adds to the chart instead of overwriting it. |
| **Slack agents** | Two AI agents a product team used from Slack: a product-owner agent and a developer agent. Each task ran in a locked container with no production credentials, and a person approved every code change before it went live. |
| **DietTalk** | Built the DietTalk app and doctor web portal for a doctor-supervised diet and weight program. Published on the App Store and Google Play. |

I was lead engineer on Dr. AIgent, Jema AIgent, the EMR agent and DietTalk for Medisoom, 2025 to 2026.

Also shipped: [CuePilates](https://www.cuepilates.fit), an AI SaaS from idea to paying subscribers in under a month;
a production rescue of two apps for one client; TrueCert, a certification platform for a recycling company;
and Invoice AI, which reads invoice PDFs into structured data.

Most of this work lives in private client repositories. Case studies: [r-zeeshan.dev/work](https://r-zeeshan.dev/work).

Writing: [Writing AI notes into an EMR with no API](https://r-zeeshan.dev/blog/writing-ai-notes-into-an-emr-with-no-api)

## How I build

```text
AI            OpenAI, Claude, Gemini, LangChain, multi-model fallback, RAG, document AI, AI agents
Backend       Python, FastAPI, PostgreSQL, Supabase, Firebase
Web           React, Next.js, TypeScript
Desktop       Electron, C#/.NET, Windows UI Automation
Mobile        Flutter
Payments      Stripe
Cloud         AWS (ECS, Amplify), GitHub Actions, Docker, Google Cloud, Azure, RunPod, Vercel
```

## Credentials

- Top Rated Plus on Upwork, 100% Job Success
- B.S. in Artificial Intelligence
- Founder of [Auxon AI](https://auxonai.com)

## This site

Vite, React 18, `vite-react-ssg` (every route is prerendered), Tailwind, deployed on Vercel.

```bash
npm install
npm run dev      # dev server
npm run lint
npm run build    # prerender + sitemap into dist/
```

The house is drawn with three.js from code in `src/house`, with its light baked by `npm run bake:house`. `npm run render:house` draws the stills, share images and icons.
Design notes: `docs/design/v5`.

Contact: zeeshan@auxonai.com
