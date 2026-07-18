# Background Removal Service

FastAPI + [rembg](https://github.com/danielgatis/rembg) (u2net model). One
endpoint: `POST /remove-background` takes a multipart image (`file`) and
returns a transparent PNG.

## Requirements

**Python 3.10 – 3.12.** `onnxruntime` (rembg's engine) does not ship wheels
for newer Pythons yet. If your system Python is newer (e.g. 3.14), use the
Docker path or install Python 3.12 via `brew install python@3.12` /
[pyenv](https://github.com/pyenv/pyenv).

## Run locally

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

First request downloads the u2net model (~170 MB) to `~/.u2net` — give it a
minute.

## Run with Docker

```bash
docker build -t elc-bg-removal .
docker run -p 8000:8000 -e ALLOWED_ORIGINS=http://localhost:3000 elc-bg-removal
```

## Deploy free

- **Render free tier**: new Web Service → Docker → this folder. Set
  `ALLOWED_ORIGINS` to your Vercel URL. Free instances sleep after idle; the
  first request after a sleep takes ~30 s.
- **Hugging Face Spaces** (Docker space) also works free.
- Or just run it on a laptop at the registration desk during the event —
  set `NEXT_PUBLIC_BG_REMOVAL_API_URL` to that machine's LAN address.

## Test

```bash
curl http://localhost:8000/health
curl -X POST -F "file=@photo.jpg" http://localhost:8000/remove-background -o out.png
```
