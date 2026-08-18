from pydantic import BaseModel, Field


class RAGQuery(BaseModel):
    query: str = Field(min_length=1, max_length=10000)
    limit: int | None = Field(default=None, ge=1, le=20)


class SourceReference(BaseModel):
    id: str
    title: str
    content: str
    relevance: float
    relevanceLabel: str
    updatedAt: str
    chunkNumber: int
    sourceType: str
    cosineSimilarity: float | None = None
    cosineDistance: float | None = None


class RAGResponse(BaseModel):
    answer: str
    sources: list[SourceReference]
