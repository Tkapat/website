# palmPC — Full Documentation

**Snapshot:** 2026-12-15 · app **2.0** (`versionCode 2`) · agent/protocol **v0.9** (wire `proto "1"`).
This document explains what palmPC is made of, which technology is used for which purpose, and how
the complete workflow runs end to end — from install and pairing to browsing, transferring,
sharing, dragging, merging PDFs/images, and verifying the system.

Related documents in the repo:

| File | Purpose |
| --- | --- |
| `README.md` | Public product overview |
| `MASTER_PLAN.md` | Original v1 architecture and fixed decisions (D1–D13), invariants (I1–I8) |
| `features.md` | Concise feature list, security list, transfer-speed summary |
| `protocol/SPEC.md`, `protocol/openapi.yaml`, `protocol/SECURITY.md` | Normative wire protocol, OpenAPI 0.9.0, security model |
| `protocol/v2_plan.md` | v2 plan (Gates A/B in app 2.0; Gate C = 2.1) |
| `agent/README.md` | Laptop daemon details |
| `app/README.md` | Android app details and source map |
| `ops/README.md` | Install, firewall, tests, benchmarks, reference client |
| `STATUS.md` | Cross-team status board |

---

## 1. What palmPC is

palmPC turns an Android phone and a Linux laptop on the same local network into one private file
space. There is **no cloud, no account, no relay, and no internet requirement**. Two components do
the work:

- **Phone app** (`app/`) — React Native + TypeScript UI with a Kotlin native layer.
- **Laptop agent** (`agent/`) — Rust daemon `palmpcd` plus the pairing/CLI tool `palmpcctl`.

A shared protocol (`protocol/`) defines identity, pairing, discovery, filesystem access, transfers,
jobs, trash and trust. Operations tooling (`ops/`) owns installation, firewall, systemd sandboxing,
tests, benchmarks, fixtures and a Python reference client.

**Device roles**

- Laptop = server. It owns configured roots (shared folders), the trusted-device registry, the
  upload temp space and the trash.
- Phone = client. It owns the Android Keystore identity, the browser UI, the native transfer engine,
  the on-device merge engine and local phone storage.

---

## 2. High-level architecture

```
┌──────────────────────────── Android phone ────────────────────────────┐
│ React Native 0.88 (TypeScript, Hermes, New Architecture)               │
│   screens · zustand state · REST client · search fan-out · motion      │
│                              │ TurboModule (PalmPCSpec, JSON/paths only)│
│ Kotlin native layer                                                    │
│   PalmNet (OkHttp mTLS + SPKI pin) · PalmPairing · DiscoveryController │
│   PalmStorage / SAF / FileProvider · TransferEngine (Room + FGS)       │
│   IncomingSources (share/drop intake) · MainActivity (system drag)     │
│   MergeProvider/MergeEngine in separate `:merge` process (PDFBox)      │
└───────────────────────────────┬────────────────────────────────────────┘
                                │ HTTPS TLS 1.3 mTLS  TCP 47820
                                │ (paired device cert + pinned laptop SPKI)
┌───────────────────────────────┴────────────────────────────────────────┐
│ Laptop (Fedora)                                                        │
│ palmpcd — Rust (tokio + axum + rustls) systemd --user service          │
│   confined FS (openat2) · roots · uploads · Range downloads · jobs     │
│   trash · trusted-device registry · pairing · beacon/mDNS · audit      │
│   optional disabled §8.17 converter (501)                              │
└────────────────────────────────────────────────────────────────────────┘
   Discovery: UDP 47821 beacon (laptop → default gateway) + mDNS `_palmpc._tcp`
   Pairing:   TCP 47822, open only for a 120 s window started by `palmpcctl pair`
```

---

## 3. Technology stack — what is used and why

### 3.1 Phone app (`app/`)

| Technology | Version / location | Purpose |
| --- | --- | --- |
| React Native | 0.88.1, New Architecture (`newArchEnabled=true`), Hermes enabled | Cross-platform UI runtime; Android is the implemented target |
| React | 19.3.0 | UI components |
| TypeScript | 6.0.3, `tsconfig.json` | Type-safe JS/TS code; `npm run typecheck` |
| Metro | RN 0.88 preset | JS bundling/dev server (`npm start`, debug needs `adb reverse tcp:8081`) |
| Babel | `@react-native/babel-preset` | Transpilation |
| Zustand | 5.1.0, `src/state/` | Small global stores: connection, browsers, selection, clipboard, drag, transfers, jobs, incoming, settings |
| TanStack React Query | 5.108.4, provided in `App.tsx` | Server-state caching/fetching for API data |
| React Navigation | `@react-navigation/native` 7.5, `bottom-tabs` 7.22, `native-stack` 7.21 | Bottom tabs (Laptop, Phone, Transfers, Settings) + native stack (Pair, ManualConnect, FileInfo, TransferDetail, Search, Trash, Devices, Incoming, Merge) |
| React Native Screens / Safe Area Context / Gesture Handler / Reanimated / Worklets | screens 4.30, safe-area 5.11, gesture-handler 3.5, reanimated 4.8, worklets 0.14 | Native navigation primitives, gestures, animations, reduce-motion-aware motion |
| GSAP | 3.15.1, `src/motion/` | Short UI choreography by tweening plain values that feed Reanimated shared values; respects reduce motion |
| `@shopify/flash-list` | 2.3.3 | Virtualised high-performance file lists |
| `react-native-svg` | 15.16.2 | Brand art, illustrations, custom SVG icon set |
| `lucide-react-native` | 1.84.0 | Icon set (interim / current themed icons; Gate C plans Lordicon/Lottie stateful icons for 2.1) |
| `@react-native-community/blur` | 4.4.1 with **vendored crash-safe BlurView patch** (`android/blurview-patch/`) | Header/dock/FAB/mini-bar glass effect; upstream BlurView 2.0.4 excluded because its `PreDrawBlurController` could race with RN view-tree changes |
| Android SDK / Gradle | compileSdk 36, targetSdk 36, minSdk 24, buildTools 36.0.0, NDK 27.1.12297006, Kotlin 2.2.0 | Android build (AGP + React Native Gradle plugin + KSP 2.2.0-2.0.2) |
| Kotlin + TurboModule codegen | `PalmPCSpec`, `src/native/specs/NativePalmNet.ts`, `PalmNetModule.kt` | Native module bridge; JSON/paths/metadata only cross the bridge |
| OkHttp | 4.12.0, `PalmNet.kt` | Pinned mTLS HTTP/1.1 client: leaf SPKI pin, TLS 1.3 only, no redirects, no retry, no cleartext |
| Android Keystore | `security/PalmKeystore.kt`, `KeyMaterial.kt`, `ClientKeyManager.kt` | Non-exportable ECDSA P-256 device key and self-signed certificate |
| AndroidX Room | 2.8.5 (runtime, ktx, KSP compiler) | Persistent transfer queue (`transfers.db`): batches, items, pauses, progress survives JS reload/app backgrounding |
| Foreground service | `PalmTransferService.kt`, `foregroundServiceType="dataSync"` | Keeps transfers alive in background; local notifications (no FCM) |
| Android `PdfRenderer` and `BitmapFactory` | `merge/MergeEngine.kt` | Image bounds/sampling/decode with EXIF orientation; PDF rendering for thumbnails/previews via PDFBox `PDFRenderer` in the worker |
| PDFBox-Android | `com.tom-roush:pdfbox-android:2.0.27.0` (Apache-2.0) | On-device PDF page import/assembly without rasterising; isolated in `:merge` process |
| Android `NsdManager` + `WifiManager.MulticastLock` + `DatagramSocket` | `discovery/` | mDNS `_palmpc._tcp` discovery, multicast lock, UDP 47821 beacon listener |
| Android system drag (`startDrag`, `OnDragListener`, `DragAndDropPermissions`) | `MainActivity.kt`, `storage/InternalDrag.kt`, `storage/DragEvents.kt` | Multi-touch in-app drag and external drops from Gallery/Files; pixel→dp coordinate bridge |
| `FileProvider` / SAF / `MANAGE_EXTERNAL_STORAGE` | `AndroidManifest.xml`, `PalmStorage.kt`, `IncomingSources.kt` | Content URIs for sharing/opening, document picker (`pickFile`), phone storage roots, incoming cache and external-move grants |
| `FLAG_SECURE` | `setSecureScreen` | Blocks screenshots on pairing/SAS screens and while the merge editor is open |
| Haptics | `PalmHaptics.kt` + `VIBRATE` | Off/Subtle/Strong haptic feedback |
| Jest + React Native Testing Library | 29.6.3 / 14.1.0 | 15 JS suites / 79 tests (API, search ranking, theme, mock native, intake queue, merge eligibility/naming, app version guard, etc.) |
| JUnit / BouncyCastle / Gson / org.json | `src/test/` | 22 JVM tests: fingerprint, HMAC, SAS, beacon vectors, pairing/TLS, pinning, transfer logic |
| AndroidX Test | `src/androidTest/` | Instrumented tests: incoming sources, Keystore identity, pinned mTLS |
| ESLint 8 / Prettier 2.8 | `.eslintrc.js`, `.prettierrc.js` | Lint/format (`lint`, 0 errors expected, a few inline-style warnings known) |

