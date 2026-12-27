# OlmosOS Enterprise 8

David Olmos's bilingual, Linux-inspired engineering portfolio. The current application is a Next.js and TypeScript frontend with an interactive desktop, keyboard-accessible window controls, a simulated terminal, project and experience views, and downloadable CVs.

- **Live site:** [devdavidolmos.com](https://www.devdavidolmos.com/)
- **Public backend example:** [Order Management API](https://github.com/DavidOlmos10/order-management-api)

The contact flow creates a draft on the visitor's device and opens their chosen messaging app. This repository does not currently host a Spring Boot API, database, or server-side analytics.

## Run locally

Use the Node version in `apps/frontend/.nvmrc` and npm `11.19.1`.

```sh
cd apps/frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Before merging, run `npm run lint`, `npm run build`,  `node scripts/smoke.mjs`, and `npm audit --omit=dev`. For a deployment, verify the CV in both languages, project and contact controls, the social preview, and the response security headers on the preview URL.
