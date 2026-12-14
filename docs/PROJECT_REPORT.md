# HealthDoc AI — Project Report

## Title
HealthDoc AI: A Generative AI-Based Healthcare Report Understanding Assistant

## Abstract
HealthDoc AI is an educational full-stack application designed to make the text in medical reports easier to understand. A React interface submits report text to a Java Spring Boot backend, which coordinates with a Python FastAPI service. The AI service extracts recognizable test values, compares values only against reference intervals explicitly present in the supplied text, and returns a plain-language overview and questions a user may discuss with a clinician. A retrieval-augmented generation (RAG) extension is planned for grounded question answering over uploaded documents. The prototype is not intended for diagnosis or treatment.

## 1. Introduction
Medical reports frequently contain abbreviations, technical terms, numerical results, units, and laboratory-specific reference intervals. A software assistant can help users navigate this information, provided that it preserves the original values, explains uncertainty, and avoids clinical decisions.

## 2. Problem statement
Users may find it difficult to understand report terminology and identify which values are outside the reference interval printed by the reporting laboratory. The project provides a secure, explainable interface for report summarization and document-grounded questions.

## 3. Objectives
- Accept report text and, in the extended version, PDF documents.
- Extract test names, values, units, and printed reference intervals.
- Explain report content in accessible language.
- Support document-grounded question answering using RAG.
- Protect user data and clearly communicate limitations.
- Provide an accessible responsive web interface.

## 4. Scope
Included in this starter: React interface, Spring Boot API gateway, FastAPI analysis service, simple text parser, result flags, and safe demo Q&A. Planned extensions: PDF upload, OCR for scanned documents, PostgreSQL persistence, pgvector retrieval, approved LLM integration, authentication, audit trails, and deployment.

## 5. System modules
1. User interface: report text input, analysis display, question interface.
2. Backend API: validation and service orchestration.
3. Document processing: text extraction, chunking, metadata.
4. Analysis: structured value extraction and reference interval comparison.
5. GenAI/RAG: retrieve relevant report chunks and generate grounded explanations.
6. Data management: users, reports, extracted results, conversations, audit events.
7. Security and safety: consent, access control, encryption, retention and deletion.

## 6. Architecture
React -> Spring Boot REST API -> Python FastAPI -> parsing/RAG/LLM -> PostgreSQL and pgvector. The Java service owns application workflows; Python owns AI/document-processing tasks.

## 7. Database design
- users(user_id PK, email UNIQUE, password_hash, created_at)
- reports(report_id PK, user_id FK, original_filename, storage_key, mime_type, status, created_at, deleted_at)
- report_pages(page_id PK, report_id FK, page_number, extracted_text)
- report_chunks(chunk_id PK, report_id FK, page_id FK, chunk_text, embedding VECTOR, metadata JSONB)
- extracted_results(result_id PK, report_id FK, test_name, value_numeric, unit, reference_low, reference_high, flag, source_text)
- conversations(conversation_id PK, user_id FK, report_id FK, created_at)
- messages(message_id PK, conversation_id FK, role, content, created_at)
- audit_events(event_id PK, user_id FK, action, resource_id, created_at)

## 8. API design
- GET /api/health — backend health.
- POST /api/reports/analyze — analyze report text.
- GET /health — AI service health.
- POST /analyze — structured report analysis.
- POST /chat — report-context question answering.

## 9. Methodology
1. Validate input and file metadata.
2. Extract text from the report.
3. Split text into overlapping chunks.
4. Generate embeddings for chunks.
5. Retrieve the most relevant chunks for each question.
6. Construct a prompt that treats report text as untrusted data.
7. Generate a concise answer with evidence references.
8. Validate output and attach a safety disclaimer.
9. Store only data required by the user's consent and retention settings.

## 10. Testing
- Valid report text returns a summary.
- Numeric results with explicit intervals are flagged consistently.
- Missing intervals are marked not_assessed.
- Empty or oversized requests are rejected.
- Q&A refuses diagnosis and medication requests.
- Unauthorized users cannot access another user's reports (required production test).
- Prompt injection embedded in report text is treated as data, not instructions (required RAG test).

## 11. Limitations
The included parser is a demonstration and supports only a simple text pattern. It is not a clinical-grade lab parser. Reference intervals vary by laboratory, units, age, sex, pregnancy status, and other factors. The mock Q&A is not a true LLM or production RAG implementation. Scanned PDF OCR, authentication, persistent storage, and clinician validation are future work.

## 12. Future enhancements
- PDF upload and OCR.
- PostgreSQL with pgvector.
- Approved LLM provider with privacy safeguards.
- Citations to page and paragraph locations.
- Multilingual explanations.
- Clinician-reviewed glossary and evaluation set.
- Docker deployment, monitoring, and security testing.

## 13. Conclusion
HealthDoc AI demonstrates a modular architecture combining React, Java Spring Boot, and Python AI services. It provides a foundation for explainable, document-grounded report assistance while emphasizing privacy, uncertainty, and the boundary between information and medical advice.