### 3.2 Laptop agent (`agent/`)

Rust 2021 workspace with two crates:

- **`palmpc-core`** — protocol-independent logic: path parsing, `openat2` confinement, roots,
  filesystem operations, download planning, resumable uploads, jobs.
- **`palmpc-api`** — HTTP/TLS daemon, pairing, registry, identity, discovery, audit, inhibitor,
  optional converter, binaries `palmpcd` and `palmpcctl`.

| Technology / crate | Purpose |
| --- | --- |
| `rustix` (`fs`, `mount`) | Safe syscall wrappers; core confinement uses `openat2` with `RESOLVE_BENEATH \| RESOLVE_NO_SYMLINKS \| RESOLVE_NO_MAGICLINKS \| RESOLVE_NO_XDEV`; durable fsync/fallocate helpers |
| `tokio` | Async runtime (multi-thread, net, io, time, sync, signal, process, fs) |
| `axum` 0.8 + `hyper` 1 + `tower` + `http-body-util` + `bytes` | HTTP/1.1 routing, streaming, body limits, middleware |
| `tokio-rustls` 0.26 + `rustls` 0.23 with `ring` | TLS 1.3-only server, mTLS client-certificate verification |
| `rcgen` 0.13 + `x509-parser` 0.16 + `rustls-pemfile` | Self-signed ECDSA P-256 identity generation/parsing; SPKI extraction; PEM loading |
| `sha2` 0.10 | Certificate/SPKI fingerprints, upload finish SHA-256, move verification, ETag |
| `hmac` 0.12 | Pairing proof HMAC-SHA256 |
| `base64` 0.22, `percent-encoding` | Encoding wire values and paths |
| `rand` 0.8 | Pairing secret/nonces |
| `qrcode` 0.14 | Print pairing QR in terminal |
| `serde` + `serde_json` + `toml` | JSON protocol bodies, audit JSONL, config parsing |
| `mdns-sd` 0.13 | Advertise `_palmpc._tcp.local.` with TXT `v=1,id=<agent_id>` |
| `zbus` 5 | systemd-logind D-Bus `sleep:block` inhibitor fd; auto-released on process death (no orphan) |
| `tempfile` 3, `ipnet` 2 | Temp handling and CIDR network filtering for beacon/discovery |
| `tokio-util` | Graceful shutdown / IO utilities |
| `proptest` (dev) | Property tests for path/name parsing |
| systemd user unit | Runs `palmpcd` as the user with sandboxing (see §7) |
| `palmpcctl` | Pair (QR/SAS/120 s window) and query `info\|health\|roots` with a paired identity |

Release binaries: `agent/target/release/palmpcd`, `agent/target/release/palmpcctl`.
State: `~/.local/share/palmpc/` (`agent.crt`, `agent.key` 0600, `devices.json` 0600, `uploads/`,
`audit.jsonl`). Config: `~/.config/palmpc/config.toml`.

### 3.3 Protocol (`protocol/`)

| Artifact | Purpose |
| --- | --- |
| `SPEC.md` (v0.9) | Normative contract: constants, identity, pairing, discovery, paths, HTTP endpoints, errors, limits, logging, conformance |
| `openapi.yaml` 0.9.0 | Machine-readable API schema; conformance tests and linting |
| `SECURITY.md` | Threat model, invariants I1–I8, assets, trust boundaries, abuse-case matrix, review checklist |
| `vectors/*.json` + `vectors/verify.py` | Cross-implementation test vectors: fingerprint, pairing HMAC, SAS, beacon, paths; `verify.py` must stay green |
| `CHANGELOG.md`, `protocol_plan.md`, `v2_plan.md` | Version history, current plan, v2 scope |

Wire format: HTTPS over TLS 1.3 mutual auth, HTTP/1.1 framing, JSON bodies, `X-Request-Id` on every
response, typed error envelope (no HTTP `401` because unknown clients fail during the TLS
handshake). Upload byte chunks use `Content-Type: application/offset+octet-stream`.

### 3.4 Operations (`ops/`)

| Technology / file | Purpose |
| --- | --- |
| Bash install scripts (`install.sh`, `uninstall.sh`, `firewall.sh`) | Dry-run-by-default installers: systemd user unit, binaries, writable-root drop-in, firewalld zone + NetworkManager zone assignment with saved uninstall state |
| `palmpcd.service` | Hardened systemd `--user` unit template |
| `doctor.sh` | Pasteable health report: binaries, unit, sandbox analysis, ports, file permissions, NM zone check, firewalld, mDNS, logs |
| Python 3 + `pytest` | 132 tests: fake-agent conformance, install-plan tests, v2 fixtures/harness, reference client crypto/pinning, secret scan |
| Python `cryptography>=42` | Reference client ECDSA P-256, X.509, HMAC, pinned TLS 1.3 mTLS |
| Reference client (`refclient/palmpc_ref/`) | CLI/library for pairing, listing, upload/download/Range, jobs, trash, devices; used by harnesses and benchmarks |
| `ops/fixtures/` | 27 committed test files (PDFs, images, Word) + deterministic generator + manifest + `merge/sets.json` |
| `ops/tools/` | Real-agent conformance/security/resilience/inhibitor harnesses, beacon/mDNS/UDP probes, adb fixture push, deferred conversion harness |
| `ops/bench/` | iperf3 baseline script, resumable transfer benchmark (`transfer_bench.py`), report with measured vs PENDING rows |
| `unshare -rn` + `tc netem` | Network-loss/daemon-freeze resilience tests on loopback |
| `iperf3` | Raw link throughput baseline |
| `bwrap` + `prlimit` + LibreOffice `soffice` (optional, disabled) | §8.17 Word→PDF converter sandbox — detected at startup and never enabled by default in the shipped unit, returns 501 |
| Firewalld + NetworkManager | `palmpc` zone target `DROP`, allowing 47820/tcp, 47822/tcp, DHCP, mDNS; pairing port only open during a window; UDP 47821 is outbound beacon |

