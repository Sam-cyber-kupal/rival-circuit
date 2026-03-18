# RIVAL CIRCUIT — Game Concept Proposal PWA
**Version:** 1.0  
**Stack:** HTML + CSS + JS + JSON + PHP + MySQL  

---

## Project Structure

```
rival_circuit/
├── index.html          ← Main PWA shell (entry point)
├── manifest.json       ← PWA manifest
├── sw.js               ← Service worker (offline support)
├── css/
│   └── style.css       ← All styles
├── js/
│   └── app.js          ← App logic, router, page builders
├── data/
│   └── gamedata.json   ← All game content (characters, modes, etc.)
├── php/
│   ├── api.php         ← REST API (leaderboard, replays, gamedata)
│   └── setup_db.php    ← One-time DB setup script
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

---

## Setup (XAMPP / Local Server)

### 1. Place in htdocs
Copy the `rival_circuit/` folder to:
```
C:\xampp\htdocs\rival_circuit\
```

### 2. Setup Database (optional — for leaderboard)
Open in browser:
```
http://localhost/rival_circuit/php/setup_db.php
```
This creates the `rival_circuit` MySQL database and seeds sample data.

### 3. Open the app
```
http://localhost/rival_circuit/
```

---

## Offline / PWA Install

- Open in Chrome on Android or desktop
- Chrome will show **"+ INSTALL APP"** button in the top nav
- Tap to install as a standalone app
- Works fully offline after first load (service worker caches all assets)

---

## API Endpoints (php/api.php)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `?action=gamedata` | GET | Returns full gamedata.json |
| `?action=leaderboard` | GET | Returns top players |
| `?action=submit_score` | POST | Submit match result |
| `?action=save_replay` | POST | Save replay metadata |
| `?action=get_replays` | GET | List recent replays |

### POST example (submit_score):
```json
{
  "player_name": "ShadowDrift",
  "character_id": "kaito",
  "rival_points": 150,
  "wins": 1,
  "losses": 0,
  "clash_win_ratio": 0.80,
  "avg_lap_time": 41.2
}
```

---

## Offline Behavior

- All pages load offline after first visit
- `gamedata.json` is cached by service worker
- PHP API is skipped offline — app falls back to cached JSON
- Leaderboard shows offline message when no connection

---

## Customization

- Edit `data/gamedata.json` to change all game content
- Edit `css/style.css` to change colors / fonts
- Edit `php/api.php` DB constants for your server credentials

---

*RIVAL CIRCUIT is a fictional game concept. All content is for academic/pitch purposes.*
