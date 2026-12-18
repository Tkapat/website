# Radscope — Detailed Workflow

This document describes the complete runtime workflow of the Radscope radio-telescope
control application, from application boot through BLE provisioning, WebSocket
connection, target selection, coordinate math, tracking, hardware execution,
telemetry, and data logging. It is based directly on the current source code in
`src/`, `src-tauri/`, and the firmware sketch documented in `arduino_v2.md`.

> **Scope note:** This is documentation only. No code was modified.

---

## 1. System Overview

Radscope is a Tauri desktop application with a React + TypeScript + Vite frontend.
The frontend does all astronomy math and UI rendering, then sends target angles to
an ESP32-WROVER controller. The ESP32 owns motor step generation, persistence,
homing, limits, parking, and status telemetry.

```
┌─────────────────────────── Desktop App (Tauri + React) ───────────────────────────┐
│                                                                                   │
│  Login → App shell → ObjectCatalogue → astronomy/satellite math → normalizeTarget │
│        → espClient (WebSocket JSON)                              → CoordDisplay    │
│        ← espClient status telemetry ←                       → SkyMap3D (Three.js) │
│        BLE provisioning via bleClient                                            │
│        Data logger → CSV export                                                  │
└───────────────────────────────────┬───────────────────────────────────────────────┘
                                    │
                    BLE (provisioning) + WebSocket ws://<ip>:81 (control/telemetry)
                                    │
┌───────────────────────────────────▼───────────────────────────────────────────────┐
│ ESP32-WROVER (firmware described in arduino_v2.md)                                │
│  BLE GATT server "Telescope_Rig" ←→ Wi-Fi credentials (Preferences NVS, max 5)    │
│  WebSocket server on port 81, mDNS "radioscope.local"                             │
│  AccelStepper (Az pin 26/25, El pin 32/33) → DM542 drivers → NEMA 21 motors       │
│  Preferences persistence: position, home, limits, park, speed/accel, Wi-Fi list   │
└───────────────────────────────────────────────────────────────────────────────────┘
```

Hardware constants / configuration found in the code:

| Item | Value | Location |
|---|---|---|
| Observer latitude | `22.5601079` | `src/lib/solarTracker.ts`, `astronomyEngine.ts` |
| Observer longitude | `88.4873657` | `src/lib/solarTracker.ts`, `astronomyEngine.ts` |
| Satellite observer lat/lon/alt | `22.5546`, `88.4960`, `0.009 km` | `src/lib/satelliteTracker.ts` |
| Polaris RA / Dec | `37.95°` / `89.2641°` | `src/lib/solarTracker.ts` |
| Az stepping | `33.0847` steps/deg | `arduino_v2.md` |
| El stepping | `33.0847` steps/deg | `arduino_v2.md` |
| Default max speed / accel | `4000 Hz` / `800` | firmware + `MotorControlPanel.tsx` |
| Client track throttle | `100 ms` | `src/lib/espClient.ts` |
| Frontend tracking loop | `500 ms` | `src/App.tsx` |
| Firmware track command throttle | `2500 ms` (`SERVER_THROTTLE_MS`) | `arduino_v2.md` |
| Firmware status broadcast | `1000 ms` (`STATUS_INTERVAL_MS`) | `arduino_v2.md` |
| BLE device name | `Telescope_Rig` | `bleClient.ts`, firmware |
| BLE service UUID | `4fafc201-1fb5-459e-8fcc-c5c9c331914b` | `bleClient.ts`, firmware |
| BLE characteristics | List `...26a8`, Cmd `...26a9`, Status `...26aa` | `bleClient.ts`, firmware |
| WebSocket port | `81` | `espClient.ts`, firmware |
| mDNS hostname | `radioscope.local` | firmware / default UI address |

---

## 2. Application Boot & Authentication

1. `main.tsx` mounts `<App />`.
2. `App` initializes authentication from `sessionStorage.getItem('radscope_auth')`.
   If not authenticated, only `<Login />` is rendered.
3. `Login.tsx` compares the entered username/password against hardcoded
   credentials (`radscope` / `rad@1125`). On success it calls `onLogin`, which
   stores `radscope_auth = true` in `sessionStorage` and switches to the main UI.
4. On successful login, the main grid renders:
   - Header: app name, active tracking badge, ESP32 WebSocket connected indicator.
   - Left panel: `ObjectCatalogue` + `CoordDisplay` (computed position breakdown).
   - Center: `SkyMap3D` wrapped in `SkyMapErrorBoundary`.
   - Right panel: `MotorControlPanel` + `DataLoggerPanel`.
5. Persistent UI settings restored from `localStorage`:
   - `radioscope_selected_object` — last selected catalogue object id (default `sun`).
   - `radioscope_esp_address` — last ESP32 address (default `radioscope.local`).
   - `radioscope_jog_step` — default `1.0°`.
   - `radioscope_speed_hz` — default `4000`.
   - `radioscope_accel` — default `800`.