---

## 4. Ports, constants and data layout

| Item | Value |
| --- | --- |
| Main API | TCP **47820**, HTTPS, TLS 1.3, mTLS, paths `/v1/...` |
| Pairing listener | TCP **47822**, TLS 1.3 server-auth only, open only during a pairing window |
| Beacon | UDP **47821**, laptop → default gateway, phone listens; payload ≤ 256 bytes, every 5 s on allowed networks |
| mDNS | `_palmpc._tcp.local.`, TXT `v=1,id=<agent_id>` |
| TLS / identity | TLS 1.3 only; self-signed ECDSA P-256 certificates |
| Fingerprint `fp` | `base64url-no-pad(SHA-256(SPKI DER))`, 43 chars |
| `agent_id` / `device_id` | First 16 lowercase hex chars of `SHA-256(SPKI DER)` |
| Pairing window | 120 s default; one success closes; 3 failed proofs close and burn `sec` |
| Laptop config | `~/.config/palmpc/config.toml` |
| Laptop state | `~/.local/share/palmpc/` (override `PALMPC_STATE_DIR`) |
| Per-root hidden dir | `<root>/.palmpc/tmp` (upload `.part` files) and `<root>/.palmpc/trash` |
| Upload session state | `~/.local/share/palmpc/uploads/<upload_id>.json` (0600, never contains file bytes) |
| Default upload chunk | 8 MiB (4–32 MiB allowed) |
| App version | `2.0` / `versionCode 2`; JS source of truth `app/src/appInfo.ts` guarded against `build.gradle` by a Jest test |
| App packages | `app.palmpc`; FileProvider `app.palmpc.fileprovider`; merge provider `app.palmpc.merge` (process `:merge`) |

---

## 5. Complete workflows

### 5.1 Laptop setup / installation workflow

1. **Build the agent**
   ```sh
   cd agent
   cargo fmt --all
   cargo clippy --workspace --all-targets -- -D warnings
   cargo test --workspace
   cargo build --release
   ```
2. **Configure** `~/.config/palmpc/config.toml` (`[network] listen/networks`, one or more
   `[[roots]] id/name/path/writable`). Roots are configured **only on the laptop**; each has a
   `writable` flag and is subject to the deny-list. `networks` CIDRs restrict discovery/beacon.
3. **Install as a user service** (dry-run by default):
   ```sh
   ops/install/install.sh                       # print plan
   ops/install/install.sh --apply --yes         # install to ~/.local/bin, systemd user unit, drop-in, start
   ops/install/install.sh --apply --yes --linger
   ```
   The installer discovers writable roots and writes
   `~/.config/systemd/user/palmpcd.service.d/roots.conf` with `ReadWritePaths=-"<root>"`; sets
   `PrivateTmp=no` only if a root is under `/tmp` or `/var/tmp`; reloads/enables/restarts.
4. **Firewall** (root, dry-run by default):
   ```sh
   sudo ops/install/firewall.sh --connection <active-NM-connection> --activate --apply --yes
   ```
   Creates `palmpc` zone (target DROP, 47820/tcp, 47822/tcp, dhcp/dhcpv6-client, optional mDNS),
   assigns it to the NetworkManager connection and saves state for `--uninstall`. Active zone must
   match the **active** connection name; `doctor.sh` warns if the Wi-Fi interface is not in `palmpc`.
   Note from ops README: the host's active `infinityx` profile was unzoned at last report; the fix is
   the documented `nmcli connection modify infinityx connection.zone palmpc` + reconnect.
5. **Start pairing on the laptop**
   ```sh
   agent/target/release/palmpcctl pair --state-dir ~/.local/share/palmpc
   ```
   Prints the QR payload/URI and 6-digit SAS, opens 47822 for 120 s, exits after success/expiry/3
   failed proofs. The QR URI is:
   `palmpc://pair?v=1&ip=<ip>&port=47822&fp=<server-fp>&sec=<b64url>&name=<hostname>&exp=<unix>`.
6. **Verify** with `ops/doctor.sh` (binaries, unit, sandbox, listeners, permissions, firewall, mDNS,
   logs) and optionally `palmpcctl info|health|roots` using a paired client identity.

**Daemon runtime behavior**

- Listens on `0.0.0.0:47820` (TLS 1.3 mTLS) and appends JSONL audit records (10 MiB × 5 rotation,
  mode 0600). Does not reload on SIGHUP; restart after config/root changes.
- Advertises discovery via mDNS and sends UDP beacons on allowed networks (default gateway).
- Holds a logind `sleep:block` inhibitor while an upload or job is active; released on release /
  process death (including SIGKILL) with no orphan.
- Graceful shutdown on SIGTERM/SIGINT; upload offsets are already fsynced per chunk; startup
  reconciles upload temp files against persisted offsets (truncate unacknowledged bytes; remove
  unrecoverable sessions).
- Optional `POST /v1/convert/pdf` (v0.9 §8.17) is implemented behind a sandbox probe but **disabled
  in the shipped unit** (hardened unit keeps `ProtectKernelTunables=yes`, no mount syscalls), so it
  returns `501 not_implemented`. Word conversion is out of scope for v2.

### 5.2 Discovery and connection workflow

1. App starts discovery when a paired laptop exists and permissions allow: listens on UDP 47821 for
   beacons (primary on hotspot) and uses `NsdManager` for `_palmpc._tcp` mDNS (primary on normal
   Wi-Fi), holding a `WifiManager.MulticastLock`. Manual connect (`host[:port]`) always works.
2. Every discovery hit and manual attempt is only a hint. Kotlin runs a pinned mTLS `GET /v1/info`
   against the stored laptop `fp`/`agent_id`. If `agent_id` or fingerprint changed, the app raises
   `NEEDS_REPAIR`; a spoofed beacon cannot pass the pin.
3. Connection states: `NO_AGENT` / `DISCOVERING` / `CONNECTED` (plus error/reconnect states);
   `useConnection` stores agent info, discovery source, endpoint and pin.
4. A periodic 10 s pinned `/v1/info` health check detects daemon restarts and re-announces
   `CONNECTED`. All discovery/connection state and sockets stay in Kotlin.

### 5.3 Pairing workflow (one-time, physical laptop access)

