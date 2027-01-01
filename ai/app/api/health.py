from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    """Check process availability without accessing student records."""
    return {"status": "ok"}
