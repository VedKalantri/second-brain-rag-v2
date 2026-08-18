from functools import lru_cache
import json

from google import genai
from google.genai import types

from app.core.config import get_settings
from app.services.chroma_service import search


SYSTEM_RULES = """You are Second Brain, a personal knowledge assistant.

Use ONLY the supplied note chunks.
Do not use outside knowledge.
Do not invent facts.
Select only chunks that actually help answer the user's question.
Do not select a chunk merely because it is vaguely related.
Prefer fewer strongly supporting chunks over unrelated chunks.

If the supplied chunks do not contain enough information to answer the
question, the answer must be exactly:
I couldn't find that information in your notes.

Return valid JSON only.
"""


@lru_cache(maxsize=1)
def get_gemini_client():
    settings = get_settings()

    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    return genai.Client(api_key=settings.gemini_api_key)


def cosine_similarity(distance: float) -> float:
    """
    Chroma collection uses cosine distance.

    cosine similarity = 1 - cosine distance

    This value is a vector similarity metric, NOT a probability and NOT
    an AI confidence score.
    """
    return max(0.0, min(1.0, 1.0 - float(distance)))


def _fallback_indexes(
    distances: list[float],
    limit: int,
) -> list[int]:
    ranked = sorted(
        range(len(distances)),
        key=lambda i: float(distances[i]),
    )
    return ranked[:max(1, min(limit, len(ranked)))]


def _rerank_candidates(
    query: str,
    candidates: list[dict],
    limit: int,
) -> tuple[list[int], str]:
    """
    Second-stage relevance filtering.

    Chroma answers:
        "Which chunks are semantically closest?"

    Gemini answers:
        "Which of those candidates actually contain information that
         supports this specific question?"

    This is deliberately general. There are no special cases for dates,
    Docker, birthdays, July, Terraform, or any other future query.
    """
    blocks = []

    for index, candidate in enumerate(candidates):
        blocks.append(
            f"""SOURCE {index}
Title: {candidate["title"]}
Chunk number: {candidate["chunkNumber"]}
Content:
{candidate["content"]}
"""
        )

    prompt = f"""{SYSTEM_RULES}

Question:
{query}

Candidate sources:
-------------------------
{chr(10).join(blocks)}
-------------------------

Decide which candidate sources genuinely support the answer.

Rules:
- Select only sources that contain useful evidence for the question.
- If the question asks about a date, person, event, technology, activity,
  or other specific fact, select the source containing that evidence.
- Do not select unrelated chunks just because they came from the same note.
- It is completely valid to select only one source.
- It is completely valid to select multiple sources when the answer needs
  information from multiple sources.
- Never invent evidence that is not present in the sources.

Return exactly this JSON structure:
{{
  "selected_sources": [0],
  "answer": "answer using only the selected sources"
}}

selected_sources must contain only integer source indexes.
"""

    settings = get_settings()

    response = get_gemini_client().models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.0,
            response_mime_type="application/json",
        ),
    )

    raw = (response.text or "").strip()

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return [], ""

    selected = data.get("selected_sources", [])
    answer = str(data.get("answer", "")).strip()

    if not isinstance(selected, list):
        return [], ""

    valid = []

    for value in selected:
        if isinstance(value, int) and 0 <= value < len(candidates):
            if value not in valid:
                valid.append(value)

    valid = valid[:max(1, limit)]

    return valid, answer


def ask(user_id: str, query: str, limit: int):
    """
    Complete RAG pipeline:

        Query
          ↓
        Embedding
          ↓
        Chroma candidate retrieval
          ↓
        Gemini relevance reranking
          ↓
        Selected evidence
          ↓
        Grounded answer

    The selected sources are therefore dynamic for every query.
    """
    final_limit = max(1, min(int(limit), 20))

    # Get more candidates than we finally display. The second-stage
    # reranker decides which ones actually belong in the answer.
    candidate_limit = max(
        10,
        min(final_limit * 3, 30),
    )

    results = search(
        user_id=user_id,
        query=query,
        n_results=candidate_limit,
    )

    docs = results.get("documents", [[]])[0]
    metas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    if not docs:
        return {
            "answer": "I couldn't find that information in your notes.",
            "sources": [],
        }

    candidates = []

    for index, document in enumerate(docs):
        metadata = (
            metas[index]
            if index < len(metas) and metas[index]
            else {}
        )

        distance = (
            float(distances[index])
            if index < len(distances)
            else 1.0
        )

        candidates.append(
            {
                "id": str(metadata.get("document_id", "")),
                "title": str(
                    metadata.get("title", "Untitled")
                ),
                "content": str(document),
                "chunkNumber": int(
                    metadata.get("chunk_number", index + 1)
                ),
                "sourceType": str(
                    metadata.get("source", "Unknown")
                ),
                "updatedAt": "",
                "distance": distance,
                "similarity": cosine_similarity(distance),
            }
        )

    selected_indexes, answer = _rerank_candidates(
        query=query,
        candidates=candidates,
        limit=final_limit,
    )

    # If Gemini returns malformed JSON, fail safely to Chroma's actual
    # ranking instead of inventing a relevance decision.
    if not selected_indexes:
        selected_indexes = _fallback_indexes(
            [candidate["distance"] for candidate in candidates],
            final_limit,
        )
        answer = ""

    sources = []

    for index in selected_indexes:
        candidate = candidates[index]
        similarity = candidate["similarity"]

        sources.append(
            {
                "id": candidate["id"],
                "title": candidate["title"],
                "content": candidate["content"],
                "relevance": round(similarity, 3),
                "relevanceLabel": "Vector similarity",
                "updatedAt": candidate["updatedAt"],
                "chunkNumber": candidate["chunkNumber"],
                "sourceType": candidate["sourceType"],
            }
        )

    # Retrieval order is determined by relevance, but presentation order
    # follows the document sequence so users can read the note naturally.
    sources.sort(
        key=lambda source: (
            source["id"],
            source["chunkNumber"],
        )
    )

    if not answer:
        answer = "I couldn't find that information in your notes."

    return {
        "answer": answer,
        "sources": sources,
    }