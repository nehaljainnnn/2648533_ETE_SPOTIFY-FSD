# 2648533_ETE_SPOTIFY-FSD

SmartMix is a Spotify inspired music streaming web app built with the MERN stack
(MongoDB, Express.js, React, Node.js) and Tailwind CSS. On top of normal streaming
features it adds **SmartMix**: playlists that fill themselves from rules you set
(moods, languages, genres, artists, energy, release years, liked songs, "not played
for N days"), show a "Why?" reason and a match % for every song, and learn from
like / dislike / hide feedback.

Student project for the Full Stack Development End Term Exam (register no. 2648533).
Not connected to Spotify. Song previews (30 seconds), album artwork and music video
previews are streamed from Apple through the public iTunes Search API; nothing is
copied into this repository. Offline fallback songs were generated for this project.

## Features
- User accounts: register, login (JWT, bcrypt), profile, change password, delete account
- 15 pages: Home, Search, Browse (mood / genre / language), Artist, Now Playing, Music Videos,
  Library, Liked Songs, Listening Stats, SmartMix builder (create + edit), SmartMix page,
  Profile, Login, Register, 404
- SmartMix builder with Quick Build (chips and sliders) and Advanced rules (10 fields, 8 conditions),
  templates, cover styles, song order, auto refresh, live preview with closest matches
- Like / dislike / hide on every song; disliked and hidden songs never return
- Search, filters, sorting and pagination; listening stats dashboard with MongoDB aggregation
- Global player: shuffle, repeat, queue, seek, volume, space bar shortcut, Now Playing screen
- Toast notifications, loading skeletons, empty states, hover animations, responsive layout
- Offline demo mode: if the API is not reachable the app keeps working with browser storage

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | React 18, React Router 6, Axios, Tailwind CSS 4, Vite 5, HTML5 audio and video |
| Backend | Node.js 18+, Express 4, Mongoose 8, bcryptjs, jsonwebtoken |
| Database | MongoDB (local or MongoDB Atlas) |
| Catalogue | iTunes Search API (song and video previews, artwork) |

## How to run
Requirements: Node.js 18 or newer, MongoDB running locally (or an Atlas URI), internet for the first start.

```bash
# 1. backend
cd server
npm install
npm run dev        # API on http://localhost:5000/api
                   # first start: downloads the song list from iTunes (about 3 minutes)

# 2. frontend (second terminal)
cd client
npm install
npm run dev        # open http://localhost:5173
```

- `npm run seed` (server) resets songs, videos, SmartMixes, likes and history. Accounts are kept.
- `npm run seed:refresh` does the same but asks iTunes again instead of using the saved catalogue.

## REST API
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | /api/health | | Server, database and catalogue status |
| POST | /api/auth/register | | Create account (returns JWT) |
| POST | /api/auth/login | | Log in (returns JWT) |
| GET / PUT / DELETE | /api/auth/me | yes | Read, update or delete own account |
| PUT | /api/auth/password | yes | Change password |
| GET | /api/tracks?search=&genre=&mood=&language=&artist=&sort=&page=&limit= | | Search, filter, sort, paginate |
| GET | /api/tracks/meta | | Moods, genres, languages, artists with counts |
| GET | /api/tracks/trending | | Most played songs |
| GET | /api/tracks/:id | | One song |
| PATCH | /api/tracks/:id/play | optional | Count a play (and save to history) |
| POST | /api/playlists/preview | optional | Songs matching rules, with reasons and score |
| GET / POST | /api/playlists | yes | List / create SmartMixes |
| GET / PUT / DELETE | /api/playlists/:id | yes | Read / update / delete a SmartMix |
| POST | /api/playlists/:id/refresh | yes | Run the rules again |
| POST | /api/playlists/:id/duplicate | yes | Copy a SmartMix |
| GET / POST | /api/feedback | yes | List / save like, dislike or hide |
| DELETE | /api/feedback/:trackId | yes | Remove feedback |
| GET | /api/stats | yes | Listening dashboard |
| GET | /api/history | yes | Recently played |
| GET | /api/videos | | Music videos |

## Deployment
- Frontend: GitHub Pages (`npm run deploy` inside `client`)
- Backend: Render web service from this repository (root directory `server`)
- Database: MongoDB Atlas. Set `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL` on Render.
- Set `VITE_API_URL` in `client/.env` to the Render URL before deploying the frontend.

Live URL: https://YOUR-GITHUB-USERNAME.github.io/2648533_ETE_SPOTIFY-FSD/
