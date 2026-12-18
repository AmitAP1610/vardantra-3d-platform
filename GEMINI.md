# VARDANTRA 3D Platform — Engineering Rulebook

## Project & Brand Identity
- **Company / App Name**: `VARDANTRA` (centralized in `src/lib/brand.ts` as `VARDANTRA_BRAND`)
- **Repo / App Folder**: `vardantra-3d-platform`
- **Default Root Domain**: `vardantra.com` (from `NEXT_PUBLIC_ROOT_DOMAIN`)
- **Supabase Storage Bucket**: `vardantra-assets` (all uploaded object paths prefixed with `{tenant_id}/`)
- **Razorpay Receipt Prefix**: `VDT_` (total receipt length <= 40 chars)
- **Dark-Mode Agency Shell** (`/`, `/demo`, `/login`, `/super-admin`):
  - Background: `#090D16` (Deep Obsidian)
  - Primary Text: `#F8FAFC` (Pure White)
  - Accent: `#00E5FF` (Electric Cyan)

## Mandatory Stack & Security Rules
- **Framework**: Next.js `16.5.2` (pinned exact, App Router, TypeScript, Tailwind CSS, `src/` directory) + `eslint-config-next@16.5.2`.
- **Proxy**: Use `src/proxy.ts` for subdomain/custom-domain rewrites ONLY (NOT `middleware.ts`, NO `runtime` export, NEVER for authentication).
- **Supabase Keys**:
  - Browser / SSR: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - Server-only admin: `SUPABASE_SECRET_KEY` (in `src/lib/supabase/admin.ts` with `import 'server-only'`)
  - NEVER use legacy `anon` or `service_role` variable names.
  - NEVER prefix secrets (`SUPABASE_SECRET_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `UPSTASH_REDIS_REST_TOKEN`) with `NEXT_PUBLIC_` or import `src/lib/supabase/admin.ts` in any client component.
  - NEVER select or return `tenants.razorpay_secret_env_alias` in any public/client query.
- **Auth & Authorization**:
  - Protect every `/admin` and `/super-admin` Server Component, Server Action, and Admin API route using server-side helpers (`requireTenantAdmin`, `requireSuperAdmin`) checking `public.user_roles`.
- **Payments & Webhooks**:
  - Compute checkout totals strictly on the server from PostgreSQL (`deposit_paise` + pre-order items); ignore any amount sent by the browser.
  - `/api/webhooks/razorpay` MUST run on Node.js runtime (not Edge), read raw `await request.text()` once, verify HMAC-SHA256 using `RAZORPAY_WEBHOOK_SECRET` with `crypto.timingSafeEqual`, enforce replay/duplicate guard via `public.webhook_events` (`x-razorpay-event-id`), and update `payment_status` to `'paid'` monotonically (`.neq('payment_status', 'paid')`).

## 3D Performance Rules
- `<Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [12, 12, 12], fov: 40 }}>` with `invalidate()` on OrbitControls/pointer interactions.
- Procedural fallback boxes when `glb_url` is null.
- HTML overlays for all text/prices/unit cards/buttons.
- Working `Fast2DFloorPlan` toggle.

## Workflow
- Execute Phases 0–5 strictly in order, running `npm run build` at the end of every phase.
- Do NOT overwrite `.env.local` if it exists, and do not read, print, or expose real secret keys.
