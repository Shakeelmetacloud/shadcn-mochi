# Repository Guidelines

## Project Structure & Module Organization
- `app/` contains App Router routes; `(protected)/` powers the desktop shell while `signin/` and `signup/` handle credential flows.
- `components/` houses `ui/` primitives and layout/navigation shells - reach for feature-specific subfolders before adding new top-level directories.
- Shared state lives under `contexts/` and `hooks/` (`useAuth`, `useFriends`, etc.); keep integration code in `lib/` (`apiClient.ts`, `endpoints.ts`, `error-utils.ts`, `utils.ts`).
- Tailwind and PostCSS configuration sit in `tailwind.config.ts` and `postcss.config.js`; add new static assets under `public/`.

## Build, Test, and Development Commands
- `pnpm install` (or `npm install`) installs dependencies; keep the `pnpm-lock.yaml` committed.
- `pnpm dev` runs the local app at `http://localhost:3000` with hot reload.
- `pnpm build` compiles the production bundle; follow with `pnpm start` for smoke tests.
- `pnpm lint` applies the project's ESLint + Next rules; fix warnings before opening a PR.

## Coding Style & Naming Conventions
- Use TypeScript everywhere, defaulting to 2-space indentation and explicit return types on exported functions.
- Name React components with PascalCase (e.g., `FriendDrawer.tsx`), hooks with `useCamelCase`, and files with hyphenated feature descriptors when needed.
- Compose styling with Tailwind utilities and the `cn` helper in `lib/utils.ts`; avoid inline styles and keep variant logic close to Shadcn primitives.

## Testing Guidelines
- An automated suite is not yet in place - run `pnpm lint` and walk critical flows in `pnpm dev` before submitting.
- Place future unit or integration specs in a nearby `__tests__/` folder (e.g., `components/ui/__tests__/dialog.test.tsx`).
- Prioritize regression coverage for auth guards, chat message lifecycles, and Axios error handling via React Testing Library or Playwright.

## Commit & Pull Request Guidelines
- Prefer Conventional Commits (`feat:`, `fix:`, `chore:`) for clarity; keep subject lines under 72 characters.
- Group related changes together and leave contextual notes in the body when adjusting API contracts or shared UI tokens.
- PRs should describe user impact, link tracking issues, include screenshots or recordings for UI changes, and confirm `pnpm build`/`pnpm lint` status.

## Environment & Configuration
- The frontend expects the Mochi API at `http://72.60.234.139/api`; override it via `.env.local` (`NEXT_PUBLIC_API_BASE_URL`) for staging or dev servers.
- Lean on the shipped auth context for token persistence; discuss any new storage strategies with the backend team first.
- Mirror new environment variables in `.env.example` and note runway steps in this guide whenever configuration evolves.
