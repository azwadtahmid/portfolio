# Azwad Tahmid · portfolio

React + TypeScript + Vite + Tailwind, with every sequenced animation built as a Remotion composition and embedded with `@remotion/player`.

```bash
npm install
npm run dev        # site on http://localhost:5173
npm run studio     # Remotion Studio: preview/render every composition
npm run build      # type check + production build
npm run lint
npm run test:kb    # self-check for the local AI assistant
node scripts/verify.mjs   # Playwright: 3 widths, every section, folder, chat, links, console
```

## Where things live

- `src/data/profile.ts` – every word on the site, transcribed from the profile PDF.
- `src/ai/assistant.ts` – key-free assistant: BM25 + trigram fuzzy retrieval over a knowledge base built from `profile.ts`, sentence re-ranking, honest fallback.
- `src/remotion/compositions/` – Intro, Hero, TechStack, Timeline, Achievements, World, FooterCrowd, AskSplash and the AI system diagrams (RAG pipelines, model benchmark, redaction).
- `src/remotion/crowd/Person.tsx` – original line-art character generator for the footer crowd.
- `src/components/SitePlayer.tsx` – Player wrapper: scroll-scrubbed, autoplay-once or looping, auto-height, reduced-motion aware.
- `scripts/photo.py` – makes the B&W portrait and the ink cutout from the source photo (OpenCV GrabCut).
