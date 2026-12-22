# Neon Rush 3D

A complete, playable **3D car driving game in one single `index.html`** — no build step, no downloads.
Made by **Krishna Dua (Geeta Colony, Delhi)**. 🏁

**▶ Play now:** open `index.html` in any modern browser (internet needed once for the Three.js CDN).

## Play

- **Offline (bots):** instant play — drive the neon city, collect coins, hit ramps, dodge traffic-bot cars, watch your health.
- **Modes:** Endless (survive & score) · Time Trial (90 seconds, max coins)
- **Online (multiplayer):** real WebSocket rooms — Quick Match, private rooms with codes, ready/lobby, synced countdown, live position sync with interpolation.

### Controls

| | |
| --- | --- |
| `W A S D` / arrows | Drive & steer |
| `Space` | Jump / hop |
| `Shift` | Boost |
| `C` | Camera: chase · cockpit (driver visible 🧍) · top-down |
| Mouse drag | Look around |
| `Esc` / `P` | Pause |
| Touch | Virtual joystick + GAS / BRAKE / JUMP / BOOST buttons |

## Features

Three.js city with fog, moon, stars, lit buildings, neon boundary walls, ramps and street lights ·
procedural car + driver (no model downloads) · engine/coin/crash/countdown **procedural WebAudio sounds** with volume + mute ·
glassmorphism menus, HUD (speed, score, coins, health, boost, timer), minimap, local best scores ·
settings (quality / camera / volume / server URL) · fullscreen · **iframe embed support** with safe `postMessage` events.

### Embed in any website

```html
<iframe src="YOUR_GAME_URL" width="100%" height="600" allowfullscreen allow="fullscreen"></iframe>
```

The game posts messages to its parent (`ready`, `gameStart`, `playing`, `paused`, `gameOver`, `health`)
and accepts `start`, `pause`, `restart`, `setMuted` — see `postToParent` in `index.html`.

## Multiplayer (free, self-hosted)

A single HTML file cannot be its own server, so online play needs the included backend in
[`server/`](server/server.js) (Node.js + `ws`, guest players, room codes, queue, ready-check,
10 Hz state sync, speed sanity anti-cheat, rate limiting).

```bash
cd server
npm install
npm start            # ws://localhost:3000   (health check: http://localhost:3000/health)
```

Then open the game → **Settings → Multiplayer server URL** → set `ws://localhost:3000` → **Play Online**.
In production, deploy the server anywhere free (Render/Railway/Fly…) behind HTTPS and use `wss://YOUR-DOMAIN`.
Never put server secrets in the HTML — the client only needs the public URL.

Until a server is configured, **Play Online honestly reports “server offline”** and offline play works instantly.
Traffic cars in offline mode are clearly-labelled bots, never fake players.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The entire game — HTML, CSS, JS, Three.js, menus, HUD, audio, multiplayer client (single file) |
| `server/server.js` + `server/package.json` | Optional free multiplayer backend |
| `README.md` | This file |
