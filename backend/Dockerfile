FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download the u2net model so the first request isn't slow.
RUN python -c "from rembg import new_session; new_session('u2net')"

COPY main.py .

ENV ALLOWED_ORIGINS=http://localhost:3000
EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
