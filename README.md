# TaskFlow

Sistema de tareas pendientes en calendario con colores por relevancia e interfaz moderna.

## Stack

- React + Vite + date-fns
- FastAPI + SQLAlchemy + SQLite

## Estructura

- `frontend/`
- `backend/api/`

## Requisitos

- Node.js 18+
- Python 3.9+

## Instalación backend

```bash
pip install -r backend/requirements.txt
cd backend/api
uvicorn main:app --reload
```

El backend queda en `http://localhost:8000`.

## Instalación frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend queda en `http://localhost:5173`.

## Endpoints principales

- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/{id}`
- `PATCH /api/tasks/{id}/complete`
- `DELETE /api/tasks/{id}`
