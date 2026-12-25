"""
Compatibility facade re-exporting code execution engine from `backend/services/runner.py`.
"""

try:
    from services.runner import (
        compute_sls_score,
        ensure_db_ready,
        evaluate_authorship,
        execute_code_submission,
    )
except ImportError:
    from backend.services.runner import (
        compute_sls_score,
        ensure_db_ready,
        evaluate_authorship,
        execute_code_submission,
    )

__all__ = [
    "ensure_db_ready",
    "compute_sls_score",
    "evaluate_authorship",
    "execute_code_submission",
]
