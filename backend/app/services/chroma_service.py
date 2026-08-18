from functools import lru_cache

import chromadb

from app.core.config import get_settings
from app.services.embedding_service import embed_text, embed_texts


@lru_cache(maxsize=1)
def get_collection():
    settings = get_settings()
    client = chromadb.PersistentClient(path=settings.chroma_path)

    return client.get_or_create_collection(
        name=settings.chroma_collection,
        metadata={"hnsw:space": "cosine"},
    )


def delete_document_chunks(user_id: str, document_id: str) -> None:
    get_collection().delete(
        where={
            "$and": [
                {"user_id": user_id},
                {"document_id": document_id},
            ]
        }
    )


def index_document(
    user_id: str,
    document_id: str,
    title: str,
    source: str,
    chunks: list[str],
) -> int:
    collection = get_collection()

    delete_document_chunks(user_id, document_id)

    if not chunks:
        return 0

    embeddings = embed_texts(chunks)

    ids = [
        f"{user_id}:{document_id}:{i}"
        for i in range(len(chunks))
    ]

    metadatas = [
        {
            "user_id": user_id,
            "document_id": document_id,
            "title": title,
            "source": source,
            "chunk_number": i + 1,
        }
        for i in range(len(chunks))
    ]

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas,
    )

    return len(chunks)


def search(
    user_id: str,
    query: str,
    n_results: int,
):
    """
    First-stage RAG retrieval.

    Chroma performs pure semantic vector retrieval using the same embedding
    model used during indexing. This function does not invent relevance
    thresholds, keyword rules, date rules, or query-specific behavior.

    The RAG service receives these candidates and performs a second-stage
    relevance decision before generating the final answer.
    """
    collection = get_collection()

    total_count = collection.count()

    if total_count == 0:
        return {
            "documents": [[]],
            "metadatas": [[]],
            "distances": [[]],
        }

    requested = max(1, min(int(n_results), 20))

    # Retrieve a useful candidate pool for the second-stage reranker.
    # The cap keeps requests practical as the knowledge base grows.
    candidate_count = min(
        total_count,
        max(requested, 10),
        30,
    )

    result = collection.query(
        query_embeddings=[embed_text(query)],
        n_results=candidate_count,
        where={"user_id": user_id},
        include=[
            "documents",
            "metadatas",
            "distances",
        ],
    )

    return {
        "documents": result.get("documents", [[]]),
        "metadatas": result.get("metadatas", [[]]),
        "distances": result.get("distances", [[]]),
    }