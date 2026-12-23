# QR Code Generator (Django + React)

A simple web app that generates a scannable QR code for any provided link. Scanning the QR code opens the target link directly.

## Project Structure

- `backend/` — Django REST-style JSON API (`POST /api/generate-qr/`, `GET /api/health/`)
- `frontend/` — React.js (Vite) web interface

## Running Locally

### 1. Start the Django Backend

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py runserver 8000
```

Backend runs at `http://127.0.0.1:8000`.

### 2. Start the React Frontend

Open a second terminal:

```powershell
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` requests to the Django backend.
