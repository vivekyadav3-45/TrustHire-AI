# TrustHire AI
Evidence-based job offer investigation, initially for India.

## Run locally (Python 3.12, Node 22)
Backend:

    cd backend
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.lock
    cp .env.example .env        # DATABASE_URL is optional for now
    uvicorn app.main:app --reload

Frontend (second terminal): `cd frontend && npm ci && npm run dev`

Tests: `cd backend && python -m pytest` and `cd frontend && npm run build`

API docs: http://localhost:8000/docs

## Job investigation engine (local development)

The job analyzer is a deterministic, rule-based text checker. It does not crawl URLs,
verify employers or recruiters, or establish that a job is genuine. The score is a
heuristic priority score, not a probability of fraud. English keyword coverage is
limited and can produce false positives or miss reworded scams.

### Backend

From `backend/` in PowerShell:

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

If `DATABASE_URL` is not set, local development uses `backend/trusthire_local.db`.
For PostgreSQL, set `DATABASE_URL` in `backend/.env` using the format shown in
`backend/.env.example`. Keep `.env` private and do not commit it.

### Frontend

In a second terminal, from `frontend/`:

```powershell
npm ci
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` requests
to `http://localhost:8000`.

### Tests

From `backend/`:

```powershell
python -m pytest -q
```

The analyzer stores its reports in the configured application database. The report
stores matched evidence snippets, but does not store the full submitted job text.
There is currently no user authentication or per-user access control. Keep the API
bound to `127.0.0.1` and do not expose it to the public internet until authentication,
authorization, retention and privacy controls are implemented.

Company checks, recruiter checks, PDF/file text extraction and URL crawling remain
unimplemented. A URL can be attached as context, but it is not fetched or verified.
