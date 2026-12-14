# HealthDoc AI
Generative AI Healthcare Report Assistant — React + Java Spring Boot + Python FastAPI.

## Important
Educational prototype only. It is not a medical device and must not diagnose, recommend treatment, or replace a clinician. Use synthetic/de-identified reports only during development. Do not upload real patient data to an unapproved LLM provider.

## Architecture
React UI -> Spring Boot API (JWT/user/report orchestration) -> Python FastAPI (PDF extraction, chunking, retrieval, LLM explanation) -> PostgreSQL/pgvector.

This starter includes a working local demo path. The Python service uses a deterministic mock explanation by default, so it runs without an API key. Add a vetted LLM provider only after privacy, security, and clinical-safety review.

## Requirements
- Java 17+
- Maven 3.9+
- Python 3.10+
- Node.js 20+
- PostgreSQL 15+ (optional for the first local demo)

## Run Python AI service
```bash
cd ai-service
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```
Open http://localhost:8001/docs

## Run Java backend
```bash
cd backend
mvn spring-boot:run
```
API: http://localhost:8080/api/health and POST http://localhost:8080/api/reports/analyze
For this starter, Java forwards report text to the Python service. Production upload storage, authentication, ownership checks, and database migrations are intentionally marked as next implementation steps.

## Run React frontend
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in terminal.

## Demo workflow
1. Start Python service.
2. Start Spring Boot.
3. Start React.
4. Paste a synthetic report into the demo form.
5. Review the educational summary and reference-range flags.
6. Ask a question about the report.

## API contracts
- `POST /api/analyze` (Python): `{ "text": "..." }`
- `POST /api/chat` (Python): `{ "question": "...", "context": "..." }`
- `POST /api/reports/analyze` (Java): `{ "text": "..." }`

## Production hardening checklist
- Add JWT authentication and role-based access control.
- Add per-user report ownership checks and audit logs.
- Store uploads encrypted at rest; restrict file type, size, and malware scan.
- Use private object storage with short-lived signed URLs.
- Add PostgreSQL migrations and pgvector-backed retrieval.
- Configure an approved LLM endpoint with no-training/no-retention terms.
- Redact identifiers before any external model call.
- Add prompt-injection defenses, output validation, rate limits, and monitoring.
- Have clinicians review wording, reference-range logic, and safety behavior.
- Add consent, retention/deletion controls, and applicable privacy-law review.

## Frontend (v2)
Multi-page app: demo sign-in, paste/PDF upload, report history, results with range bars, chat, print view.
- PDF upload calls the Python service (`POST /extract`, text-layer PDFs only, 10 MB max).
- Reports and chat are stored in browser localStorage only. Sign-in is a local demo profile, not real authentication.
- Override service URLs with `VITE_API_URL` (Java, default http://localhost:8080) and `VITE_AI_URL` (Python, default http://localhost:8001).
- After pulling these changes, run `pip install -r requirements.txt` again (adds python-multipart).