6. On app mount (`App` `useEffect`):
   - `initTleService()` is invoked to fetch/caches TLEs and schedule 6-hour refresh.
   - `espClient.onStatus` updates `espStatus` state/ref.
   - `espClient.onConnect` updates `espConnected`.
   - `refreshSkyBodies()` runs immediately and every 10 seconds, computing
     current Az/El for every body in `BODY_MAP` via `getAllBodiesNow()` and marking
     the selected one as `isTarget`.
7. `MotorControlPanel` also mounts and:
   - Subscribes to ESP status/connect/log events and keeps the last 50 comms logs.
   - Calls `espClient.connect(espIp)` using the stored address (default
     `radioscope.local`, port 81).

---

## 3. Connectivity Workflow

### 3.1 WebSocket client (`src/lib/espClient.ts`)

- Singleton `EspClient`.
- `connect(address, port = 81)`:
  - Clears any pending reconnect timer.
  - Detaches handlers from an existing socket and closes it if open/connecting.
  - Normalizes URL:
    - Starts with `ws://` / `wss://` → use as-is.
    - Contains `:` → prefix `ws://`.
    - Otherwise → `ws://<address>:81`.
- `setupWs()` attaches handlers:
  - `onopen`: sends `{"type":"get_status"}` and notifies listeners connected.
  - `onclose`: notifies disconnected and schedules reconnect after `4000 ms`.
  - `onerror`: logs a WebSocket error; reconnect handled by `onclose`.
  - `onmessage`: logs raw frame; parses JSON; if `type === "status"`,
    forwards to all status listeners.
- `send(obj)`: sends only when socket `readyState === OPEN`, logs TX frame.
- Command helpers:
  - `sendTrack(targetAz, targetEl, objectName)` — throttled to one message per
    `100 ms` using `CLIENT_THROTTLE_MS`.
  - `sendJog(deltaAz, deltaEl)`
  - `sendStop()`, `sendSetHome()`, `sendPark()`, `sendResume()`, `sendGetStatus()`
  - `setSpeed(speedHz, accel)`
  - `sendSetLimit(axis, limit)`
  - `sendSetPark()`, `sendHome()` (`go_home`)

### 3.2 BLE Wi-Fi provisioning (`src/lib/bleClient.ts`, `MotorControlPanel.tsx`)

The ESP32 boots into BLE mode and advertises as `Telescope_Rig` (per firmware
`setup()` always calls `startBle()`). If WebSocket is not connected, the right
panel shows **Setup via Bluetooth** when the browser supports Web Bluetooth.

Sequence:

1. User clicks **Setup via Bluetooth** (`handleBleConnect`).
   - `bleClient.connect()` calls `navigator.bluetooth.requestDevice({ filters:
     [{ name: 'Telescope_Rig' }], optionalServices: [SERVICE_UUID] })` inside the
     user gesture (popup-safe). The UI shows "Pairing..." via the callback after
     the device dialog completes.
2. Connects GATT, gets the primary service, obtains the three characteristics:
   - `WIFI_LIST_UUID` — network list notifications (JSON `{networks:[{ssid}], last}`).
   - `WIFI_CMD_UUID` — write commands.
   - `WIFI_STATUS_UUID` — status notifications (`BLE_READY`, `CONNECTING:<ssid>`,
     `CONNECTED:<ip>`, `FAILED:<ssid>`, `ADDED:<ssid>`, `FORGOTTEN:<ssid>`,
     `ERROR:<msg>`).
3. Starts notifications on list and status characteristics.
4. Sends `GET_LIST` to request saved networks.
5. UI shows saved networks (max 5) with Connect / Forget buttons, plus an
   "Add Network" form.
   - Add → `ADD:<ssid>,<password>` → firmware updates/inserts network in NVS and
     notifies `ADDED:<ssid>` plus refreshed list.
   - Connect → `CONNECT:<ssid>` → firmware sets `CONNECTING:<ssid>`, tries Wi-Fi
     for up to 20 × 500 ms (10 s), sets mDNS `radioscope.local`, starts WebSocket
     server on port 81, and sends `CONNECTED:<ip>`. On failure it sends
     `FAILED:<ssid>` and disconnects Wi-Fi.
   - Forget → `FORGET:<ssid>` → firmware removes it, notifies `FORGOTTEN:<ssid>`
     and updated list.
6. On `CONNECTED:<ip>`, `MotorControlPanel`:
   - Stores IP in state and `localStorage` (`radioscope_esp_address`).
   - Waits `1500 ms` for the ESP32 WebSocket server to start.
   - Calls `espClient.connect(ip)` and closes the BLE setup UI.
7. BLE connection state changes update `bleConnected`; disconnection closes the
   BLE setup panel and clears BLE status.
8. Manual WebSocket address entry in the connection card commits on blur/Enter
   (or Connect button), persists to localStorage, and reconnects.

### 3.3 ESP32 firmware boot and connection behavior

From `arduino_v2.md`:

- `setup()`:
  1. Starts serial at 115200 and prints banner.
  2. Opens Preferences namespace `"telescope"`.
  3. `loadPositionFromEEPROM()` restores motor positions (steps), `homeSet`,
     `homeAz`, `homeEl`, limits, park position, speed/accel. Sets
     `limitsSet` if any limit is non-default and `positionKnown` if home was set.
  4. `loadSavedNetworks()` restores up to 5 Wi-Fi credentials and `lastConnectedSsid`.
  5. Always calls `startBle()` which initializes BLE `Telescope_Rig`, service and
     characteristics, starts advertising, sets `bleSetupMode = true`, sends
     `BLE_READY`.
- `loop()`:
  - While `bleSetupMode`: just delays 20 ms; BLE callbacks handle commands.
  - Once Wi-Fi connected and `bleSetupMode = false`:
    - Calls `webSocket.loop()`.
    - Calls `stepperAz.run()` and `stepperEl.run()` to step motors.
    - When motion stops (`wasMoving && !isMoving`): saves position to EEPROM,
      sends status, and if `trackState == 3` (parking) resets to `0`.
    - Sends status broadcast every 1000 ms.
- On WebSocket client disconnect (`WStype_DISCONNECTED`):
  - Firmware drops Wi-Fi (`WiFi.disconnect(true)`) and sets `bleSetupMode = true`
    so it falls back to BLE mode. (Matches the idea that refreshing the app
    drops the WebSocket and the controller returns to BLE provisioning.)
- On WebSocket client connect (`WStype_CONNECTED`): sends an immediate status.
- Note: Unlike the older `workflow.md` summary that says BLE is shut down after
  Wi-Fi connects, the v2 firmware keeps BLE running after connecting (comment in
  `attemptWifiConnect` states it deliberately leaves BLE active for reconfiguration;
  `bleSetupMode` is set false so the main loop runs WebSocket/motor code).

---

## 4. Target Catalogue & Selection

`ObjectCatalogue.tsx` defines `CATALOGUE`:

| ID | Name | Type | Notes |
|---|---|---|---|
| `sun` | Sun | `solar` | Solar tracker, Polaris referenced |
| `moon` | Moon | `moon` | astronomy-engine body `Moon` (selected by `body || id`) |
| `mercury` … `neptune` | Planets | `planet` | `astronomyEngineBody` set |
| `galileo` | Galileo MEO | `satellite` | constellation source `galileo` |
| `glonass` | GLONASS MEO | `satellite` | constellation source `glonass` |
| `custom` | Custom RA/Dec | `custom` | User enters RA° and Dec° |

Selection flow (`App.tsx` `useEffect` on `selectedObject.id`):

1. Calls `stopTracking()` (stops interval, clears trail, sends `stop` if tracking).
2. Resets tracking offsets (`trackOffsetAz/El = 0`).
3. Persists selection to `localStorage`.
4. Builds preview sky path:
   - If `astronomyEngineBody` exists: `getBodyPath(bodyId)` samples 8 hours every
     10 minutes via `astro-engine` alt/az.
   - If type `solar`: manual 48-point path, each 10 minutes over 8 hours using
     `calculateSunPosition(t)` (true-north az/el).
   - Otherwise: no target path.
5. For satellite constellation modes (`isSatelliteMode` + `constellationSource`):
   - Calls `setConstellationSource(source)` which switches TLE source and triggers
     a fetch.
   - After 500 ms, reads cached TLE names into `availableSatellites` for the
     sub-list.
6. `handleObjectSelect` resets `selectedSatelliteName`; selecting a satellite in
   the sub-list updates `selectedSatelliteName`.

Catalogue also has a search filter over name/description/type.

---

## 5. Astronomy & Coordinate Math

### 5.1 Solar position (`src/lib/solarTracker.ts`)

- `julianDate(date)` = `ms / 86400000 + 2440587.5`.
- `gmstDeg(jd)` uses standard GMST polynomial; normalizes to `[0,360)`.
- `equatorialToHorizontal(ra, dec, lst, lat)`:
  - Hour angle `HA = norm360(lst - ra)`.
  - Altitude from standard spherical formula.
  - Azimuth from `acos` cosine rule with `sin(HA) > 0 → az = 360 - az`.
- `getPolarisAzimuth(date)` computes LST `= gmst + OBSERVER_LON`, converts
  `POLARIS_RA/DEC` to horizontal and returns true-north azimuth.
- `calculateSunPosition(date)`:
  - Computes solar mean longitude `L0`, mean anomaly `M`, equation of center `C`,
    true longitude, apparent longitude with nutation correction, mean/corrected
    obliquity.
  - Derives RA and Dec.
  - Computes LST, HA, altitude, and azimuth (same `sin(HA)` convention).
  - Returns true-sky `{ targetAz, targetEl }` (comment says App converts to motor
    coordinates).

### 5.2 Solar-system bodies & custom RA/Dec (`src/lib/astronomyEngine.ts`)