1. Phone already has (or creates on demand) its Keystore ECDSA P-256 key + self-signed certificate;
   `preparePairing(qrUri)` validates the `palmpc://pair` URI and computes the HMAC proof and SAS
   natively — `sec`, nonce and proof stay in Kotlin.
2. Phone connects to the laptop's 47822 pairing port, pinning the server certificate to the `fp`
   from the QR (pairing listener does not request a client cert). Timeout 150 s because a human
   must approve on the laptop.
3. Phone sends `POST /v1/pair`:
   `{device_name, cert_der_b64, nonce_b64 (32 random bytes), proof_b64}`.
   Proof = `HMAC-SHA256(key=sec, "palmpc-pair-v1" || nonce || SHA-256(cert_der))`.
4. Agent validates in order: expiry, unused `sec`, attempt count, cert parse (EC P-256, ≤ 4096
   bytes), proof (constant-time). Failure codes: `pairing_bad_cert` 400, `pairing_bad_proof` 403,
   `pairing_rejected` 403, `pairing_expired` 410, `pairing_locked` 429.
5. Both sides compute the 6-digit SAS:
   `SHA-256("palmpc-sas-v1" || server_fp || device_id || nonce) mod 1_000_000`, displayed `NNN NNN`.
   The laptop shows `Pair "<device_name>"? code 482 913 [y/N]`; the human compares codes.
6. On `y`: the phone's SPKI + name + timestamp is stored in the laptop registry (`devices.json`,
   0600), response `200 {agent_id, agent_name, proto}`, `sec` is burned, 47822 closes. On `N`:
   `403 pairing_rejected` and window closes. Only one pairing request is processed at a time;
   second client gets `pairing_locked`.
7. Phone stores `{agent_id, fp, name, last_host, last_port}` in `PairedStore`; `fp` becomes the
   permanent pin. Pairing UI is `FLAG_SECURE`. Camera QR scanning is not wired yet — the link is
   pasted.
8. **Revocation:** a device may remove itself via `DELETE /v1/devices/self`; removing any other
   device is `palmpcctl` only. Revocation removes the SPKI from the registry and drops live
   connections immediately; per-request registry recheck is the backstop. Re-pairing is required.

### 5.4 Browsing and file-management workflow

- **UI:** bottom tabs Laptop / Phone / Transfers / Settings, plus stack screens. Both browsers have
  root chips, storage usage (`<free> free of <total>`), paged listings, list/grid, sort
  (name/size/modified, asc/desc), pull-to-refresh, search, long-press multi-select, selection action
  pill, clipboard copy/cut/paste, folder pickers with search + inline create-folder, and drop zones.
- **Laptop operations** call the agent over pinned mTLS: `/v1/roots`, `/v1/fs/{root}/list`,
  `stat`, `file`, `hash`, `search`, `mkdir`, `rename`, `thumb` (currently 501 → app falls back to
  icons), uploads, jobs, trash and devices.
- **Single-file read-only ops** (`list`, `stat`, `hash`, `search`) are immediate HTTP calls.
  **Write batches** (copy/move/delete for one or many items, including recursive folders) run as
  agent background jobs: `POST /v1/jobs` → 202 `{job_id}` → the app polls `GET /v1/jobs/{id}`
  (`state/jobs.ts`) for progress and can cancel with `DELETE /v1/jobs/{id}`. Jobs support optional
  per-item `expect{size, mtime_ms}` preconditions and per-item conflict policy
  `reject|rename|overwrite`. A job processes items in order with at most 2 concurrent filesystem
  operations, is private to the creating device, and is held in memory (lost on restart).
- **Copy/move semantics:** copy preserves structure/mode/mtime and copies symlinks as symlinks
  (never follows); move = copy → per-file SHA-256 verify → delete source, and a failure keeps the
  source; delete defaults to the root's trash (permanent only with explicit flag + hold-to-confirm).
  A single item failure does not stop the job.
- **Phone operations** use `PalmStorage`/SAF natively: list roots/dirs, mkdir, rename, delete
  (permanent + confirmed), copy/move (`copyLocal`; move deletes source only after successful copy
  and reports counted failures/kept items), open via `FileProvider` content URI, share, file info.
  Phone search is bounded recursive (4 s / 500 hits).
- **Cross-device copy/move**: **Send to laptop** and **To phone…** batch specs (single file,
  multi-file, recursive folder) go through the native transfer engine; move deletes the source only
  after the copy is verified. For incoming external batches, originals are deleted via the drag
  grant (`sourcesFinish(deleteOriginals=true)`) only when the grant is deletable; read-only grants
  keep originals and the UI says so.
- **Hardware Back:** close search → leave selection → up one folder → leave screen.

### 5.5 Universal search workflow

The agent's own `GET /v1/fs/{root}/search` is a bounded depth-first walk (50,000 entries or 5 s,
returns matching dirs and files) and can exhaust its budget in one subtree on a large home
directory. To make search universal, the app owns its own walk (`src/api/searchEverywhere.ts`):

- Breadth-first fan-out across **every root**, listing each folder with `/v1/list`, concurrency 10,
  budget 6,000 folders / 20 s, progressive `onPartial` results, `truncated` surfaced in UI.
- Hits deduped by `root + path`; result rows show parent path; opening uses the hit's own root.
- Ranking: exact name → exact stem → name/stem prefix → word-boundary prefix → substring; ties:
  shorter name, then shallower path. Search mode is never re-sorted by the browser sort.
- Filters: All / Files / Folders, plus file-type filter when showing Files.

### 5.6 Upload workflow (phone → laptop, resumable)

Implemented in Kotlin `PalmUploader` + agent `upload.rs`, per SPEC §8.13:

1. `POST /v1/uploads` with `{root, dir, name, size, mtime_ms?, conflict}`. Agent validates writable
   root, directory, path/deny-list, free space; creates `<root>/.palmpc/tmp/<upload_id>.part` and
   session JSON (0600). Response `201 {upload_id, offset: 0, chunk_size: 8388608}`. Limits: 4
   active sessions per device, 24 h idle expiry.
2. Client sends `PATCH /v1/uploads/{id}` with `Upload-Offset` header and raw bytes
   (`application/offset+octet-stream`), 4–32 MiB chunks (default 8 MiB). Agent requires the offset
   to match, appends, `fdatasync`s, persists the new offset atomically, then returns `204` with the
   new `Upload-Offset`. Mismatch → `409 offset_mismatch` with the real offset; client must not
   resend acknowledged bytes.
3. On interruption, app/agent reconcile with `HEAD /v1/uploads/{id}` (`Upload-Offset`,
   `Upload-Length`, `Upload-Complete`). App uploads via `uploadFile` with HEAD resume; agent
   startup reconciles sessions (truncates unacknowledged tail, drops unrecoverable ones).
4. `POST /v1/uploads/{id}/finish {sha256}` when offset == size. Agent streams the temp file through
   SHA-256; mismatch → `422 checksum_mismatch` and aborts. Applies conflict policy at commit time
   (`reject` → `exists`; `rename` picks a free name; `overwrite` replaces non-dir), applies
   `mtime_ms`, fsyncs, atomically publishes (new files 0600 before umask), fsyncs the directory,
   returns `201 Entry`. A 24 h tombstone makes repeated `finish` with the same SHA-256 idempotent
   (`200` same Entry). `DELETE /v1/uploads/{id}` aborts/forgets and is idempotent.

