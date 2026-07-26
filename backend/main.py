"""EL COMMERCIO 2026 — background removal service.

FastAPI + rembg. Takes an image, returns a clean transparent PNG.

Quality: defaults to the `isnet-general-use` model (far sharper edges than the
old u2net) plus alpha matting to refine hair/edges. Override the model with the
MODEL_NAME env var (e.g. `birefnet-portrait` for the best people cut-outs if
your host has enough RAM — needs ~2 GB; `isnet-general-use` fits a 512 MB free
tier).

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

# Higher quality than u2net; override with MODEL_NAME (e.g. birefnet-portrait).
MODEL_NAME = os.environ.get("MODEL_NAME", "isnet-general-use")
# Alpha matting cleans up edges (hair, fine detail). Slower but much nicer.
USE_ALPHA_MATTING = os.environ.get("ALPHA_MATTING", "1") not in ("0", "false", "")

app = FastAPI(
    title="EL COMMERCIO — Background Removal",
    description="Removes image backgrounds using rembg. Returns a transparent PNG.",
    version="2.0.0",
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

        _session = new_session(MODEL_NAME)
    return _session


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_NAME}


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
        from PIL import Image, ImageOps

        image = Image.open(io.BytesIO(data))
        image = ImageOps.exif_transpose(image).convert("RGBA")  # fix phone rotation

        kwargs = {"session": get_session()}
        if USE_ALPHA_MATTING:
            kwargs.update(
                alpha_matting=True,
                alpha_matting_foreground_threshold=270,
                alpha_matting_background_threshold=10,
                alpha_matting_erode_size=11,
            )
        result = remove(image, **kwargs)

        buf = io.BytesIO()
        result.save(buf, format="PNG")
    except Exception as exc:  # pragma: no cover - model/runtime errors
        raise HTTPException(500, detail="Could not process this image.") from exc

    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers={"Content-Disposition": 'inline; filename="transparent.png"'},
    )
