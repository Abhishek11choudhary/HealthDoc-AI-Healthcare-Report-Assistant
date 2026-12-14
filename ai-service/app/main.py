import os
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from .pipeline import analyze_report, answer_question

app = FastAPI(title="HealthDoc AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_PDF_BYTES = 10 * 1024 * 1024
MAX_PDF_PAGES = 50

class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=10, max_length=100000)

class ChatRequest(BaseModel):
    question: str = Field(min_length=2, max_length=2000)
    context: str = Field(min_length=1, max_length=20000)

@app.get("/health")
def health():
    return {"status": "ok", "service": "healthdoc-ai"}

@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    try:
        return analyze_report(req.text)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@app.post("/chat")
def chat(req: ChatRequest):
    return {"answer": answer_question(req.question, req.context),
            "disclaimer": "Educational information only; discuss results with a qualified clinician."}


@app.post("/extract")
async def extract(file: UploadFile = File(...)):
    """Extract text from an uploaded PDF (text-layer PDFs only; no OCR)."""
    import fitz  # PyMuPDF
    data = await file.read()
    if len(data) > MAX_PDF_BYTES:
        raise HTTPException(status_code=413, detail="PDF is larger than 10 MB.")
    if not data.startswith(b"%PDF"):
        raise HTTPException(status_code=415, detail="That file is not a PDF.")
    try:
        doc = fitz.open(stream=data, filetype="pdf")
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this PDF.")
    pages = min(doc.page_count, MAX_PDF_PAGES)
    text = "\n".join(doc[i].get_text() for i in range(pages)).strip()
    if len(text) < 10:
        raise HTTPException(status_code=422, detail="No readable text found. Scanned PDFs need OCR, which this demo does not include.")
    return {"text": text[:100000], "pages": pages}