### 5.7 Download workflow (laptop → phone, resumable)

- `GET /v1/fs/{root}/file?path=...` serves metadata/stream with a strong ETag derived from stat
  (inode, size, mtime) and supports single `Range` (`206`), `If-Range` (mismatch falls back to full
  `200`), and `Cache-Control: no-store`. Multiple ranges are rejected.
- `PalmNet.downloadToFile` streams bytes directly to Kotlin/disk (phone storage or app cache) with
  `FileProvider` content URI for open/share; JS never sees bytes. It supports resume with
  `Range`/`If-Range`, reports resumed/complete/ETag/total/bytes written.
- `downloadLaptopFileTo` streams straight into phone storage at a destination path, creating
  parents and de-duplicating names. Multi-share of laptop files downloads with 3-way concurrency
  before opening the single system chooser. Browsing preview falls back to FileInfo/browser when
  no viewer is installed.

### 5.8 Transfer engine workflow (native queue)

- JS calls `transfersEnqueue(spec)` with a batch spec (direction Laptop↔Phone, kind, source,
  dest root/path, conflict policy, items). Native `TransferEngine` creates a Room `BatchEntity` and
  `TransferEntity` rows, starts `PalmTransferService` (foreground `dataSync` service with local
  notifications), and emits events (`transfer/batch|item|items|conflict|finished|cleared`) that JS
  mirrors in `state/transfers.ts`.
- Worker pool default `MAX_PARALLEL = 2` (user setting `transfersParallel`). Engine supports pause,
  resume, cancel, retry failed, clear finished, per-item and batch progress, speed sampling, and
  conflict resolution (`rename|overwrite|skip`, apply-to-batch via `ConflictHost`).
- On process start, items that were mid-flight are rewound/restored (`restoreInterrupted`), so
  transfers resume after JS reload, backgrounding, or app kill. Move deletes the source only after
  verified copy; external-batch cache is released only when its linked transfer finishes.
- App settings include: theme, reduce motion, reduce transparency, haptics, tab labels, parallel
  files, ask-on-conflict, auto-resume, default drop action, secure screen, About/licences.

### 5.9 Sharing from palmPC (multi-share)

- Selection pill shares 1..N selected files. For phone paths, Kotlin exposes `FileProvider` content
  URIs; `FileIntents.shareMany` builds one `ACTION_SEND_MULTIPLE` intent with `ClipData`, per-URI
  read grants and correct MIME types, then opens one system chooser.
- Laptop-file selections are downloaded to app cache first (3-way concurrency) and then shared
  together. JS calls `shareFileUri` for one file and `shareFileUris` for many; only URIs/metadata
  cross the bridge.

### 5.10 Incoming share/drop intake workflow (Gate A fix)

Android delivers shares/drags through `MainActivity` → `IncomingSources`:
`ACTION_SEND` / `ACTION_SEND_MULTIPLE` from the share sheet, or external drops from Gallery/Files.
To avoid the old double-picker bug:

1. Before copying starts, `IncomingSources.receive` emits `share/intake` or `drop/intake`; the JS
   `IntakeOverlay` blocks with “Preparing N files…” and a Cancel button. `sourcesCancel` aborts
   between files, releases the grant and deletes partial cache.
2. The same URI set shared again within 3 s is ignored (`intake/duplicate`), so a slow copy cannot
   produce two destination prompts.
3. Files are streamed immediately into app cache (content-URI grants die with the activity; cache
   expires after 24 h). `sourcesPending()` returns batches at startup.
4. `state/incoming.ts` serializes presentation: one active `IncomingScreen`/`DropPrompt` and a FIFO
   queue for additional batches; when one closes, the next is presented. Startup pending batches
   use the same queue.
5. `IncomingScreen` offers a destination picker (Laptop folder with search/create, or Phone folder)
   and sequential upload/download via the transfer engine. For batches whose items are all
   mergeable (2+ PDF/JPEG/PNG files), it also offers **Merge as PDF** and **Merge as PDF and save**.
6. `DropPrompt` offers Move/Copy for external drops; a cached batch can be finished
   (`sourcesFinish(handleId, deleteOriginals)`, resolving `{deleted, kept, failed}`) or discarded
   (`sourcesDiscard`). If the source app's grant is read-only, the copy succeeds and a toast notes
   the originals were kept.

### 5.11 Drag-and-drop workflow

**Internal (in-app) multi-touch drag**

- Uses Android's system drag (`startDrag` on the decor view, custom shadow), not a JS gesture, so
  the app stays interactive while dragging. `MainActivity` attaches an `OnDragListener`; pixel
  coordinates are converted to dp (`/ displayMetrics.density`) before hitting JS drop zones
  measured with `measureInWindow`.
- Long-press an item or selection → drag; with the other finger scroll, open folders, switch
  Laptop/Phone, or search. Folder rows/tiles highlight as drop zones; empty space targets the
  current folder. Internal drags are tagged by `InternalDrag.sessionId` (Samsung passes null
  `ClipData` at `ACTION_DRAG_STARTED`, so the listener accepts optimistically and decides at
  `ACTION_DROP`).
- Release → **Move or copy?** sheet → route by source/destination:
  - laptop → laptop: agent copy/move job with optional `expect`;
  - laptop ↔ phone: native transfer engine;
  - phone → phone: `copyLocal` native (move after successful copy);
  - incoming external batch → laptop/phone: transfer engine, originals handled per grant.
  Then selection clears and both browsers refresh. The drop/merge prompt offers Merge as PDF when
  the batch is mergeable.

**External drop (Gallery/Files/other apps)**

- `MainActivity.handleDrop` requests `DragAndDropPermissions`, extracts content URIs from clip
  `uri`, text (Samsung Gallery uses item text), `intent.data`/`EXTRA_STREAM`, and calls
  `IncomingSources.receive`, keeping the drag grant for a possible Move. Requires split-screen or
  pop-up view (both apps visible). Cache cleanup as in §5.10.

### 5.12 Merge as PDF workflow (on-device, offline) — v2 Gate B

Scope: **PDF + JPEG/PNG only**, fully on-device, no laptop, no network, no installed dependency.
Word (`.doc`/`.docx`/`.rtf`) is out of v2 and no `POST /v1/convert/pdf` call is made.

**Eligibility rule (all-or-nothing)**

