# Trương Nhất Nguyên — AI / LLM Engineer

[Live portfolio](https://nnguyen-dev2805.github.io/) · [Deployment history](https://github.com/Nnguyen-dev2805/Nnguyen-dev2805.github.io/actions)

An interactive portfolio built with React, Vite, Three.js and Rapier. Explore document AI, computer vision, PDF translation and A* search through scroll-driven demos. The first three use sample data. The puzzle runs locally.

## Development

Use Node.js 24 and run these commands from the repository root.

```sh
cd site
npm ci
npm run dev -- --host 127.0.0.1
```

## Build and test

```sh
cd site
npm run build
npm run test:sites
npm run preview -- --host 127.0.0.1
```

## Publishing

Push to `main` to run [the Pages workflow](.github/workflows/pages.yml). It builds and tests the site, then publishes only `site/dist/client`. GitHub Pages serves the portfolio at the root of the domain. Case studies use hash links such as [InvoiceReferee](https://nnguyen-dev2805.github.io/#case/InvoiceReferee).