- `observer = Astronomy.Observer(22.5601079, 88.4873657, 0)`.
- `BODY_MAP` maps lowercase planet ids to capitalized names, including `sun`/`moon`.
- `getBodyAltAz(bodyId, date)`:
  - `Astronomy.Equator(body, d, observer, true, true)` → RA (hours) and Dec.
  - `Astronomy.Horizon(d, observer, eq.ra, eq.dec, 'normal')` → azimuth (true
    north) / altitude.
  - Returns `{ targetAz, targetEl, raDeg: eq.ra * 15, decDeg: eq.dec }`.
- `getCustomRaDecAltAz(raDeg, decDeg, date)`:
  - Converts RA degrees to hours (`raDeg / 15`), calls `Astronomy.Horizon`,
    returns alt/az plus original RA/Dec.
- `getBodyPath(...)` samples alt/az over duration/step.
- `getAllBodiesNow()` returns current alt/az for all mapped bodies (used by the
  3D sky map).
- `getMotorRaDec(motorAz, motorEl, homeAz, date)` converts motor-frame coordinates
  back to true sky:
  - `trueAz = norm360(motorAz + PolarisAz - homeAz)`.
  - Solves spherical trig for Dec and hour angle, computes LST from
    `Astronomy.SiderealTime`, derives RA. (Helper not currently called elsewhere in
    App, but available for motor→sky display/verification.)

### 5.3 Satellites (`src/lib/tleService.ts`, `src/lib/satelliteTracker.ts`)

- TLE sources:
  - Galileo: `https://celestrak.org/NORAD/elements/gp.php?GROUP=galileo&FORMAT=tle`
  - GLONASS: `https://celestrak.org/NORAD/elements/gp.php?GROUP=glo-ops&FORMAT=tle`
- `parseTleText`: scans lines for 3-line records (name, line1 starts `1 `, line2
  starts `2 `).
- `initTleService`: fetch once immediately, schedule periodic refresh every 6 hours,
  idempotent. `isTleStale` reports cache older than 6 hours.
- `setConstellationSource(src)`: switches source and fire-and-forget fetch.
- `getActiveSatellite(name?)`:
  - If name provided: case-insensitive substring match.
  - Else: computes current position for every cached TLE and picks highest
    elevation satellite (falling back to first cached TLE).
- `calculateSatellitePosition(tle, date)`:
  - `twoline2satrec` + `propagate`.
  - On propagation failure returns last good position or `{0,0}`.
  - Converts ECI→ECF using `gstime`, builds observer geodetic, computes
    `ecfToLookAngles`, returns normalized azimuth `[0,360)` and elevation in degrees.
  - Caches last good position.

---

## 6. Motor Frame Transformation

For every object except manual (which is not implemented as a selectable mode in
the current catalogue), the App converts true-sky Az/El into the mount's motor
azimuth frame:

```
homeAz    = espStatusRef.current?.homeAz ?? 0.0
polarisAz = getPolarisAzimuth(now)
rawAz, rawEl = true-sky coordinates from the selected object's engine
motorAz = normalizeAz(rawAz - polarisAz + homeAz)
motorEl = rawEl
```

`normalizeAz(x) = ((x % 360) + 360) % 360`.

This means:
- Polaris reference removes the sky's apparent azimuth of Polaris so the mount's
  zero reference is celestial north/Polaris-aligned.
- `homeAz` (currently set by firmware to `0.0` when `set_home` is received) shifts
  the motor frame to the mechanical home alignment.
- Manual in-tracking jog offsets are added afterward:
  `motorAz += trackOffsetAz`, `motorEl += trackOffsetEl`.

The App also records:
- `reqAngleAz = motorAz` (after Polaris + home, **before** manual offsets) and
  `reqAngleEl = rawEl ?? motorEl`, used for the error/delta log math.
- `rawAz`, `rawEl`, `raDeg`, `decDeg`, `mode`, `objectName`, `timestamp` in the
  `TargetCoordinates` payload for display/logging.

Tracking mode mapping (`getTrackingMode`):
`solar→solar`, `planet→planet`, `moon→moon`, `satellite→satellite`,
`custom→custom_radec`, default `manual`.

---

## 7. Hardware Normalization: `normalizeTarget`

Before sending the final target to the ESP32, `normalizeTarget(motorAz, motorEl,
status)` performs safety/efficiency transforms using the latest `EspStatus`:

1. **Zenith flip** — If `status` exists, `status.limitsSet` is true, `maxEl` is
   defined, and `finalEl > maxEl`:
   - `finalAz = (finalAz + 180) % 360`
   - `finalEl = 180 - finalEl`
   This flips the mount through zenith when the requested elevation exceeds the
   configured maximum.
2. **Shortest path unwrapping** — Using current reported physical azimuth
   (`status.az ?? 0`):
   - `diff = (finalAz - currentAz) % 360`
   - If `diff > 180`, subtract 360; if `diff <= -180`, add 360.
   - `finalAz = currentAz + diff`
   Result: finalAz is within ±180° of current physical azimuth and may be outside
   `[0,360)` (negative or >360), allowing the firmware to rotate the short way
   instead of wrapping cables.