- Merge is offered only when 2+ selected items are files and **every** item has extension
  `pdf`/`jpg`/`jpeg`/`png`. It is never offered for a folder or mixed selection; nothing is
  silently dropped or partially merged. Same rule for selection pills, incoming batch, and
  drag/drop prompt. Otherwise the action is hidden and a toast says
  “Merge supports PDF and image files.” (same message in the editor's Add files picker).

**Isolation and import**

- `native.mergeImport` calls the `MergeProvider` ContentProvider declared with
  `android:process=":merge"` via `ContentResolver.call`. `MergeProvider` → `MergeEngine` runs
  parsing/assembly in a separate process; only JSON strings/paths cross the boundary. A malformed
  file or OOM kills the worker, not the UI process; caller gets a structured error.
- `MergeEngine` (PDFBox-Android 2.0.27.0, Apache-2.0) copies PDF pages as-is — text, vectors and
  fonts are preserved (not rasterised). JPEG/PNG images are decoded with `BitmapFactory`
  (bounds check + `inSampleSize`, EXIF orientation via `ExifInterface`) and embedded one per A4
  page, aspect-fit inside a 36 pt margin on white. Thumbnails/preview PNGs (640 px / 1800 px max)
  are rendered into session temp dir.
- Bounds: `MAX_PAGES = 2000`, `MAX_FILE_BYTES = 2 GiB` per input, `MAX_IMAGE_PIXELS = 50 MP`,
  `IMAGE_MAX_DIMENSION = 3508` (~300 DPI A4 long edge), explicit low-disk check via `StatFs`.
  Encrypted/password PDFs are rejected with a user-facing message; signed PDFs show a warning that
  the output no longer carries the signature. Errors are user-facing and never leak private temp
  names.
- Sessions live in app-private cache (`cacheDir/merge/<session>` and `merge-out`); temp sessions
  and outputs are pruned after 24 h. Outputs/manifest include sources boundaries and page list.

**Editor workflow** (`MergeScreen`)

1. Shows a thumbnail grid (page list) with source boundaries; pages and undo/redo stacks live in
   one atomic `EditState` (`mergeUtils.ts`) with history capped at 50 steps.
2. Reorder (drag), delete page, rotate 90°, undo/redo, full-page preview, append more PDF/image
   files via SAF single-file picker (multi-file append picker is 2.1 work), set output name
   (`.pdf` enforced). Edits never touch bytes; export happens only on save/share.
3. `FLAG_SECURE` is on while the editor is open (screenshot blocking).
4. On save/share: `mergeExport` assembles the edited page list into a PDF in the `:merge` worker.
   Then choose **Share** (system chooser via FileProvider), **Save to phone** (`copyLocal` to SAF
   destination), or **Save to laptop** (normal resumable upload through the transfer engine).
   On success or discard the temp session is deleted; on failure it is kept for retry.
5. Entry points: Laptop/Phone selection action pills, Incoming share/drop screen buttons
   (“Merge as PDF”, “Merge as PDF and save”), and the drag/drop destination prompt.

**Matrix covered on device (Gate B, 2.0):** pdf+pdf, img+img, delete/undo/redo, rotate+save
(`/Rotate 90` on the edited page), encrypted PDF rejected, corrupt JPEG rejected, Word selection
hides Merge + toast, Share opens chooser, Save to phone and Save to laptop produce a valid PDF.
Still Gate C/2.1: airplane-mode documented evidence, EXIF+append picker matrix, 500-page/50-image
perf, malformed-input fuzz, shared busy component + animated stateful icons.

### 5.13 Agent filesystem confinement workflow

Every file operation goes through root handles and `openat2`:

- Wire paths are `root_id` + **relative** path only; strict syntax rejects `..`, absolute paths,
  NUL, backslashes, oversized components (path total ≤ 4096, component ≤ 255). Rejected paths
  return `invalid_request`, never a normalised different path.
- `openat2` called with `RESOLVE_BENEATH | RESOLVE_NO_SYMLINKS | RESOLVE_NO_MAGICLINKS |
  RESOLVE_NO_XDEV`; absolute paths are never joined for syscalls. Symlinks are never followed,
  special files never read, mount points not crossed.
- Deny-list components matched at any depth (`.ssh`, `.gnupg`, keyrings, browser profiles,
  `.palmpc`, etc.; `.sshfoo` is allowed). Roots inside a deny-listed directory are refused at
  config and open time. Deny-listed descendants are skipped during recursive copy; a deny-listed
  top-level source fails `forbidden_path`.
- Read-only roots reject every write, including delete jobs and empty-trash.
- Trash lives under `<root>/.palmpc/trash/<trash_id>` + `<trash_id>.json` (0600); restore
  revalidates path and deny-list; empty-trash permanently deletes. Trash is per-root and visible to
  every trusted device that can access that root.
- Move is copy → per-file SHA-256 verify → conditional delete (`expect` guard); final filenames
  only appear through atomic rename of a verified temp file; upload/new files 0600 before umask.

### 5.14 Security workflows — invariants and controls

**Invariants I1–I8 (must never regress)**

1. **I1 auth:** no API reachable without a registered device certificate on 47820.
2. **I2 confinement:** no absolute paths/`..`; every op through confined directory handles.
3. **I3 secrets:** private keys never leave Keystore / 0600 key file; no secrets in logs, inboxes,
   git, notifications, or analytics.
4. **I4 pinning:** phone always verifies laptop SPKI pin; no trust-all code, even debug.
5. **I5 safe move/delete:** source deleted only after destination verification and only if source
   is unchanged.
6. **I6 atomic publish:** final filenames appear only via atomic rename of verified temp file.
7. **I7 local control/revocation:** roots change only on the laptop; revocation takes effect
   immediately (handshake drops, per-request registry check).
8. **I8 no weakening:** any change that loosens a security check is stopped and escalated to the
   human.

**Transport & identity:** TLS 1.3 only; TLS 1.3 mTLS on 47820; self-signed ECDSA P-256; SPKI pin
checked on the leaf (no CA chain substitute); no redirects in app client; TLS 1.3-only connection
spec in OkHttp; pairing port server-auth only; handshake failures 20/min per IP → 5-min block on
both ports; per-device request rate 100 req/s sustained, burst 200 (`429 rate_limited` with
`Retry-After`).

**Abuse limits** (defaults; see §6): body limits 1 MiB JSON, 4 MiB job create, 32 MiB upload PATCH,
16 KiB pairing request, cert DER ≤ 4096; over-limit returns `400 invalid_request` (never 413);
search/list/trash/jobs/thumbnail bounded; thumbnail input ≤ 50 MiB and safe 501 currently;
conversion limits recorded but disabled.

**Logging & audit:** every request logs timestamp, `request_id`, `device_id`, `agent_id`, method,
route template, root, relative path, status, bytes, duration, error code. Never logs keys, `sec`,
nonces, proofs, cert bodies, file contents, uploaded bytes, thumbnails, absolute server paths.
Audit is JSONL rotated 10 MiB × 5, mode 0600; revocation/pairing events audited without secrets.
No analytics/telemetry/crash upload/FCM/cloud anywhere.

**App-side:** file bytes never cross JS bridge; transfers run in Kotlin/Room; cache/merge temp are
app-private; `FLAG_SECURE` on pairing/SAS and merge editor plus optional secure-screen setting;
`ACCESS_LOCAL_NETWORK` (Android 17) requested with distinct denial state and no fallback; destructive
actions confirm; move deletes source only after verified copy; merge bounded and process-isolated
with no network.

**Host/daemon hardening:** systemd user unit keeps `NoNewPrivileges=yes`, empty
`CapabilityBoundingSet=`, `PrivateTmp=yes`, `ProtectSystem=strict`, `ProtectHome=read-only`,
`ReadWritePaths` limited to state and writable roots, `RestrictAddressFamilies=AF_INET AF_INET6
AF_UNIX AF_NETLINK`, `SystemCallFilter=@system-service` + explicit `openat2 renameat2 statx fsync
fallocate`, `LockPersonality=yes`, `MemoryDenyWriteExecute=yes`, `ProtectKernelTunables=yes`,
`ProtectKernelModules=yes`, `ProtectControlGroups=yes`, `RestrictRealtime=yes`, `UMask=0077`,
`RuntimeDirectory=palmpc` 0700. `RestrictSUIDSGID=yes` is intentionally absent because on systemd
259 / kernel 7.3.4 it breaks `openat2` with ENOSYS. Private key must be 0600; wider is refused.
The optional converter must never weaken the main unit (`ProtectKernelTunables` stays; no mount
syscalls in main unit; a future converter needs a separate short-lived unit).

### 5.15 API endpoint reference (protocol v0.9)

All endpoints on `https://<host>:47820`, mTLS required. Common errors use the SPEC §9 envelope;
`X-Request-Id` on every response.

| Method & path | Purpose |
| --- | --- |
| `GET /v1/info` | Agent identity/proto/name/time; pinned health/identity check |
| `GET /v1/health` | Liveness/health |
| `GET /v1/roots` | Configured roots (id, name, writable, usage; config order) |
| `GET /v1/fs/{root}/list` | Paged directory listing (`limit` default 500 max 1000, offset) |
| `GET /v1/fs/{root}/stat` | Entry metadata |
| `GET /v1/fs/{root}/file` | Download; Range/If-Range, strong ETag, stream |
| `POST /v1/fs/{root}/mkdir` | Create directory |
| `POST /v1/fs/{root}/rename` | Rename |
| `GET /v1/fs/{root}/hash` | SHA-256 of a file |
| `GET /v1/fs/{root}/search` | Agent bounded search (50,000 entries / 5 s) |
| `GET /v1/fs/{root}/thumb` | Optional thumbnail; currently 501 (app falls back to icon) |
| `POST /v1/uploads` | Create resumable upload session |
| `HEAD`/`GET /v1/uploads/{id}` | Upload offset/length/state |
| `PATCH /v1/uploads/{id}` | Append raw chunk at `Upload-Offset` |
| `POST /v1/uploads/{id}/finish` | Verify SHA-256, apply conflict/mtime, atomic publish |
| `DELETE /v1/uploads/{id}` | Abort/forget session (idempotent) |
| `POST /v1/jobs` | Start copy/move/delete job (1..1000 items) |
| `GET /v1/jobs/{id}` | Job state/progress/per-item results |
| `DELETE /v1/jobs/{id}` | Cooperative cancel |
| `GET /v1/trash` | List trash per root |
| `POST /v1/trash/restore` | Restore trash item after validation |
| `DELETE /v1/trash` | Empty trash |
| `GET /v1/devices` | List trusted devices |
| `DELETE /v1/devices/self` | Revoke this device |
| `POST /v1/convert/pdf` | Optional Word→PDF; **disabled by default → 501**, unused by app |

Pairing runs on a separate listener: `POST /v1/pair` on TCP 47822 during the pairing window.

### 5.16 Build, test and verification workflows

**App (`app/`)**

```sh
npm install
npm start                     # Metro; adb reverse tcp:8081 tcp:8081 for debug over USB
npm run android               # debug
cd android && ./gradlew assembleRelease
adb install -r app/build/outputs/apk/release/app-release.apk

npm run typecheck
npm run lint
npm test                      # Jest: 15 suites / 79 tests (app README snapshot)
cd android && ./gradlew testDebugUnitTest          # 22 JVM tests incl. crypto vectors
cd android && ./gradlew connectedDebugAndroidTest  # instrumented tests on device
```

Release build currently signs with the checked-in **debug keystore** (test track only); replace
`signingConfigs.release` before distribution. 2.0 APK is ~96 MB; ABI splits + resource shrinking
are planned for 2.1. `app/src/appInfo.ts` must stay in sync with `android/app/build.gradle`.

**Agent (`agent/`)**

```sh
cargo fmt --all
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace          # 78 tests green, 1 ignored real-converter probe
cargo build --release
```

**Protocol (`protocol/`)**

```sh
python3 protocol/vectors/verify.py   # all vectors, spec v0.9
```

**Ops (`ops/`)**

```sh
python3 -m pytest -q ops                       # 132 passed
python3 ops/tools/run_real_agent_conformance.py   # 71 passed, 2 skipped
python3 ops/tools/run_real_agent_security.py      # 12 passed
python3 ops/tools/run_real_agent_resilience.py    # 3 passed (unshare+netem)
python3 ops/tools/run_real_agent_inhibitor.py     # PASS
ops/doctor.sh
```

Harnesses start their own temp daemon in a temp state dir (no sudo). Security suite covers:
pairing wrong proof / 3 failures / expiry / reject / success+replay; request flood → 429;
handshake flood → IP block; oversized JSON; upload SIGKILL resume + SHA-256; thumb safe 501;
deny-listed root direct/symlink; revoke-vs-resumption. Resilience suite: upload under 5 % loss /
50 ms, interrupted download Range resume, download across 1 s `SIGSTOP`/`SIGCONT`.

**Fixtures and v2 devices**

- `ops/fixtures/` has 27 committed files (~400 KiB): valid/multi-page/scanned/encrypted/malformed/
  empty PDFs; JPEG/PNG (EXIF-rotated, CMYK, alpha, 4000×3000, corrupt); Word files kept for the
  optional capability (plain/styled/tables/images/headers-footers/long/RTL/empty/malformed docx,
  legacy .doc, .rtf, macro .docm, 80 MiB zip bomb); `merge/sets.json` active PDF+image sets and
  `deferred_sets` for Word. `generate_fixtures.py` rebuilds deterministically (`--check` verifies
  hashes, `--big` writes uncommitted 100 MB / 500-page / 50-image sets).
- `ops/tools/push_v2_fixtures.sh` pushes the corpus via `adb`; on-device assertions follow
  `ops/docs/TEST-CHECKLIST.md`. Last verified SM-A266B (`RZCY4075KNF`) runs `versionCode 2` /
  `versionName 2.0`, installed APK SHA matches release artifact, corpus matches manifest.

---

## 6. Default limits (agent, configurable)

| Limit | Default |
| --- | --- |
| List limit | 500 (max 1000) |
| Search limit | 100 (max 500), walk 50,000 entries or 5 s |
| Trash limit | 100 (max 1000) |
| Upload chunk | 8 MiB default (4–32 MiB) |
| Concurrent upload sessions/device | 4 |
| Upload idle expiry / finish tombstone | 24 h / 24 h |
| Job items / concurrent FS ops per job | 1000 / 2 |
| Retained job records per device | 100 (oldest terminal evicted) |
| Requests per device | 100 req/s sustained, burst 200 |
| Failed TLS handshakes per source IP | 20/min → 5-minute block (both ports) |
| Pairing window / failed proofs | 120 s / max 3 |
| Pairing body / cert DER | 16 KiB / ≤ 4096 bytes |
| Beacon payload | 256 bytes |
| JSON body / job create / upload PATCH | 1 MiB / 4 MiB / chunk_size (max 32 MiB) |
| Path total / component | 4096 / 255 bytes |
| Thumbnail input | 50 MiB (thumbnail endpoint itself currently 501) |
| Conversion (if ever enabled) | 50 MiB in / 200 MiB out / 2 concurrent / 10 per min / 60 s; container expansion 10,000 entries / 1 GiB / 200:1 |
| Merge bounds (app) | 2000 pages, 2 GiB per input, 50 MP per image, 3508 px max image dimension |

Exceeding rate/concurrency → `429 rate_limited`; exceeding a body/page limit → `400
invalid_request`; no HTTP `413`.

---

## 7. Security model summary

- **Assets:** file contents, device/laptop private keys, pairing secret/QR (`sec`), trusted-device
  registry, ability to read/write/move/delete within roots, metadata (paths, names, sizes).
- **Trust boundaries:** phone app ↔ network ↔ agent; local hostile apps on phone via intents/drag;
  unpaired LAN clients; phone storage; systemd sandbox of the daemon.
- **Filed THREATS / test matrix** live in `protocol/SECURITY.md` (§14 abuse-case matrix, §16 review
  checklist, appendices for permissions/classification). Reviewed controls include:
  - no trust-all TLS; pinned leaf SPKI; hostname verification skipped only because pin is verified;
  - private key non-exportable in Keystore / 0600 laptop file; key files rejected if wider;
  - pairing requires laptop human approval plus matching 6-digit SAS; single-use `sec`;
    constant-time proof compare; rate/attempt caps; pairing port closed outside window;
  - per-request registry recheck and live-connection drop on revoke; other-device resources return
    `not_found` (upload sessions/jobs private to creator);
  - confined FS via `openat2` flags and deny-list at any depth; root validation at config/open;
  - durable upload acks; SHA-256 finish; verified move; atomic publish; trash by default;
  - no secrets/contents/absolute paths in logs/audit; no telemetry/cloud;
  - merge parsing isolated in `:merge` with size/page/pixel bounds and encrypted-PDF rejection;
  - optional converter disabled (501) and forbidden from weakening the main systemd unit.

---

## 8. Current state, scope split and known limitations

**Shipped (app 2.0, Gates A+B):**

- Discovery/pairing, two browsers, universal search, file management, jobs/trash/devices,
  resumable transfers, conflict/pause/resume/cancel, multi-share (`ACTION_SEND_MULTIPLE`), internal
  and external drag/drop with Move/Copy, intake fix (blocking overlay, 3 s dedupe, FIFO queue,
  cancel), on-device PDF+image merge with editor, save to phone/laptop/share, and version 2.0
  installed on the test device.

**Gate C → app 2.1 (not in 2.0; tracked honestly):**

- Shared `BusyOverlay` component across pickers/merge/upload/download/jobs; animated stateful icons
  (Lordicon/Lottie) with licence attribution and reduce-motion static fallback (2.0 still uses the
  themed spinner).
- 500-page / 50-image / 100 MB performance measurement; malformed-input fuzz on device; airplane-
  mode saved evidence; incoming-batch instrumented `ACTION_SEND_MULTIPLE` test; multi-file append
  picker; EXIF-orientation set; drag/drop prompt parity; ABI splits/resource shrinking for the
  96 MB APK; release keystore.

**Known limitations / pending:**

- Camera QR pairing not wired (link paste only); iOS scaffolded but not implemented (native layer
  Android-only).
- Agent thumbnail endpoint is 501; app shows file-type fallback icons.
- Agent jobs are in-memory only and lost on daemon restart (client re-creates if needed); job
  progress is best-effort.
- Sustained palmPC throughput vs SFTP (1/5/10 GB, chunk/parallel sweeps) is **PENDING**; iperf3
  raw baseline measured 340/334 Mbit/s phone→laptop (≈41 MB/s), 253/251 Mbit/s reverse (≈31 MB/s).
  Expected palmPC range (~25–35 / 20–28 MB/s) is an estimate, not a reported result. 100/500 MiB
  upload→resume→finish and Range/If-Range probes passed.
- Firewall zone enforcement on the host needs the active NetworkManager connection (`infinityx`)
  zoned `palmpc`; `doctor.sh` warns until fixed. Ops test counts: 132 passed; agent 78 tests
  (1 ignored probe), clippy clean, conformance 71 pass/2 skip at 0.9.0.
- TLS session resumption after revoke is unproven (rustls declined ticket reuse in test); the
  per-request registry check is the current backstop.
- Manual resilience cases (hotspot drop, laptop suspend/IP change, battery saver) remain checklist
  items; automated resilience uses `unshare -rn` + `netem` on loopback.
- Word conversion is out of v2. `POST /v1/convert/pdf` stays in the v0.9 spec as optional, returns
  501 by default, and is deferred. If ever enabled, prerequisites are a streamed DOCX expansion
  guard (10k entries/1 GiB/200:1 or header-lying bomb fast reject < 1 s) and a separate converter
  unit profile.
- `app/README.md` notes debug keystore signing, no camera QR, Gate C not yet in 2.0.
- The private repo is not the public overview; public repo (`palmPC-public`) is a separate git
  repository and pushes are done by the human.

---

## 9. Quick operational reference

| Task | Command / place |
| --- | --- |
| Run daemon manually | `agent/target/release/palmpcd --config ~/.config/palmpc/config.toml` |
| Pair a phone | `palmpcctl pair --state-dir ~/.local/share/palmpc` |
| Query daemon | `PALMPC_URL=https://127.0.0.1:47820 PALMPC_FP=<fp> PALMPC_CERT=<crt> PALMPC_KEY=<key> palmpcctl info\|health\|roots` |
| Install/update | `ops/install/install.sh --apply --yes [--linger]` |
| Uninstall | `ops/install/uninstall.sh --apply --yes [--with-firewall] [--purge]` |
| Firewall | `sudo ops/install/firewall.sh --connection <name> --activate --apply --yes` |
| Health report | `ops/doctor.sh` |
| Logs | `journalctl --user -u palmpcd`; audit `~/.local/share/palmpc/audit.jsonl` (rotated) |
| Reference client | `PYTHONPATH=ops/refclient python3 -m palmpc_ref ...` |
| App dev | `cd app && npm start`; `adb reverse tcp:8081 tcp:8081`; `npm run android` |
| App verify | `npm run verify` (typecheck + lint + Jest); Gradle JVM/instrumented tests |
| Merge fixtures on phone | `ops/tools/push_v2_fixtures.sh`; checklist `ops/docs/TEST-CHECKLIST.md` |
| Benchmarks | `ops/bench/run_iperf3.sh`; `ops/bench/transfer_bench.py`; report `ops/bench/REPORT.md` |
| Protocol vectors | `python3 protocol/vectors/verify.py` |

---

*This documentation is descriptive of the repository state as of the snapshot above. Normative
behaviour for the wire contract is always `protocol/SPEC.md`, `protocol/openapi.yaml` and
`protocol/SECURITY.md`.*
