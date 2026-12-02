# Kanban API (FastAPI + SQLite). Build from the project root:
#   docker build -f backend/Dockerfile .
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    KANBAN_DB_PATH=/data/kanban.db

WORKDIR /app

COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# The code imports itself as the `backend` package, so it lives at /app/backend
# and uvicorn runs from /app.
COPY backend/ backend/

RUN mkdir -p /data
VOLUME /data

EXPOSE 8000
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