3. **Boundary deflection** — If limits are set and `minAz`/`maxAz` are defined:
   - If `finalAz < minAz` and `finalAz + 360 <= maxAz`, set `finalAz += 360`.
   - Else if `finalAz > maxAz` and `finalAz - 360 >= minAz`, set `finalAz -= 360`.
   This picks the equivalent angle within the allowed azimuth range when possible.

The final `{ finalAz, finalEl }` is placed into the `TargetCoordinates` payload
and sent via `espClient.sendTrack(finalAz, finalEl, selectedObject.name)`.

Note: The firmware independently clamps `targetAz` to `[minAz,maxAz]` and
`targetEl` to `[minEl,maxEl]` before `moveTo`.

---

## 8. Display Computation When Idle

While not tracking, a separate `useEffect` computes display coordinates:

- Runs `updateDisplay()` immediately and every `1000 ms`.
- Uses the same per-object math (sun, planet/moon, satellite, custom), including
  Polaris + `homeAz` transform and `normalizeTarget`.
- Populates `coords` state (without `trackOffsetAz/El` fields in this branch).
- `CoordDisplay` renders:
  1. **Actual (True North)** — raw Az/El and RA/Dec.
  2. **Wrt Polaris** — `norm360(rawAz - PolarisAz(timestamp))` and El.
  3. **Required angle (w/ Offset)** — `(relativeAz + homeAz)` and El.
  4. **Current Position** — relative Az + `homeAz` + `trackOffsetAz`, El +
     `trackOffsetEl` (note: display uses `homeAz ?? 36.0` default in this block,
     while other computations use `0.0`).
  5. **Error (Manual Adjustment)** — current `trackOffsetAz` / `trackOffsetEl`.
- Shows mode badge, computed timestamp, and TLE freshness badge in satellite mode.

---

## 9. Tracking Loop

### 9.1 Start tracking

`MotorControlPanel` enables **Start Tracking** only when `espStatus.homeSet` is
true. `startTracking()` in `App.tsx`:

1. Guards: if `espStatus && !espStatus.homeSet`, returns.
2. Clears any existing tracking interval.
3. Sets `isTracking = true`.
4. Immediately calls `computeAndSend()` once.
5. Starts `setInterval(computeAndSend, 500 ms)`.

`computeAndSend()` re-runs the full pipeline each tick:
- Computes current true-sky coordinates for selected object.
- Applies Polaris/home transform → motor coordinates.
- Adds `trackOffsetAz/El`.
- Runs `normalizeTarget` with latest status.
- Builds payload with `targetAz=finalAz`, `targetEl=finalEl`, `reqAngleAz/El`,
  offsets, raw values, RA/Dec, mode, object name, timestamp.
- Updates `coords` state.
- Sends `espClient.sendTrack(finalAz, finalEl, selectedObject.name)` (client-side
  throttle `100 ms`, so every 500 ms tick sends).
- Appends raw sky coordinate point to `trackedTrail` (dedup when movement is
  `< 0.05°` in both axes, cap 2000 points) for the 3D sky map trail.

### 9.2 Tracking offsets & jog during tracking

- Jog buttons on the D-pad call `sendJog(dAz, dEl)`.
  - If app is tracking and `onJogOffset` exists: `handleJogOffset` adds delta to
    `trackOffsetAz/El` state (permanent adjustment while tracking) and does **not**
    send a hardware `jog` command.
  - A `useEffect` on `[trackOffsetAz, trackOffsetEl, isTracking]` immediately calls
    `computeAndSend()` when tracking, so the adjusted target is sent right away.
  - If not tracking: sends hardware `jog` command to ESP32.
- Jog step options: `0.1, 0.5, 1, 5, 10` degrees (persisted).
- D-pad semantics: ↑ El+, ↓ El−, ← Az−, → Az+.

### 9.3 Stop / pause / resume

- `stopTracking()` sets `isTracking=false`, clears trail, clears interval; if it
  was tracking, sends `{"type":"stop"}`.
- Pause button calls `onStopTracking()` then `espClient.sendStop()` (duplicate
  stop from `stopTracking` path if active).
- Resume button is shown when firmware reports `trackState === 2` (paused); it
  sends `{"type":"resume"}` and calls `onStartTracking()`.
- Changing selected object also calls `stopTracking()`.

### 9.4 ESP32 handling of track/jog

In firmware `webSocketEvent` `WStype_TEXT`:

- `track`:
  - Only accepted if `trackState == 0 || trackState == 1` (idle/active); sets
    `trackState = 1`.
  - Server throttles updates to `SERVER_THROTTLE_MS = 2500 ms`.
  - Clamps target Az/El to configured limits.
  - `stepperAz.moveTo(azDegToSteps(tAz))`, `stepperEl.moveTo(elDegToSteps(tEl))`.
- `jog`:
  - Only accepted if `trackState != 1 && trackState != 3` (not active tracking or
    parking).
  - Adds delta to current position degrees, clamps to limits, calls `moveTo`.
- `stop`:
  - `stepper.stop()` on both axes, sets `trackState = (trackState == 1) ? 2 : 0`
    (active→paused, otherwise idle), sends status.
