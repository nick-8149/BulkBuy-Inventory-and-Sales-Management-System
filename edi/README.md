
# Bulk Buy Web App

This is a code bundle for Bulk Buy Web App. The original project is available at https://www.figma.com/design/j7GfaISQNaWHfiFO0jxJHy/Bulk-Buy-Web-App.

## Running the frontend

```bash
cd C:\Users\VICTUS\Downloads\edi
npm install
npm run dev
```

Create a `.env` (optional) to point the UI at a remote API:

```
VITE_API_BASE_URL=http://localhost:4000
```

## Backend API & realtime chat

A lightweight Express + Socket.IO backend lives under `server/` and persists
data in SQLite (via `better-sqlite3`). It exposes group CRUD, wishlist
persistence, chat history, and a location lookup fallback used when browser
geolocation is blocked.

```bash
cd C:\Users\VICTUS\Downloads\edi\server
npm install
npm run dev
```

Environment variables (optional):

```
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
GEO_LOOKUP_URL=https://ipapi.co/json/
```

> The database file is created in `server/data/bulk-buy.db`. Remove the file to
> reset the seed data.
  