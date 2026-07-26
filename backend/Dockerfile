FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download the model so the first request isn't slow.
ARG MODEL_NAME=isnet-general-use
ENV MODEL_NAME=${MODEL_NAME}
RUN python -c "from rembg import new_session; new_session('${MODEL_NAME}')"

COPY main.py .

ENV ALLOWED_ORIGINS=http://localhost:3000
EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
