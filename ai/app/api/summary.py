from fastapi import APIRouter, Depends, HTTPException, Response

from app.core.security import require_service_token
from app.schemas.summary import OfficerSummary, SummaryRequest
from app.services.summarizer import InsufficientContent, summarize

router = APIRouter(prefix="/api/v1", tags=["Officer assistance"])


@router.post("/summarize", dependencies=[Depends(require_service_token)])
def summarize_complaint(payload: SummaryRequest, response: Response) -> OfficerSummary:
    """Select three excerpts for authorized staff. Always review the original."""
    response.headers["Cache-Control"] = "no-store"
    try:
        return OfficerSummary(bullets=summarize(payload.description, payload.subject))
    except InsufficientContent:
        raise HTTPException(
            422, "Too few distinct excerpts. Read the original."
        ) from None
