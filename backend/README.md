# Second Brain V2 Backend

FastAPI backend aligned with the existing Second Brain V2 frontend API contracts.

## Run

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

Open `http://localhost:8000/docs`.

## Environment

Fill `GEMINI_API_KEY` for real RAG. Fill `NOTION_CLIENT_ID`, `NOTION_CLIENT_SECRET`, and register `NOTION_REDIRECT_URI` in a Notion public connection for real Notion OAuth.

The backend intentionally uses `chroma_db_v2` and collection `second_brain_v2` so the original V1 Chroma collection is not modified accidentally.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET/POST /api/notes`
- `GET/DELETE /api/notes/{id}`
- `POST /api/ask`
- `GET /api/activity`
- `GET /api/notion/connect`
- `GET /api/notion/callback`
- `GET /api/notion/status`
- `GET /api/notion/pages`
- `POST /api/notion/sync`
- `GET /api/health`
