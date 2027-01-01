from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.api.health import router as health_router
from app.api.summary import router as summary_router

app = FastAPI(title="Ruhuna Student Voice AI Service", version="0.2.0")
app.include_router(health_router)
app.include_router(summary_router)


@app.exception_handler(RequestValidationError)
async def invalid_request(request: Request, error: RequestValidationError):
    # Default validation details may echo confidential text or unexpected fields.
    return JSONResponse(
        status_code=422,
        content={"detail": "Invalid request. Check the input fields and length."},
        headers={"Cache-Control": "no-store"},
    )
