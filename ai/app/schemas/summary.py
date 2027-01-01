from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.services.summarizer import MAX_BULLET


class SummaryRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    subject: str = Field(default="", max_length=255)
    description: str = Field(min_length=1, max_length=20_000)


class OfficerSummary(BaseModel):
    bullets: list[Annotated[str, Field(min_length=1, max_length=MAX_BULLET)]] = Field(
        min_length=3, max_length=3
    )
    method: Literal["extractive"] = "extractive"
    requires_review: Literal[True] = True
