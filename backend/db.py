"""
Saturn.ai Normalized Database Layer (backend/db.py)
Supports PostgreSQL via DATABASE_URL with zero-config SQLite fallback (saturn_dsa.db).
Tables: problems, company_tags, submissions, defense_sessions, verification_badges, telemetry_events.
"""

import os
import uuid
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
    create_engine,
    text,
)
from sqlalchemy.orm import declarative_base, relationship, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
SQLITE_DB_PATH = BASE_DIR / "saturn_dsa.db"

try:
    from services.gemini_service import load_env_keys
    load_env_keys()
except Exception:
    pass

DATABASE_URL = os.getenv("DATABASE_URL") or f"sqlite:///{SQLITE_DB_PATH.as_posix()}"

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def utcnow():
    return datetime.now(timezone.utc)


class Problem(Base):
    __tablename__ = "problems"

    id = Column(Integer, primary_key=True, autoincrement=True)
    problem_id = Column(String(32), index=True)
    frontend_id = Column(String(32))
    slug = Column(String(255), unique=True, index=True, nullable=False)
    title = Column(String(255), index=True, nullable=False)
    difficulty = Column(String(32), index=True, nullable=False)
    track = Column(String(32), index=True, nullable=False, default="dsa")  # dsa | ml_debug | rag_debug | ai_agents | system_design
    topics = Column(JSON, nullable=False, default=list)
    description = Column(Text, nullable=False, default="")
    examples = Column(JSON, nullable=False, default=list)
    constraints = Column(JSON, nullable=False, default=list)
    starter_code = Column(JSON, nullable=False, default=dict)
    buggy_code = Column(Text, nullable=True)
    hints = Column(JSON, nullable=False, default=list)
    test_cases = Column(JSON, nullable=False, default=list)
    hidden_assertions = Column(Text, nullable=True)
    hidden_tests = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    company_tags = relationship("CompanyTag", back_populates="problem", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="problem")

    __table_args__ = (
        Index("ix_problems_track_difficulty", "track", "difficulty"),
    )


class CompanyTag(Base):
    __tablename__ = "company_tags"

    id = Column(Integer, primary_key=True, autoincrement=True)
    problem_id = Column(Integer, ForeignKey("problems.id", ondelete="CASCADE"), nullable=False, index=True)
    company_name = Column(String(64), nullable=False, index=True)
    frequency_rank = Column(Integer, nullable=False, default=1)

    problem = relationship("Problem", back_populates="company_tags")

    __table_args__ = (
        Index("ix_company_problem_unique", "company_name", "problem_id"),
    )


class Submission(Base):
    __tablename__ = "submissions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String(128), nullable=False, index=True, default="geetawadhwa")
    problem_id = Column(Integer, ForeignKey("problems.id", ondelete="SET NULL"), nullable=True, index=True)
    slug = Column(String(255), nullable=True, index=True)
    language = Column(String(32), nullable=False)
    code = Column(Text, nullable=False)
    passed = Column(Boolean, nullable=False, default=False)
    runtime_ms = Column(Float, nullable=False, default=0.0)
    ast_score = Column(Integer, nullable=False, default=0)
    sls_score = Column(Integer, nullable=False, default=0)
    error_output = Column(Text, nullable=True)
    authorship_verdict = Column(String(64), nullable=False, default="VERIFIED_SELF_WRITTEN")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    problem = relationship("Problem", back_populates="submissions")


class DefenseSession(Base):
    __tablename__ = "defense_sessions"

    session_id = Column(String(64), primary_key=True, default=lambda: f"DEF-{uuid.uuid4().hex[:10].upper()}")
    source_type = Column(String(32), nullable=False, default="editor")  # "editor" | "github_repo"
    ast_summary = Column(JSON, nullable=False, default=dict)
    questions_json = Column(JSON, nullable=False, default=list)
    answers_json = Column(JSON, nullable=False, default=list)
    overall_score = Column(Integer, nullable=False, default=0)
    passed = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class VerificationBadge(Base):
    __tablename__ = "verification_badges"

    badge_id = Column(String(64), primary_key=True, default=lambda: str(uuid.uuid4()))
    repo_url = Column(String(512), nullable=False, index=True)
    owner_repo = Column(String(255), nullable=False)
    tier = Column(String(32), nullable=False)  # "basic" | "intermediate" | "advanced"
    score = Column(Integer, nullable=False)
    basic_score = Column(Integer, nullable=False, default=0)
    intermediate_score = Column(Integer, nullable=False, default=0)
    advanced_score = Column(Integer, nullable=False, default=0)
    defense_summary = Column(JSON, nullable=False, default=dict)
    audit_json = Column(JSON, nullable=False, default=dict)
    sha256_hash = Column(String(128), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class TelemetryEvent(Base):
    __tablename__ = "telemetry_events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    session_id = Column(String(128), nullable=False, index=True)
    tab_switches = Column(Integer, nullable=False, default=0)
    gaze_away_count = Column(Integer, nullable=False, default=0)
    paste_spikes = Column(Integer, nullable=False, default=0)
    self_typed_chars = Column(Integer, nullable=False, default=0)
    pasted_chars = Column(Integer, nullable=False, default=0)
    authenticity_score = Column(Float, nullable=False, default=100.0)
    created_at = Column(DateTime(timezone=True), default=utcnow)


def _ensure_sqlite_columns():
    """Safely adds newly introduced columns when upgrading an existing SQLite file."""
    if not DATABASE_URL.startswith("sqlite"):
        return
    migrations = [
        ("problems", "hidden_tests", "TEXT"),
        ("submissions", "slug", "VARCHAR(255)"),
        ("submissions", "error_output", "TEXT"),
        ("verification_badges", "audit_json", "JSON"),
    ]
    with engine.begin() as conn:
        for table, col, col_type in migrations:
            rows = conn.execute(text(f"PRAGMA table_info({table})")).fetchall()
            existing = {r[1] for r in rows}
            if col not in existing:
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}"))


def init_db():
    Base.metadata.create_all(bind=engine)
    _ensure_sqlite_columns()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
