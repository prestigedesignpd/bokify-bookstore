# Book Platform Agent Guide

## Project direction

Build this product as a React, Vite, TypeScript, Tailwind CSS, and Supabase
application. Follow the feature-oriented architecture in the project
specification. Keep the public catalog, customer account area, and admin
experience separate. Public storefront catalog browsing, shopping cart UI, and
community newsletter signup are active; checkout payment processing,
subscriptions, digital reading, self-publishing, and fulfilment remain out of
scope until confirmed.

## Architecture

- Keep application startup, providers, route definitions, and app configuration
  in `src/app/`.
- Keep generic reusable UI in `src/components/`; domain-specific UI belongs
  inside its feature.
- Keep each route page focused on composition. Put business behavior in the
  corresponding `src/features/<feature>/` module.
- Keep Supabase access in feature API/service modules. Browser UI should call
  feature hooks and services rather than issuing database requests directly.
- Use TanStack Query for server state. Keep local UI state local; use Zustand
  only for genuinely shared client state.
- Keep shared layouts separate for public, auth, customer, admin, and reader
  areas. Add a layout only when that area is implemented.
- Add files and folders only when they have a clear responsibility. Do not
  create empty files or speculative implementations to fill out a template.

## Data and security

- Supabase RLS, database constraints, trusted Edge Functions, and verified
  webhooks are the authority for permissions and business rules. A hidden
  navigation item or route guard is not authorization.
- Never put a Supabase service-role key or other secret in browser code or a
  `VITE_` environment variable. The browser may use the anon/publishable key
  only with appropriate RLS policies.
- Keep private book files in private storage. Do not expose permanent public
  URLs; issue short-lived signed URLs only after trusted entitlement checks.
- Add and test migrations and RLS policies for schema changes. Generate
  TypeScript database types from the actual schema instead of maintaining a
  duplicate hand-written database model.
- Validate important user input at boundaries. Surface configuration, network,
  and mutation errors explicitly; do not silently substitute success or empty
  data for failures.

## Implementation conventions

- Prefer named exports and follow existing naming conventions: PascalCase
  components, `use`-prefixed hooks, feature-scoped `*.api.ts` modules, Zod
  schemas for important inputs, and snake_case database names.
- Keep route paths centralized in the app router.
- Reuse existing shared UI and helpers before adding new abstractions.
- Do not add a control that has no working behavior. Implement loading, empty,
  error, success, and permission states where a feature needs them.
- Update directly related documentation when behavior or setup changes.
- Keep changes focused; do not rewrite unrelated files or add optional product
  areas without confirmation.

## Validation

- Run the narrowest relevant lint, type-check, build, and test commands after a
  change, using the scripts available in `package.json`.
- Add focused tests for new behavior and important edge cases when a test
  setup is available.
- Do not claim validation passed unless the command completed successfully.

## Current foundation

The app currently has a public route shell, a shared TanStack Query provider,
and a lazy-validated Supabase client. Configure local credentials using
`.env.example`; do not commit a populated `.env` file. Add feature folders as
those features are implemented.
