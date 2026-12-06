# Frontend Status Report (`FRONTEND_STATUS.md`)

> **Environment Note:** In this workspace session, `node`, `npm`, `git`, and the `Cloudbackend-Orbit` server were unavailable in the sandboxed shell. Code changes below were verified by static inspection and PowerShell source audits; runtime compilation, git branching/commits, and live browser E2E checks remain **UNVERIFIED** until run locally using the commands at the bottom.

---

## Step-by-Step Status

### Step 1: Auth (`PARTIAL` — implemented, runtime/browser unverified)
- Replaced `/api/v2/auth/*` calls with `/api/v1/auth/*` (`status`, `setup`, `login`, `me`, `logout`) in [src/lib/orbit-api.ts](file:///c:/CloudOrbit-Frontend/src/lib/orbit-api.ts) and [src/app/(auth)/login/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(auth)/login/page.tsx).
- Added initial setup mode on `/login` when `needsSetup === true` (`POST /api/v1/auth/setup`), plus `/setup` redirect in [src/app/(auth)/setup/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(auth)/setup/page.tsx).
- Added live `429` + `Retry-After` lockout countdown in [src/app/(auth)/login/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(auth)/login/page.tsx).
- Removed `localStorage`/`sessionStorage` token persistence and blacklists across `src/`:
  - Converted [src/stores/authStore.ts](file:///c:/CloudOrbit-Frontend/src/stores/authStore.ts) to memory-only state.
  - Deleted legacy [src/lib/apiClient.ts](file:///c:/CloudOrbit-Frontend/src/lib/apiClient.ts) and [src/modules/core/api/client.ts](file:///c:/CloudOrbit-Frontend/src/modules/core/api/client.ts).
  - Replaced legacy OTP/reset routes (`/verify-otp`, `/activate-account`, `/forgot-password`, `/reset-password`) with redirects to `/login`.
- Protected routes with Next.js 16 [src/proxy.ts](file:///c:/CloudOrbit-Frontend/src/proxy.ts) (`orbit_session` cookie check + per-request nonce CSP with `frame-ancestors 'none'`), [src/app/(dashboard)/layout.tsx](file:///c:/CloudOrbit-Frontend/src/app/(dashboard)/layout.tsx) (`await cookies()`), and [src/components/layout/DashboardLayout.tsx](file:///c:/CloudOrbit-Frontend/src/components/layout/DashboardLayout.tsx) (`/api/v1/auth/me` verification).

### Step 2: Typed API Client (`PARTIAL` — implemented, TypeScript compile unverified)
- Created [src/lib/orbit-api.ts](file:///c:/CloudOrbit-Frontend/src/lib/orbit-api.ts) directly from `docs/API_CONTRACT.md`:
  - `credentials: "include"` on all requests.
  - `x-csrf-token` header read from `orbit_csrf` cookie (with in-memory fallback) on all `POST`/`PUT`/`PATCH`/`DELETE` requests.
  - Central `OrbitApiError` parsing `error.code`, `error.reason`, and `429` `Retry-After`, triggering redirect on `401`, with `AbortController` timeouts and unmount `AbortSignal` support.
  - Updated [next.config.ts](file:///c:/CloudOrbit-Frontend/next.config.ts) to remove `trailingSlash: true` and set `experimental.proxyClientMaxBodySize: "105mb"`.

### Step 3: Deploy Wizard (`PARTIAL` — implemented, zip upload & build unverified)
- Pinned `fflate` at `0.8.3` in [package.json](file:///c:/CloudOrbit-Frontend/package.json).
- Added [src/lib/zip-upload.ts](file:///c:/CloudOrbit-Frontend/src/lib/zip-upload.ts) implementing browser-side folder zipping (`webkitdirectory`) with exact backend cap enforcement (5000 files, depth 20, 50 MB single file, 250 MB uncompressed, 100 MB compressed, path traversal checks).
- Updated [src/components/compute/DeployWorkloadModal.tsx](file:///c:/CloudOrbit-Frontend/src/components/compute/DeployWorkloadModal.tsx) with GitHub `https://` + branch validation, folder/zip upload displaying **server-returned** `fileCount`, `folderCount`, and `totalBytes` after upload, container port override, CPU/memory limits, and masked write-only env vars.

### Step 4: Workload Page & Domain Attach (`PARTIAL` — implemented, SSE & live probes unverified)
- Rebuilt [src/app/(dashboard)/compute/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(dashboard)/compute/page.tsx) and [src/app/(dashboard)/compute/[workloadId]/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(dashboard)/compute/[workloadId]/page.tsx):
  - Real `BUILDING | STARTING | RUNNING | FAILED | STOPPED` status, `statusReason`, and `failureLogs`.
  - Real `localUrl` and **"Open local"** button enabled only when `localProbe.ok === true`, displaying `localProbe.httpStatus` and timestamp, plus **"Probe now"**.
  - Live SSE logs (`EventSource` with `withCredentials: true`) showing **SSE Connected / Connecting / Disconnected** state, **Last event** timestamp, manual **Reconnect**, and plain-text escaping (zero `dangerouslySetInnerHTML`).
  - Encrypted write-only env var management (`getEnv`, `setEnv`, `deleteEnv`).
  - Consequence confirmation dialogs for Start, Stop, Restart, Redeploy, and Delete.
- Added [src/components/domains/DomainAttachSection.tsx](file:///c:/CloudOrbit-Frontend/src/components/domains/DomainAttachSection.tsx) and updated [src/app/(dashboard)/compute/[workloadId]/domains/domains-client.tsx](file:///c:/CloudOrbit-Frontend/src/app/(dashboard)/compute/[workloadId]/domains/domains-client.tsx) + [src/app/(dashboard)/domains/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(dashboard)/domains/page.tsx):
  - Timeline `PENDING -> DNS_OK -> TUNNEL_CONNECTED -> LIVE`, real `ERROR` reason, **"Retry check"** (`POST /api/v1/domains/:domainId/probe`), and **"Open domain"** enabled only when `LIVE`.
- Removed legacy `generateStaticParams` from `[workloadId]/layout.tsx` and `[workloadId]/domains/page.tsx`.

### Step 5: Cloudflare Connect & Tunnel (`PARTIAL` — implemented, real API unverified)
- Rebuilt [src/app/(dashboard)/networking/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(dashboard)/networking/page.tsx) with password-masked token input (never stored or echoed), real account/zone selectors, tunnel creation, real tunnel status, and plain-text tunnel logs.
- Updated [src/app/(dashboard)/page.tsx](file:///c:/CloudOrbit-Frontend/src/app/(dashboard)/page.tsx) to show real summary state from `/compute/workloads`, `/cloudflare/status`, and `/cloudflare/tunnel/status`.
- Marked out-of-scope routes (`projects`, `storage`, `secrets`, `api-keys`, `scheduler`, `monitoring`, `security`, `settings`, `admin/*`) as `"Not available yet"` via [src/components/common/NotAvailableYet.tsx](file:///c:/CloudOrbit-Frontend/src/components/common/NotAvailableYet.tsx).

---

## UNVERIFIED List
- **UNVERIFIED: Git branch and per-step commits** (`git` was not available in the sandboxed shell).
- **UNVERIFIED: `tsc --noEmit`, `npm run lint`, and `npm run build`** (`node` and `npm` were not available in the sandboxed shell).
- **UNVERIFIED: End-to-end browser verification** (setup/login, `429` countdown, folder zip + GitHub deploy, SSE logs, `Open local`, Cloudflare connect + tunnel + domain timeline `LIVE` in a real browser against `Cloudbackend-Orbit`).

---

## Known Limitations & Backend Gaps
- See [docs/FRONTEND_NEEDS.md](file:///c:/CloudOrbit-Frontend/docs/FRONTEND_NEEDS.md) for contract details not specified in `docs/API_CONTRACT.md` (notably `sourceType: "upload"` create body, multipart field name `"file"`, and exact JSON field names for `/api/v1/cloudflare/*`).
- Removed hardcoded DSN fallback from [src/instrumentation.ts](file:///c:/CloudOrbit-Frontend/src/instrumentation.ts) and [src/components/providers/OrbitProvider.tsx](file:///c:/CloudOrbit-Frontend/src/components/providers/OrbitProvider.tsx); observability initializes only when `ORBIT_DSN` or `NEXT_PUBLIC_ORBIT_DSN` + `NEXT_PUBLIC_ORBIT_ENDPOINT` are explicitly set.

---

## Exact Verification Commands for You to Run

```powershell
# 1. Create a git branch and review/commit changes
cd C:\CloudOrbit-Frontend
git checkout -b fix/deploy-pipeline-mvp
git status

# 2. Typecheck, lint, and production build
npx tsc --noEmit
npm run lint
npm run build

# 3. Start backend (in Cloudbackend-Orbit on 127.0.0.1:3001) and frontend (port 3000)
npm run dev
```

Then open `http://127.0.0.1:3000` in a real browser:
1. Verify `/login` shows **Initial Admin Setup** on first run (`needsSetup: true`), creates the account, and sets `orbit_session` + `orbit_csrf` cookies (verify `localStorage` and `sessionStorage` contain zero tokens).
2. Test invalid login attempts until `429` + `Retry-After` displays the countdown.
3. Open **Cloudflare & Tunnel** (`/networking`), paste an API token, pick an account and zone, and ensure the tunnel reaches connected state.
4. Open **Workloads** (`/compute`), deploy both a public `https://github.com/...` repo and a local folder, confirm server-returned file/folder counts, watch real SSE logs on `/compute/<id>`, click **Open local** once `localProbe.ok` is true, and attach a subdomain under `/compute/<id>` to verify `PENDING -> DNS_OK -> TUNNEL_CONNECTED -> LIVE` and **Open domain**.
