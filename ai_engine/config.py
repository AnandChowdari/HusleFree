"""Shared paths and environment loading for ai_engine.

Keys are read from real environment variables first, then from a `.env` file at the
repo root (or `ai_engine/.env`). `.env` is gitignored, so keys never get committed.
"""

from __future__ import annotations

import os
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
AI_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"

# Teammate-owned inputs (Nikhilesh). When missing, ai_engine uses synthetic data.
# First existing file wins: the team's multi-branch dataset, then the single-branch one.
DATASET_CANDIDATES = [DATA_DIR / "branch_queue_data2.csv", DATA_DIR / "branch_queue_data.csv"]
REAL_DATASET_PATH = next((p for p in DATASET_CANDIDATES if p.exists()), DATASET_CANDIDATES[-1])
VISIT_LOG_PATH = DATA_DIR / "visit_log.csv"
FEEDBACK_PATH = DATA_DIR / "feedback.csv"
STAFF_ROSTER_PATH = DATA_DIR / "staff_roster.csv"
PROFILE_PATH = AI_DIR / "ml" / "data_profile.json"
SOP_PATH = DATA_DIR / "bank_sop.md"

# ai_engine-owned artifacts.
MODEL_PATH = AI_DIR / "ml" / "branch_load_model.pkl"
METRICS_PATH = AI_DIR / "ml" / "model_metrics.json"

_ENV_LOADED = False


def load_env() -> None:
    """Load KEY=VALUE pairs from .env files without overriding real env vars."""
    global _ENV_LOADED
    if _ENV_LOADED:
        return
    _ENV_LOADED = True
    for env_file in (ROOT_DIR / ".env", AI_DIR / ".env"):
        if not env_file.exists():
            continue
        try:
            for raw in env_file.read_text(encoding="utf-8").splitlines():
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip().removeprefix("export ").strip()
                value = value.strip().strip('"').strip("'")
                if key and value and key not in os.environ:
                    os.environ[key] = value
        except OSError:
            continue


def env(name: str, default: str = "") -> str:
    load_env()
    return os.environ.get(name, default).strip()


def env_flag(name: str, default: bool = False) -> bool:
    value = env(name, "1" if default else "0").lower()
    return value in {"1", "true", "yes", "on"}
