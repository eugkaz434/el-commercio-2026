"""EL COMMERCIO 2026 — background removal service.

FastAPI + rembg (u2net). One job: take an image, return a transparent PNG.

Run locally (Python 3.10–3.12 required by onnxruntime):
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

Or with Docker (works on any host Python):
    docker build -t elc-bg-removal .
    docker run -p 8000:8000 elc-bg-removal
"""

import io
import os

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # keep in sync with the frontend limit
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}

app = FastAPI(
    title="EL COMMERCIO — Background Removal",
    description="Removes image backgrounds using rembg (u2net). Returns transparent PNG.",
    version="1.0.0",
)

# Comma-separated origins, e.g. "http://localhost:3000,https://fest.vercel.app"
origins = os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins if o.strip()],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

_session = None


def get_session():
    """Lazily create the rembg session so startup (and /health) stay fast."""
    global _session
    if _session is None:
        from rembg import new_session

        _session = new_session("u2net")
    return _session


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/remove-background")
async def remove_background(file: UploadFile = File(...)):
    if file.content_type and file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(415, detail="Use a JPG, PNG or WebP image.")

    data = await file.read()
    if len(data) == 0:
        raise HTTPException(400, detail="Empty file.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, detail="Image is over 5 MB.")

    try:
        from rembg import remove
        from PIL import Image

        image = Image.open(io.BytesIO(data))
        result = remove(image, session=get_session())

        buf = io.BytesIO()
        result.save(buf, format="PNG")
    except Exception as exc:  # pragma: no cover - model/runtime errors
        raise HTTPException(500, detail="Could not process this image.") from exc

    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers={"Content-Disposition": 'inline; filename="transparent.png"'},
    )
