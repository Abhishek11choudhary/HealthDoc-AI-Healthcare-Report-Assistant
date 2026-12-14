CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE users (
  user_id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE reports (
  report_id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(user_id),
  original_filename TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'uploaded',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);
CREATE TABLE report_pages (
  page_id BIGSERIAL PRIMARY KEY,
  report_id BIGINT NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  page_number INT NOT NULL,
  extracted_text TEXT NOT NULL
);
CREATE TABLE report_chunks (
  chunk_id BIGSERIAL PRIMARY KEY,
  report_id BIGINT NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  page_id BIGINT REFERENCES report_pages(page_id) ON DELETE CASCADE,
  chunk_text TEXT NOT NULL,
  embedding VECTOR(384),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX report_chunks_embedding_idx ON report_chunks
USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE TABLE extracted_results (
  result_id BIGSERIAL PRIMARY KEY,
  report_id BIGINT NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  test_name TEXT NOT NULL,
  value_numeric NUMERIC,
  unit TEXT,
  reference_low NUMERIC,
  reference_high NUMERIC,
  flag VARCHAR(30) NOT NULL,
  source_text TEXT
);
CREATE TABLE conversations (
  conversation_id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(user_id),
  report_id BIGINT NOT NULL REFERENCES reports(report_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE messages (
  message_id BIGSERIAL PRIMARY KEY,
  conversation_id BIGINT NOT NULL REFERENCES conversations(conversation_id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE audit_events (
  event_id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(user_id),
  action TEXT NOT NULL,
  resource_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