- `resume`: if `trackState == 2`, sets `trackState = 1`, sends status.
- `set_home`:
  - Zeroes current position to Az 0° steps and El `22.55°` steps, sets
    `homeAz = 0`, `homeEl = 22.55`, `homeSet = true`, `positionKnown = true`,
    saves EEPROM, sends status.
- `go_home`:
  - Sets `trackState = 1`, `homeSet = true`, `positionKnown = true`, moves to
    `0°` Az and `homeEl` (22.55°), sends status.
- `set_limit`:
  - Reads current physical Az/El and stores it as min or max for the chosen axis,
    sets `limitsSet = true`, saves EEPROM, sends status.
- `set_park`:
  - Stores current physical Az/El as `parkAz/parkEl`, saves EEPROM, sends status.
- `park`:
  - Sets `trackState = 3`, moves to park Az/El, sends status. On motion end in
    loop, saves EEPROM, sends status, resets `trackState` to 0.
- `set_speed`:
  - Sets `maxSpeedHz` and `acceleration`, updates both steppers' max speed/accel,
    persists to Preferences. (No status response in firmware handler.)
- `get_status`:
  - Sends current status to requesting client.

Motor stepping in firmware:
- `azDegToSteps(deg) = round(deg * 33.0847)`, same for El.
- `azStepsToDeg(steps) = steps / 33.0847`.
- Pins: Az STEP 26 / DIR 25; El STEP 32 / DIR 33; `AccelStepper::DRIVER`.
- `stepper.run()` called every loop iteration drives pulses (DM542 drivers drive
  NEMA 21 motors through worm gearboxes).

---

## 10. Homing / Polaris Alignment Workflow

1. UI Live Position card shows a warning when `homeSet` is false:
   "Point dish at Polaris and set home".
2. User manually jogs dish to point at Polaris (D-pad sends hardware `jog` when
   not tracking).
3. In **Polaris Alignment** card, user clicks **Set Home Position (Polaris)**.
   UI shows instruction and Confirm/Cancel.
4. Confirm calls `espClient.sendSetHome()` → firmware `set_home` resets position
   to Az 0°, El 22.55°, sets `homeSet=true`, `positionKnown=true`, saves EEPROM
   and broadcasts status.
5. Once `homeSet` is true, Start Tracking is enabled. Status displays
   `homeAz/homeEl`.

---

## 11. Limits, Park, Motor Settings

From `MotorControlPanel`:

- **Hardware Limits & Park** (collapsible):
  - Jog to desired position, then click Set Az Min / Az Max / El Min / El Max →
    sends `set_limit` with axis/limit; firmware captures current angles and saves.
  - Set Current Position as Park → sends `set_park`; firmware persists current
    position. UI shows current `parkAz/parkEl`.
- **Park button**: first click arms confirmation ("Confirm park?"), second click
  calls `onStopTracking()` and `espClient.sendPark()`.
- **Go Home**: shown if `homeSet && !isAppTracking`; sends `go_home` and stops
  app tracking.
- **Motor Settings** (collapsible):
  - Speed slider 500–8000 Hz, default 4000.
  - Acceleration slider 100–2000, default 800.
  - Apply Settings → sends `set_speed` and persists in localStorage.
- **Saved position**: shows `savedAz/savedEl` from status.
- **Comms Log** (collapsible): shows last 50 TX/RX frames with timestamps.

---

## 12. Telemetry Loop & Status Handling

ESP32 status payload (`sendStatus`) includes:

```json
{
  "type": "status",
  "az": 0.0, "el": 0.0,
  "homeAz": 0.0, "homeEl": 22.55, "homeSet": false,
  "savedAz": 0.0, "savedEl": 0.0,
  "positionKnown": false,
  "trackState": 0,
  "azMoving": false, "elMoving": false,
  "azSteps": 0, "elSteps": 0,
  "trackUpdateMs": 2500,
  "ip": "...",
  "minAz": ..., "maxAz": ..., "minEl": ..., "maxEl": ...,
  "parkAz": 0.0, "parkEl": 90.0,
  "limitsSet": false
}
```

- Sent on WS connect, on `get_status`, after commands like `set_limit`,
  `set_park`, `park`, `stop`, `set_home`, `go_home`, `resume`, when motion stops,
  and broadcast every 1000 ms while running.
- `az/el` are computed from `stepper.currentPosition()` converted back to degrees
  (motor-frame degrees).
- Frontend receives via `espClient.onStatus`:
  - `App` stores in `espStatus` state and `espStatusRef` (used synchronously in
    `computeAndSend` / `normalizeTarget`).
  - `MotorControlPanel` renders live Az/El, track state labels
    (`0 Idle`, `1 Active`, `2 Paused`, `3 Parking`), moving indicators, home
    warning, limits/park/saved positions.
- Connection loss triggers `espClient` auto-reconnect every 4 s; firmware drops
  Wi-Fi and returns to BLE provisioning mode on socket disconnect.

---

## 13. Data Logging & CSV Export

