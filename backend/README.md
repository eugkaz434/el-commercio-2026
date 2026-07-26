# Background Removal Service

FastAPI + [rembg](https://github.com/danielgatis/rembg). One endpoint:
`POST /remove-background` takes a multipart image (`file`) and returns a clean
transparent PNG.

## Quality

Defaults to the **`isnet-general-use`** model with **alpha matting** — far
sharper edges (hair, outlines) than the old `u2net`. It fits a 512 MB free
tier. For the very best people cut-outs, set `MODEL_NAME=birefnet-portrait`
(needs ~2 GB RAM — use a paid instance or run locally).

Tune with env vars:

| Var | Default | Notes |
|-----|---------|-------|
| `MODEL_NAME` | `isnet-general-use` | `birefnet-portrait`, `birefnet-general`, `u2net`, `isnet-general-use` |
| `ALPHA_MATTING` | `1` | `0` disables edge refinement (faster, rougher) |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | comma-separated site URLs |

## Requirements

**Python 3.10 – 3.12** (onnxruntime constraint). If your system Python is newer,
use Docker or install 3.12 via `brew install python@3.12`.

## Run locally

```bash
cd backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

First request downloads the model (~170 MB) — give it a minute.

## Deploy free on Render (recommended)

1. Push this repo to GitHub (already done).
2. Go to **https://render.com** → sign up (free) → **New → Blueprint**.
3. Connect the `el-commercio-2026` repo. Render reads `backend/render.yaml`
   and creates the service on the **free** plan.
4. When it asks, set **`ALLOWED_ORIGINS`** to your Vercel site URL
   (e.g. `https://el-commercio-2026.vercel.app`).
5. Deploy. You'll get a URL like `https://elc-bg-removal.onrender.com`.
6. In **Vercel → your project → Settings → Environment Variables**, add
   `NEXT_PUBLIC_BG_REMOVAL_API_URL` = that Render URL, and redeploy.

> Free instances sleep after ~15 min idle; the first photo after waking takes
> ~30 s while it starts up, then it's fast. Fine for a school fest.

Alternatively, **Hugging Face Spaces** (Docker space) also hosts it free, or run
it on a laptop at the registration desk during the event.

## Test

```bash
curl http://localhost:8000/health
curl -X POST -F "file=@photo.jpg" http://localhost:8000/remove-background -o out.png
```
