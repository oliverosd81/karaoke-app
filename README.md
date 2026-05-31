# 🎤 Karaoke onFire

> A real-time karaoke experience powered by Spotify — built for Fire TV with a mobile companion web app.

![Version](https://img.shields.io/badge/version-1.0.12-brightgreen)
![React Native](https://img.shields.io/badge/React%20Native-TVOS-blue)
![Node.js](https://img.shields.io/badge/Node.js-v20-green)
![Spotify](https://img.shields.io/badge/Spotify-Connect%20API-1db954)

---

## Overview

**Karaoke onFire** is a full-stack karaoke application designed to run on Amazon Fire TV. It integrates with the Spotify API to search, queue, and play music, while displaying synchronized lyrics in real time on the TV screen.

Guests join the session by scanning a QR code displayed on the TV. From their mobile browser, they can search for songs and add them to the queue — no app install required. Playback controls remain exclusively on the Fire TV.

---

## Production

| Component | URL | Hosting |
|---|---|---|
| Mobile web app | https://karaoke-onfire.danidev.eu | Netlify |
| Backend (REST + Socket.io) | https://api.karaoke-onfire.danidev.eu | Render Free (region `frankfurt`) |
| TV app | Signed APK installed via `adb` on Fire TV | — |

### Environment variables

**Backend** (`backend/.env` locally, Render environment variables in production):

| Variable | Required | Example |
|---|---|---|
| `PORT` | optional | `3001` (Render injects its own) |
| `SPOTIFY_CLIENT_ID` | yes | from Spotify Developer Dashboard |
| `SPOTIFY_CLIENT_SECRET` | yes | from Spotify Developer Dashboard |
| `SPOTIFY_REDIRECT_URI` | yes | `mykaraokeapp://callback` |
| `ALLOWED_ORIGINS` | yes | `https://karaoke-onfire.danidev.eu` |
| `SESSION_SECRET` | yes (prod) | shared secret — must match the TV build (see [Security](#security)) |

**Web mobile** (`web-mobile/.env` locally, Netlify env in production):

| Variable | Required | Example |
|---|---|---|
| `VITE_BACKEND_URL` | yes | `https://api.karaoke-onfire.danidev.eu` |

> The web app does **not** take the session secret as an env var — it receives it from the QR URL (`?s=...`) and persists it in `localStorage`.

**TV app** (`tvapp/.env` for SPOTIFY_CLIENT_ID and SESSION_SECRET; backend/web URLs hardcoded in `tvapp/src/utils/constants.js` and `tvapp/src/screens/IdleScreen.jsx`):

| Variable | Required | Example |
|---|---|---|
| `SPOTIFY_CLIENT_ID` | yes | from Spotify Developer Dashboard |
| `SESSION_SECRET` | yes (prod) | must match the backend's `SESSION_SECRET` (see [Security](#security)) |

### Deploy

- **Backend (Render Free)**: connect this repo at [render.com](https://render.com); Render auto-detects `render.yaml` and creates the service. Fill the secret env vars (`SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SESSION_SECRET`) in the dashboard. Then Settings → Custom Domains → add `api.karaoke-onfire.danidev.eu` and copy the CNAME target into your `danidev.eu` DNS. **Note**: free tier sleeps after 15min of inactivity — first request after sleep takes ~30-50s to wake up.
- **Web mobile (Netlify)**: Add a new site from GitHub, `netlify.toml` (committed) handles build settings, set `VITE_BACKEND_URL` env var, add custom domain `karaoke-onfire.danidev.eu` with CNAME to `<site>.netlify.app`.
- **TV app (APK)**: set `SESSION_SECRET` in `tvapp/.env` (must match the backend). Generate release keystore with `keytool` (outside the repo), add credentials to `~/.gradle/gradle.properties` (`KARAOKE_UPLOAD_STORE_FILE`, `KARAOKE_UPLOAD_KEY_ALIAS`, `KARAOKE_UPLOAD_STORE_PASSWORD`, `KARAOKE_UPLOAD_KEY_PASSWORD`), then `cd tvapp/android && ./gradlew assembleRelease` and `adb install app/build/outputs/apk/release/app-release.apk`.

### Security

The backend is publicly reachable, so every surface (HTTP and Socket.io) is authenticated with a shared **session secret** (`SESSION_SECRET`). **Status: deployed and enforced** — verified against production on 2026-05-31 (`/spotify/*` returns `401` without the header, and socket handshakes without a valid secret are rejected with `unauthorized`).

- The **backend** requires the `x-session-secret` header on all `/spotify/*` routes and the secret in `handshake.auth.secret` for every socket connection. `play_with_countdown` additionally checks that the caller is the registered TV (`socket.id === connectedClients.tv`).
- The **TV app** carries the secret in its build (`tvapp/.env`) and sends it on every request. It also embeds the secret in the QR code (`?s=...`).
- **Guests** receive the secret by scanning the QR; the web app persists it in `localStorage`. Anyone who never saw the QR cannot use the API.
- The backend is **fail-open** only when `SESSION_SECRET` is unset (the mechanism that enabled the original phased rollout). In production the env var is set, so enforcement is active.

> ⚠️ **Phased rollout (for reference / re-deploys)** — setting `SESSION_SECRET` on Render is what *activates* enforcement, so do it last. This rollout is already complete in production; the order matters only if you ever redeploy from scratch:
> 1. Deploy the backend (no env var yet → fail-open).
> 2. Rebuild + reinstall the TV APK with `SESSION_SECRET`.
> 3. Deploy the web app.
> 4. Set `SESSION_SECRET` on Render — **identical** to the value baked into the TV build.
>
> The TV's `SESSION_SECRET` and Render's must match exactly. Changing it requires rebuilding the TV APK.

---

## Architecture

The project is structured as a **monorepo** with three independent packages:

```
karaoke-app/
├── tv-app/          → React Native (Fire TV) — main display + controls
├── backend/         → Node.js + Express + Socket.io — real-time hub
└── web-mobile/      → React + Vite — mobile companion web app
```

### Communication flow

```
Fire TV App  ←──WebSocket──→  Backend Server  ←──WebSocket──→  Mobile Web
                                    │
                              Spotify Web API
                              LRCLIB API
```

- The **Fire TV app** registers as `tv` role and receives all real-time events
- The **mobile web app** registers as `user` role — search and queue only
- The **backend** acts as the central hub: manages the queue, proxies Spotify API calls, polls playback state, and broadcasts events to all connected clients

---

## Features

### TV App (Fire TV)
- Spotify OAuth authentication via WebView
- Real-time synchronized lyrics display (LRCLIB)
- Album art, track name, artist, and progress bar
- Queue display with user attribution
- Idle screen / screensaver with an animated (pulsing) QR code for guest access
- Animated 3-2-1 countdown before each song
- Real-time applause animations (floating 👏 + sparkles + special celebration on 5 claps)
- "Up next" banner when ~1 minute remains
- Per-song result overlay (average stars + applause)
- Session ranking screen (Fire TV remote menu button)
- Auto-advance through the queue and automatic return to idle when empty
- Always-on display (`FLAG_KEEP_SCREEN_ON`)
- Auto token refresh every 30 minutes

### Mobile Web App
- Join session by scanning QR code — no install required
- Enter display name to identify in the queue (persisted 12h)
- Search songs via Spotify API
- Add songs to the shared queue — **limit of 2 songs per user**
- Applause button 👏
- Star rating (1-5) during the song and a 10s post-song voting window
- "You're up next" notification (~35s before singing) + personal countdown
- Special "that was you!" message for the current singer
- Previous song result banner
- Real-time connection status indicator

### Backend
- Spotify OAuth token exchange and refresh
- Spotify Connect API proxy (play, pause, next, previous, search, devices)
- Real-time queue management via Socket.io
- 1-second polling of currently playing track
- Applause batching (150ms window)
- "Up next" notifications: TV banner at ~60s, mobile alert at ~35s
- Auto-advance with countdown when a track ends
- Per-song voting system (stars + applause) with a 10s voting window
- Session ranking (70% stars + 30% normalized applause) and per-singer history
- Session-secret authentication on all HTTP and Socket.io surfaces (the Spotify token never leaves the server)

### Roadmap

All originally planned features have shipped (countdown, applause/voting, "you're up
next", per-user song limit, animated idle QR, session history). Possible future work:

- [ ] Automated test coverage for the TV app (backend + web mobile are covered — see [Testing](#testing))
- [ ] Persisting session history beyond the in-memory lifetime

---

## Testing

| Suite | Command | What it covers |
|---|---|---|
| Backend (integration) | `cd backend && npm test` | Jest spins up the real server with a mocked Spotify API (`backend/test/axiosMock.js`) and real Socket.io clients. Covers session-secret auth, per-user queue limit, applause batching, TV-only `play_with_countdown`, and the full voting → 10s window → result → ranking flow (11 tests). |
| Mobile web (components) | `cd web-mobile && npm test` | Vitest + Testing Library for `StarRating` and `VotingWindow`, including the singer's "that was you!" message and the 10s countdown (14 tests). |
| Manual end-to-end | — | Checklist for a real session (Fire TV + Spotify + phones): [`docs/TESTING_MANUAL.md`](docs/TESTING_MANUAL.md). |

---

## Tech Stack

| Layer | Technology |
|---|---|
| TV App | React Native (react-native-tvos fork) |
| Navigation | @react-navigation/native-stack |
| Mobile Web | React + Vite |
| Backend | Node.js + Express |
| Real-time | Socket.io |
| Auth | Spotify OAuth 2.0 |
| Playback | Spotify Connect API (Web API) |
| Lyrics | LRCLIB API |
| QR Code | react-native-qrcode-svg + react-native-svg |
| Storage | @react-native-async-storage/async-storage |
| HTTP Client | axios |
| Dev Server | nodemon |
| Deployment target | Amazon Fire TV (Android API 28) |
| Build tool | Gradle + Android SDK |
| ADB | Android Debug Bridge (WiFi) |

---

## Prerequisites

Before running this project, make sure you have the following installed:

| Tool | Version | Notes |
|---|---|---|
| Node.js | v18+ | v24 recommended |
| Java JDK | 17 | Temurin 17 from adoptium.net |
| Android Studio | Latest | Required for Android SDK |
| Android SDK | API 28 | Fire TV target platform |
| ADB | Latest | Included with Android SDK platform-tools |

### Environment variables

**`ANDROID_HOME`** must be set in your system environment:
```
ANDROID_HOME = C:\Users\<you>\AppData\Local\Android\Sdk
```

And `platform-tools` must be in your `PATH`:
```
%LOCALAPPDATA%\Android\Sdk\platform-tools
```

---

## Spotify Setup

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Create a new app — name it anything (e.g. `KaraokeOnFire`)
3. Add the following Redirect URI:
   ```
   mykaraokeapp://callback
   ```
4. Enable **Web API** in the app settings
5. Copy your **Client ID** and **Client Secret**

> ⚠️ Spotify Premium is required for playback control via the Connect API.

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/karaoke-app.git
cd karaoke-app
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create `.env` (use `.env.example` as template):
```env
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
SPOTIFY_REDIRECT_URI=mykaraokeapp://callback
PORT=3001
ALLOWED_ORIGINS=*
SESSION_SECRET=your_shared_secret_here
```

> In production, set `ALLOWED_ORIGINS=https://karaoke-onfire.danidev.eu` (comma-separated for multiple). `SESSION_SECRET` must be identical to the one baked into the TV build (see [Security](#security)); leave it unset locally to keep the backend fail-open during development.

Start the server:
```bash
npm run dev
```

### 3. Mobile web app setup

```bash
cd web-mobile
npm install
npm run dev
```

Create `.env` (optional, only if backend isn't on `192.168.0.23:3001`):
```env
VITE_BACKEND_URL=http://YOUR_LOCAL_IP:3001
```

The app will be available at `http://YOUR_LOCAL_IP:5173`.

> Make sure `vite.config.js` has `host: '0.0.0.0'` so it's accessible on the local network.

### 4. Fire TV app setup

```bash
cd tvapp
npm install --legacy-peer-deps
```

Create `.env` in the `tvapp/` root:
```env
SPOTIFY_CLIENT_ID=your_client_id_here
SESSION_SECRET=your_shared_secret_here
```

> `SESSION_SECRET` must match the backend's. Changing it requires rebuilding the APK. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

For local development against your dev backend, **temporarily** change the URLs in `src/utils/constants.js` and `src/screens/IdleScreen.jsx`:

```js
// tvapp/src/utils/constants.js
export const BACKEND_URL = 'http://YOUR_LOCAL_IP:3001'

// tvapp/src/screens/IdleScreen.jsx
const WEB_URL = 'http://YOUR_LOCAL_IP:5173'
```

> ⚠️ Restore the production URLs (`https://api.karaoke-onfire.danidev.eu`, `https://karaoke-onfire.danidev.eu`) before running `./gradlew assembleRelease`. Also, the release APK ships with `usesCleartextTraffic="false"`, so it will only work against the HTTPS production backend.

#### Enable ADB on your Fire TV

1. Go to `Settings → My Fire TV → About`
2. Press the serial number 7 times to unlock developer options
3. Go back → `Developer Options`
4. Enable **ADB Debugging** and **Apps from Unknown Sources**

#### Connect via ADB

```bash
adb connect YOUR_FIRETV_IP:5555
adb devices  # should show "device"
```

#### Build and deploy

```bash
npx react-native run-android --port 8082
```

If the install times out, install the APK manually:
```bash
adb -s YOUR_FIRETV_IP:5555 install -r android\app\build\outputs\apk\debug\app-debug.apk
adb -s YOUR_FIRETV_IP:5555 shell am force-stop com.tvapp
adb -s YOUR_FIRETV_IP:5555 shell am start -n com.tvapp/.MainActivity -e "RCTDevServerURL" "http://YOUR_LOCAL_IP:8082"
```

---

## Running in development

You need **3 terminals** running simultaneously:

| Terminal | Command | Directory |
|---|---|---|
| 1 | `npm run dev` | `backend/` |
| 2 | `npx react-native start --port 8082` | `tvapp/` |
| 3 | `npm run dev` | `web-mobile/` |

Then launch the app on Fire TV:
```bash
adb -s YOUR_FIRETV_IP:5555 shell am force-stop com.tvapp
adb -s YOUR_FIRETV_IP:5555 shell am start -n com.tvapp/.MainActivity -e "RCTDevServerURL" "http://YOUR_LOCAL_IP:8082"
```

---

## Known Notes

- `--legacy-peer-deps` is required for all `npm install` commands inside `tvapp/` due to the `react-native-tvos` fork using a custom version string
- The Spotify Web Playback SDK does not work inside Android WebView — playback is handled via Spotify Connect API instead
- The backend stores the Spotify access token in memory — it is refreshed automatically every 30 minutes by the TV app and re-sent on every socket reconnect
- `ANDROID_HOME` must be set as a permanent system environment variable, not just in the terminal session

---

## Project Structure

```
karaoke-app/
│
├── backend/
│   ├── index.js          # Express server + Socket.io + Spotify API proxy
│   └── .env              # Spotify credentials (not committed)
│
├── web-mobile/
│   ├── src/
│   │   ├── App.jsx               # Root component + socket connection
│   │   └── screens/
│   │       ├── JoinScreen.jsx    # Name entry screen
│   │       └── SearchScreen.jsx  # Song search + queue
│   └── vite.config.js
│
└── tvapp/
    ├── App.tsx                   # Root + auth flow + navigation
    └── src/
        ├── screens/
        │   ├── IdleScreen.jsx    # Queue display + QR code
        │   ├── PlayerScreen.jsx  # Lyrics + now playing
        │   └── LoginScreen.jsx   # Spotify OAuth WebView
        ├── components/
        │   └── SpotifyPlayer.jsx # (legacy — replaced by Connect API)
        ├── services/
        │   ├── spotify.js        # Token management + API calls
        │   ├── socket.js         # Socket.io client
        │   └── lyrics.js         # LRCLIB integration + LRC parser
        └── utils/
            └── constants.js      # Colors, fonts, URLs, Spotify config
```

---

## License

Private repository. All rights reserved.

---

*Built with ☕ and way too many Gradle builds.*