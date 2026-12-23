"""
PDF processing: extract text page-by-page, chunk, embed, index into ChromaDB.
"""
import os
import sys
import types
import uuid
import re
import logging
from typing import List, Tuple
import fitz  # PyMuPDF
import numpy as np

# Guard against Windows Application Control blocking grpc's cygrpc Cython DLL
try:
    from grpc._cython import cygrpc  # noqa: F401
except ImportError:
    for _mod_name in (
        "opentelemetry.exporter.otlp.proto.grpc",
        "opentelemetry.exporter.otlp.proto.grpc.trace_exporter",
    ):
        _stub = types.ModuleType(_mod_name)
        _stub.OTLPSpanExporter = object
        sys.modules[_mod_name] = _stub

import chromadb
from chromadb.config import Settings as ChromaSettings
import chromadb.utils.embedding_functions as ef
from config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

# Lazy-loaded globals
_model = None
_chroma_client: chromadb.Client = None


class FallbackEmbeddingModel:
    def __init__(self):
        self.ef = ef.DefaultEmbeddingFunction()

    def encode(self, texts, show_progress_bar=False, batch_size=32):
        if isinstance(texts, str):
            texts = [texts]
        embeddings = self.ef(list(texts))
        return np.array(embeddings)


def get_embedding_model():
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            logger.info("Loading sentence-transformers model…")
            _model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception as e:
            logger.warning(f"sentence-transformers unavailable ({e}). Falling back to Chroma ONNX embedding model.")
            _model = FallbackEmbeddingModel()
    return _model


def get_chroma_client() -> chromadb.Client:
    global _chroma_client
    if _chroma_client is None:
        os.makedirs(settings.chroma_dir, exist_ok=True)
        _chroma_client = chromadb.PersistentClient(path=settings.chroma_dir)
    return _chroma_client


def get_collection(user_id: str):
    client = get_chroma_client()
    # One collection per user – safe namespace
    collection_name = f"user_{user_id.replace('-', '_')}"
    return client.get_or_create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"}
    )


def extract_pages(pdf_path: str) -> List[Tuple[int, str]]:
    """Return list of (page_number_1indexed, text) for all pages."""
    pages = []
    doc = fitz.open(pdf_path)
    for i, page in enumerate(doc, start=1):
        text = page.get_text("text").strip()
        if text:
            pages.append((i, text))
    doc.close()
    return pages


def chunk_text(page_num: int, text: str, chunk_size: int = 400, overlap: int = 80) -> List[dict]:
    """Chunk page text with overlap. Returns list of chunk dicts."""
    # Clean text
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return []

    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunk_words = words[start:end]
        chunk_text_str = " ".join(chunk_words)
        if len(chunk_text_str) > 30:  # skip tiny fragments
            chunks.append({
                "page": page_num,
                "text": chunk_text_str,
                "chunk_index": len(chunks),
            })
        start += chunk_size - overlap
    return chunks


def process_pdf(pdf_path: str, document_id: str, user_id: str) -> Tuple[int, int, str]:
    """
    Full pipeline: extract → chunk → embed → index.
    Returns (page_count, chunk_count, error_message_or_empty).
    """
    try:
        pages = extract_pages(pdf_path)
        if not pages:
            return 0, 0, "No extractable text found. The PDF may be scanned or image-based. Please use a text-based PDF."

        page_count = max(p for p, _ in pages)
        all_chunks = []
        for page_num, text in pages:
            all_chunks.extend(chunk_text(page_num, text))

        if not all_chunks:
            return page_count, 0, "Could not extract meaningful text chunks from the document."

        # Embed
        model = get_embedding_model()
        texts = [c["text"] for c in all_chunks]
        embeddings = model.encode(texts, show_progress_bar=False, batch_size=32).tolist()

        # Index into ChromaDB
        collection = get_collection(user_id)
        ids = [f"{document_id}_p{c['page']}_c{c['chunk_index']}" for c in all_chunks]
        metadatas = [{"document_id": document_id, "page": c["page"], "chunk_index": c["chunk_index"]} for c in all_chunks]

        # Upsert in batches of 100
        batch_size = 100
        for i in range(0, len(ids), batch_size):
            collection.upsert(
                ids=ids[i:i+batch_size],
                embeddings=embeddings[i:i+batch_size],
                documents=texts[i:i+batch_size],
                metadatas=metadatas[i:i+batch_size],
            )

        return page_count, len(all_chunks), ""

    except fitz.FileDataError:
        return 0, 0, "Invalid or corrupted PDF file."
    except Exception as e:
        logger.exception("PDF processing failed")
        return 0, 0, f"Processing error: {str(e)}"


def delete_document_vectors(document_id: str, user_id: str):
    """Remove all vectors for a document from ChromaDB."""
    try:
        collection = get_collection(user_id)
        results = collection.get(where={"document_id": document_id})
        if results and results["ids"]:
            collection.delete(ids=results["ids"])
    except Exception as e:
        logger.warning(f"Could not delete vectors for {document_id}: {e}")


def retrieve_chunks(query: str, document_id: str, user_id: str, top_k: int = 5) -> List[dict]:
    """
    Semantic search: return top_k chunks from the given document.
    Each result: {text, page, score}
    """
    try:
        model = get_embedding_model()
        query_embedding = model.encode([query], show_progress_bar=False).tolist()[0]
        collection = get_collection(user_id)
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            where={"document_id": document_id},
            include=["documents", "metadatas", "distances"],
        )
        chunks = []
        if results and results["ids"] and results["ids"][0]:
            for doc_text, meta, dist in zip(
                results["documents"][0],
                results["metadatas"][0],
                results["distances"][0],
            ):
                # ChromaDB cosine distance → similarity
                similarity = 1.0 - dist
                chunks.append({
                    "text": doc_text,
                    "page": meta["page"],
                    "score": round(similarity, 4),
                })
        # Sort by score descending
        chunks.sort(key=lambda x: x["score"], reverse=True)
        return chunks
    except Exception as e:
        logger.error(f"Retrieval failed: {e}")
        return []
