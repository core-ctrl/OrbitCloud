# Frontend Contract Needs (`docs/FRONTEND_NEEDS.md`)

Gaps or underspecified response shapes discovered while implementing the frontend strictly from `docs/API_CONTRACT.md`:

---

## 1. Upload-source workload creation (`POST /api/v1/compute/workloads`)
`API_CONTRACT.md` shows `sourceType: "git"` in the `POST /api/v1/compute/workloads` example and notes "Git or Upload placeholder". Confirm the exact contract when `sourceType` is `"upload"`:
- **Method & Path:** `POST /api/v1/compute/workloads`
- **Request:**
```json
{
  "name": "my-app",
  "sourceType": "upload",
  "containerPort": 8080,
  "limits": { "cpus": 0.5, "memoryMb": 512 },
  "envVars": { "NODE_ENV": "production" }
}
```
- **Response (`201`):** `{ "success": true, "workload": <Workload> }`
- **Errors:** `400 VALIDATION`, `401 AUTH_REQUIRED`, `403 CSRF_INVALID`

## 2. Multipart field name (`POST /api/v1/compute/workloads/:workloadId/upload`)
`API_CONTRACT.md` specifies `multipart/form-data` with a `.zip` file. The frontend currently appends the archive under form field `"file"`.
- **Method & Path:** `POST /api/v1/compute/workloads/:workloadId/upload`
- **Request:** `multipart/form-data` with field `file` (`application/zip`)
- **Response (`200`):** `{ "success": true, "fileCount": number, "folderCount": number, "totalBytes": number, "workload": <Workload> }`
- **Errors:** `400 VALIDATION`, `401 AUTH_REQUIRED`, `403 CSRF_INVALID`, `404 NOT_FOUND`

## 3. Cloudflare & Tunnel Response Shapes
`API_CONTRACT.md` lists paths and request payloads for `/api/v1/cloudflare/*` without response schemas. The frontend currently maps these fields and needs exact confirmation:

### `GET /api/v1/cloudflare/status`
- **Response (`200`):**
```json
{
  "success": true,
  "connected": true,
  "accountId": "...",
  "accountName": "...",
  "zoneId": "...",
  "zoneName": "example.com",
  "tunnelId": "...",
  "tunnelName": "orbit-pc"
}
```
- **Errors:** `401 AUTH_REQUIRED`, `502 CLOUDFLARE_API_ERROR`

### `GET /api/v1/cloudflare/accounts` and `GET /api/v1/cloudflare/zones`
- **Response (`200`):**
  - `{ "success": true, "accounts": [{ "id": "...", "name": "..." }] }`
  - `{ "success": true, "zones": [{ "id": "...", "name": "example.com", "status": "active" }] }`
- **Errors:** `401 AUTH_REQUIRED`, `502 CLOUDFLARE_API_ERROR`

### `GET /api/v1/cloudflare/tunnel/status`
- **Response (`200`):**
```json
{
  "success": true,
  "configured": true,
  "running": true,
  "connected": true,
  "state": "CONNECTED",
  "tunnelId": "...",
  "tunnelName": "orbit-pc",
  "connectionCount": 4,
  "lastError": null
}
```
- **Errors:** `401 AUTH_REQUIRED`, `502 CLOUDFLARE_API_ERROR`

### `GET /api/v1/cloudflare/tunnel/logs`
- **Response (`200`):**
```json
{
  "success": true,
  "logs": [{ "ts": "2026-12-06T04:45:00.000Z", "level": "info", "line": "..." }]
}
```
- **Errors:** `401 AUTH_REQUIRED`
