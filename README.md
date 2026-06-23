# Shiksha Portal

A simple MERN-style educational app for rural Indian students in classes 1-5.

## Features

- No login required
- Enter name and age for a personal experience
- Fetch government education scheme information via Gemini or local fallback
- Simple self-paced study modules
- Minimal UI for low-bandwidth, easy navigation

## Setup

### 1. Server

```powershell
cd "c:\Users\arpit\Desktop\Shiksha Portal\server"
npm install
copy .env.example .env
# Paste your Gemini API key into .env
npm start
```

### 2. Client

```powershell
cd "c:\Users\arpit\Desktop\Shiksha Portal\client"
npm install
npm run dev
```

Open `http://localhost:5173` after the client starts.

## Gemini

If `GEMINI_API_KEY` is not set, the server returns a simple local fallback response so the app still works.

## Notes

- The backend proxies `/api` requests from the Vite client.
- Use a supported Gemini model by setting `GEMINI_MODEL` in `server/.env` if needed.