From `App.tsx` + `DataLoggerPanel.tsx`:

- Toggle "Enable Auto-Logging" and configure interval (value + secs/mins;
  converted to seconds and stored as `logIntervalSecs`, default 1 s).
- Logging only runs when `isTracking && isLoggingEnabled`.
- On each interval tick:
  - Reads latest `coords` and `esp` from `latestDataRef`.
  - Requires both non-null.
  - Values:
    - `actualAz = coords.rawAz ?? coords.targetAz`
    - `actualEl = coords.rawEl ?? coords.targetEl`
    - `reqAngleAz = coords.reqAngleAz ?? coords.targetAz`
    - `reqAngleEl = coords.reqAngleEl ?? coords.targetEl`
    - `offsetAz = coords.trackOffsetAz ?? 0`
    - `offsetEl = coords.trackOffsetEl ?? 0`
    - `motorAz = coords.targetAz` (final sent target after shortest-path/normalization)
    - `motorEl = coords.targetEl`
  - Delta calculation (done before shortest-path wrap to avoid ±360 errors):
    - `deltaAz = reqAngleAz - actualAz + offsetAz`
    - `deltaEl = reqAngleEl - actualEl + offsetEl`
- Each entry stores date/time, target name, actual Az/El, required angle Az/El,
  motor Az/El, delta Az/El (strings formatted to 4 decimals).
- UI shows count and RECORDING/PAUSED badge.
- **Download CSV** builds header:
  `Date, Time, Target, Actual Az, Required angle (Az), Motor Az, Delta Az, Actual El, Required angle (El), Motor El, Delta El`
  and triggers a browser download named
  `radscope_log_<ISO timestamp with : and . replaced by ->.csv`.
- **Clear** empties logs.

---

## 14. 3D Sky Map

`SkyMap3D.tsx`:

- Three.js scene with ground disk, horizon ring, dome shell, dome wireframe,
  altitude rings at 30° and 60°, cardinal lines/labels (N/E/S/W), zenith dot,
  observer marker, star field.
- `azElToVec3(az, el, r)` maps Az/El to dome coordinates:
  `phi=(90-el)`, `theta=(az-90)`, x/y/z spherical conversion.
- Renders sky bodies from `App`'s 10-second refresh (`skyBodies`), target path
  (`targetPath` computed on selection), and tracked trail (`trackedTrail` from
  tracking ticks).
- Supports orbit/drag camera controls, hover raycasting tooltip, and
  fullscreen toggle (fullscreen hides side panels in App grid).
- Wrapped in error boundary that shows retry UI if Three.js rendering fails.

---

## 15. Complete End-to-End Scenario

1. App starts; user logs in.
2. TLE service fetches Galileo TLEs in background (6-hour refresh loop).
3. UI tries `ws://radioscope.local:81` automatically.
4. If ESP32 isn't reachable:
   - ESP32 is in BLE setup mode advertising `Telescope_Rig`.
   - User clicks Setup via Bluetooth, pairs, ESP32 sends saved network list.
   - User adds/selects network → ESP32 connects, starts mDNS and WebSocket server
     on 81, sends `CONNECTED:<ip>` over BLE.
   - App waits 1.5 s, connects WebSocket to received IP, sends `get_status`.
5. ESP32 responds with status; UI shows live position, home status, limits.
6. User selects **Sun** from catalogue → App computes path preview, raw Az/El
   updates every 1 s in idle display mode.
7. User jogs dish until pointing at Polaris → clicks Set Home Position → confirms
   → ESP32 resets coordinates to Az 0°, El 22.55°, sets `homeSet=true`, persists.
8. User clicks Start Tracking:
   - Every 500 ms App computes true-sky Az/El → subtracts Polaris Az → adds
     homeAz → adds manual offsets → runs zenith flip/shortest-path/boundary
     normalization → sends `track` JSON (subject to 100 ms client throttle).
   - ESP32 throttles track execution to 2500 ms, clamps to limits, converts
     degrees to steps (`×33.0847`), drives AccelStepper → DM542 → NEMA 21 motors.
   - ESP32 broadcasts status every 1 s (and on state changes). App updates live
     position and UI deltas.
   - If user jogs while tracking, offsets accumulate in App and adjusted target is
     sent immediately; dish moves via track command rather than raw jog.
   - Optional data logging records rows at configured interval; user exports CSV.
9. User stops/pauses tracking (`stop` command → `trackState` becomes 2), can
   resume, park (`park` to saved park position), go home (`go_home`), or change
   limits/park/speed/accel via settings panels.
10. If WebSocket drops (app refresh/close/network), ESP32 drops Wi-Fi and returns
    to BLE mode; app retries WebSocket every 4 s or user re-provisions via BLE.

---

## 16. Protocol Reference

### 16.1 Frontend → ESP32 WebSocket JSON commands

