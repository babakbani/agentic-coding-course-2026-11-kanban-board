"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.database import Base, engine
from backend.routers import boards, columns, cards

# Create all tables
Base.metadata.create_all(bind=engine)


def _add_missing_columns() -> None:
    """Add columns introduced after a database was first created.

    create_all() makes missing tables but never alters existing ones, so an
    older kanban.db would lack these and every card query would fail.
    """
    new_card_columns = {"emoji": "VARCHAR(32)", "alarm_at": "DATETIME"}
    with engine.begin() as conn:
        existing = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(cards)")}
        for name, sql_type in new_card_columns.items():
            if name not in existing:
                conn.exec_driver_sql(f"ALTER TABLE cards ADD COLUMN {name} {sql_type}")


_add_missing_columns()


# Colours the frontend used to give each new column automatically, in turn.
# There was never a way for a user to pick a column colour.
_OLD_AUTO_COLUMN_COLORS = (
    "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6",
)


def _run_data_migrations() -> None:
    """One-time data changes, tracked with SQLite's PRAGMA user_version.

    Version 1: clear the auto-assigned column colours, so those columns follow
    the colour scheme like the default ones. Runs once per database, so a
    colour set deliberately later (e.g. via PATCH /api/columns/:id) is kept.
    """
    with engine.begin() as conn:
        version = conn.exec_driver_sql("PRAGMA user_version").scalar() or 0
        if version < 1:
            placeholders = ", ".join("?" for _ in _OLD_AUTO_COLUMN_COLORS)
            conn.exec_driver_sql(
                f"UPDATE columns SET color = NULL WHERE upper(color) IN ({placeholders})",
                _OLD_AUTO_COLUMN_COLORS,
            )
            conn.exec_driver_sql("PRAGMA user_version = 1")


_run_data_migrations()

app = FastAPI(title="Kanban API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(boards.router, prefix="/api")
app.include_router(columns.router, prefix="/api")
app.include_router(cards.router, prefix="/api")


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
