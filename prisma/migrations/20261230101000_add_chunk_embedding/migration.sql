-- Enable pgvector for document chunk embeddings.
CREATE EXTENSION IF NOT EXISTS vector;

-- AlterTable
ALTER TABLE "DocumentChunk" ADD COLUMN "embedding" vector;