| Type | Payload fields | Purpose |
|---|---|---|
| `track` | `targetAz`, `targetEl`, `objectName`, `timestamp` | Point motors to normalized target |
| `jog` | `deltaAz`, `deltaEl` | Relative hardware move (only when not tracking/parking) |
| `stop` | — | Stop steppers; active→paused, else idle |
| `set_home` | — | Zero position at Polaris (Az 0, El 22.55), homeSet=true |
| `park` | — | Move to stored park position (`trackState=3` until done) |
| `resume` | — | Paused→active |
| `go_home` | — | Move to home position (Az 0, El homeEl=22.55) |
| `get_status` | — | Request status frame |
| `set_speed` | `speedHz`, `accel` | Update and persist motor speed/acceleration |
| `set_limit` | `axis` (`az`/`el`), `limit` (`min`/`max`) | Capture current angle as limit |
| `set_park` | — | Capture current angle as park position |

### 16.2 ESP32 → Frontend WebSocket status fields

`type`, `az`, `el`, `homeAz`, `homeEl`, `homeSet`, `savedAz`, `savedEl`,
`positionKnown`, `trackState`, `azMoving`, `elMoving`, `azSteps`, `elSteps`,
`trackUpdateMs`, `ip`, optional limits (`minAz/maxAz/minEl/maxEl` when within
±900), `parkAz`, `parkEl`, `limitsSet`.

### 16.3 BLE protocol

- Device name: `Telescope_Rig`.
- Service: `4fafc201-1fb5-459e-8fcc-c5c9c331914b`.
- Commands written to `beb5483e-36e1-4688-b7f5-ea07361b26a9`:
  - `GET_LIST`
  - `ADD:<ssid>,<password>`
  - `CONNECT:<ssid>`
  - `FORGET:<ssid>`
- Network list notifications on `...26a8`: JSON `{"networks":[{"ssid":"..."}],"last":"..."}`.
- Status notifications on `...26aa`: `BLE_READY`, `CONNECTING:<ssid>`,
  `CONNECTED:<ip>`, `FAILED:<ssid>`, `ADDED:<ssid>`, `FORGOTTEN:<ssid>`,
  `ERROR:<message>`.

---

## 17. File Map

| Path | Responsibility |
|---|---|
| `src/main.tsx` | React entry point |
| `src/App.tsx` | Global state, auth gate, object-selection effects, tracking loop (`computeAndSend`, `startTracking`, `stopTracking`), `normalizeTarget`, jog offsets, idle display computation, data logger, CSV export, layout |
| `src/types/telescope.ts` | Shared TS types: catalogue object, coordinates, ESP status/commands, logs |
| `src/lib/solarTracker.ts` | Constants, solar position math, Polaris azimuth, sidereal/horizontal transforms |
| `src/lib/astronomyEngine.ts` | astronomy-engine wrapper (bodies, custom RA/Dec, paths, all bodies, motor→RA/Dec) |
| `src/lib/satelliteTracker.ts` | TLE propagation and look angles via satellite.js |
| `src/lib/tleService.ts` | CelesTrak TLE fetch/parse/cache/refresh, constellation source switching |
| `src/lib/espClient.ts` | WebSocket client, throttling, reconnection, command senders, event listeners |
| `src/lib/bleClient.ts` | Web Bluetooth GATT provisioning client |
| `src/components/ObjectCatalogue.tsx` | Catalogue data, search, satellite list, custom RA/Dec inputs |
| `src/components/CoordDisplay.tsx` | 5-step coordinate breakdown, offset display, mode/TLE badges |
| `src/components/MotorControlPanel.tsx` | WS connection UI, BLE setup UI, live position, jog D-pad, Polaris home setup, tracking controls, limits/park, motor settings, comms log |
| `src/components/DataLoggerPanel.tsx` | Logging toggle/interval/count/status, CSV download, clear |
| `src/components/SkyMap3D.tsx` | Three.js dome rendering of bodies, target path, tracked trail |
| `src/components/Login.tsx` | Local credential gate |
| `src/styles/theme.ts`, `src/styles/cosmic.css` | Visual theme/styles |
| `src-tauri/src/lib.rs`, `main.rs` | Minimal Tauri v2 Rust shell |
| `src-tauri/tauri.conf.json` | Tauri app config (1400×900 window, dev URL 5173, build to `dist`, product "Radioscope") |
| `arduino_v2.md` | ESP32 firmware source (BLE + WebSocket + steppers + NVS persistence) — current firmware design |
| `arduino.md` | Earlier firmware revision reference |
| `server.md` | Local Python WebSocket simulator (port 8181) for testing frontend without hardware |
| `workflow.md` | Original high-level workflow summary |
| `detailed_workflow.md` | This detailed workflow document |
| `README.md` | Project overview, stack, and build instructions |

---

## 18. Build / Run Commands (from package.json & README)

```bash
pnpm install        # install dependencies
pnpm dev            # start Vite dev server only
pnpm tauri dev      # run Tauri desktop app in development
pnpm build          # tsc && vite build
pnpm tauri build    # package standalone production app
```

Local simulator (`server.md`) listens on `ws://localhost:8181`; enter
`localhost:8181` in the app's connection field to test UI/commands without ESP32.
