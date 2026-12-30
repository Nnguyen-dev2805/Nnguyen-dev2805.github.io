# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Portfolio direction
Present Trương Nhất Nguyên as an AI/LLM Engineer. Ground project descriptions in public source code and check credentials against original evidence. Use the supplied personal photography and an original draggable 3D pass inspired by https://lanyard-portfolio.framer.website/. Keep project information readable without motion or WebGL. Do not publish private repo details.

Prefer the light, oversized editorial hero, avocado-green woven lanyard, and real portrait. Do not use the dark halftone Motion Studies hero. Follow the attached improvement brief for the main site. Keep dark interactive engineering cases, interactive demos inside Selected Work, evidence-based content, and YouTube alongside GitHub and LinkedIn.

Keep opening concept 03, Kinetic Typography. Start on a centered NN. with the orange period. Separate the initials into Nhất and Nguyên while the pass drops in. Respect reduced motion, skip direct links into the portfolio and allow scrolling to finish the sequence immediately.

Use the selected ichibo mascot (lowercase with a tangerine period in the wordmark) on the reverse of the pass and its matching orbital logo in navigation. Prefer restrained, purposeful motion and personal details.

Use palette D (Avocado × Tangerine). Keep the green CTA and pulse, tangerine punctuation, monochrome logo and subtle foil seal. Keep the portrait free of stickers and reveal the animated green ichibo with its orange pit on the reverse.

Keep the homepage sequence Hero, Selected Work, About, Recognition, Contact. Put methods, tools and demos inside individual projects. Omit separate Playground and Methods & Tools sections.

For Selected Work, combine the sticky editorial project index (01) and scroll-driven engineering demos (04). Avoid a repetitive desktop grid. Keep direct access to each case and a native touch and reduced-motion path.
