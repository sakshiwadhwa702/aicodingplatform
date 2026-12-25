"""
Compatibility facade re-exporting deterministic AST and Gemini Socratic helpers
from `backend/services/ast_analyzer.py` and `backend/services/gemini_service.py`.
"""

try:
    from services.ast_analyzer import analyze_js_ts_ast_heuristic, analyze_python_ast
    from services.gemini_service import (
        evaluate_defense_answer,
        generate_grounded_defense_questions,
        generate_socratic_hint,
        is_gemini_configured,
        socratic_guardrail,
    )
except ImportError:
    from backend.services.ast_analyzer import analyze_js_ts_ast_heuristic, analyze_python_ast
    from backend.services.gemini_service import (
        evaluate_defense_answer,
        generate_grounded_defense_questions,
        generate_socratic_hint,
        is_gemini_configured,
        socratic_guardrail,
    )

__all__ = [
    "analyze_python_ast",
    "analyze_js_ts_ast_heuristic",
    "socratic_guardrail",
    "generate_socratic_hint",
    "generate_grounded_defense_questions",
    "evaluate_defense_answer",
    "is_gemini_configured",
]
