"""
Saturn.ai Gemini Service (backend/services/gemini_service.py)
Powered by `google-genai` (`gemini-2.5-flash`) with .env loading, retry/backoff,
graceful fallback when API key is missing or rate-limited, strict Socratic guardrails,
and AST-grounded spoken/typed code defense generation & evaluation.
"""

import json
import os
import re
import time
from pathlib import Path
from typing import Any, Dict, List, Optional


def load_env_keys() -> None:
    """Loads environment variables from project .env / .env.local if not already exported."""
    root = Path(__file__).resolve().parent.parent.parent
    for fname in (".env", ".env.local"):
        fpath = root / fname
        if not fpath.exists():
            continue
        try:
            for raw_line in fpath.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                key = k.strip()
                val = v.strip().strip('"').strip("'")
                if key and val and not os.environ.get(key):
                    os.environ[key] = val
        except Exception:
            pass


def get_gemini_key(explicit_key: Optional[str] = None) -> str:
    load_env_keys()
    candidate = (explicit_key or "").strip() or os.getenv("GEMINI_API_KEY", "").strip()
    return candidate


def is_gemini_configured(explicit_key: Optional[str] = None) -> bool:
    return bool(get_gemini_key(explicit_key))


def socratic_guardrail(text: str) -> str:
    """Strips accidental fenced code blocks from mentor hints."""
    cleaned = re.sub(r"```[\s\S]*?```", "[code block withheld by Dot.ai Socratic Guardrail]", text or "")
    return cleaned.strip()


def _call_gemini_text(
    prompt: str,
    api_key: Optional[str] = None,
    retries: int = 2,
) -> Optional[str]:
    key = get_gemini_key(api_key)
    if not key.startswith("AIza"):
        return None
    try:
        from google import genai
    except Exception:
        return None

    client = genai.Client(api_key=key)
    for attempt in range(retries + 1):
        try:
            resp = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
            )
            txt = getattr(resp, "text", None)
            if txt and txt.strip():
                return txt.strip()
        except Exception:
            if attempt < retries:
                time.sleep(0.4 * (attempt + 1))
    return None


def generate_socratic_hint(
    problem_title: str,
    problem_hints: List[str],
    language: str,
    code: str,
    ast_summary: Dict[str, Any],
    exec_error: Optional[Dict[str, Any]] = None,
    authorship: Optional[Dict[str, Any]] = None,
    user_question: str = "",
    api_key: Optional[str] = None,
) -> Dict[str, Any]:
    """Socratic Hint Mode: NEVER outputs code blocks; always degrades cleanly to AST fallback."""
    prompt = (
        "You are Dot.ai, the Socratic Engineering Mentor inside Saturn.ai.\n"
        "STRICT RULES:\n"
        "1. NEVER write code blocks, fenced code (```), or full solutions.\n"
        "2. Respond in 2-3 concise, guiding sentences or Socratic questions.\n"
        f"Problem: {problem_title}\n"
        f"Reference Hints: {problem_hints[:3]}\n"
        f"Language: {language}\n"
        f"AST Summary: {ast_summary}\n"
        f"Execution Error: {exec_error}\n"
        f"Authorship Telemetry: {authorship}\n"
        f"User Question: {user_question or 'Guide me on my next debugging or optimization step.'}\n"
        f"Developer Code:\n{code[:2500]}"
    )

    ai_text = _call_gemini_text(prompt, api_key=api_key)
    if ai_text:
        return {
            "status": "success",
            "provider": "gemini-2.5-flash",
            "hint": socratic_guardrail(ai_text),
        }

    # Deterministic fallback when key missing or rate-limited
    if authorship and authorship.get("verdict") == "COPY_PASTE_DETECTED":
        return {
            "status": "success",
            "provider": "smart-ast",
            "hint": (
                f"Copy-paste detected ({authorship.get('pasted_chars', 0)} pasted chars). "
                f"Before submitting '{problem_title}', explain in your own words why the chosen invariant handles edge cases cleanly."
            ),
        }

    if exec_error:
        return {
            "status": "success",
            "provider": "smart-ast",
            "hint": (
                f"Line {exec_error.get('line', 1)} raised {exec_error.get('type', 'Error')} "
                f"({exec_error.get('message', '')}). Inspect variable state and return shapes right around line {exec_error.get('line', 1)}."
            ),
        }

    if ast_summary.get("max_loop_depth", 0) >= 2:
        return {
            "status": "success",
            "provider": "smart-ast",
            "hint": (
                f"AST detected nested loop depth {ast_summary['max_loop_depth']} ({ast_summary.get('estimated_complexity')}). "
                "Can you precompute or store seen elements in a hash map/set to eliminate the inner scan?"
            ),
        }

    if problem_hints:
        return {"status": "success", "provider": "smart-ast", "hint": socratic_guardrail(problem_hints[0])}

    return {
        "status": "success",
        "provider": "smart-ast",
        "hint": f"Break '{problem_title}' into state initialization, invariant update, and boundary assertions, then re-run tests.",
    }


def generate_grounded_defense_questions(
    source_type: str,
    ast_summary: Dict[str, Any],
    code: str = "",
    repo_summary: str = "",
    num_questions: int = 3,
    api_key: Optional[str] = None,
) -> Dict[str, Any]:
    """Generates 3-5 spoken/written defense questions anchored to exact AST functions & line ranges."""
    n_q = max(3, min(5, int(num_questions)))
    funcs = ast_summary.get("functions") or []
    classes = ast_summary.get("classes") or []
    complexity = ast_summary.get("estimated_complexity", "O(N)")

    prompt = (
        f"You are conducting a spoken code & architecture defense ({source_type}).\n"
        f"Generate exactly {n_q} concise technical defense questions grounded in the AST summary below.\n"
        "Focus on exact function names, line ranges, Big-O complexity, edge cases, and failure handling.\n"
        "Return JSON only: {\"questions\": [{\"id\": 1, \"target\": \"func/lines\", \"question\": \"...\"}]}\n"
        f"AST Summary: {json.dumps(ast_summary)}\n"
        f"Repo Summary: {repo_summary[:1200]}\n"
        f"Code:\n{code[:3000]}"
    )

    ai_text = _call_gemini_text(prompt, api_key=api_key)
    if ai_text:
        m = re.search(r"\{[\s\S]*\}", ai_text)
        if m:
            try:
                parsed = json.loads(m.group(0))
                qs = parsed.get("questions") or []
                if len(qs) >= 3:
                    return {
                        "provider": "gemini-2.5-flash",
                        "questions": [
                            {
                                "id": idx + 1,
                                "target": str(q.get("target") or "AST Module"),
                                "question": str(q.get("question") or ""),
                            }
                            for idx, q in enumerate(qs[:n_q])
                        ],
                    }
            except Exception:
                pass

    # Deterministic AST-anchored fallback questions
    questions: List[Dict[str, Any]] = []
    for idx, fn in enumerate(funcs[:n_q]):
        lr = f"Lines {fn.get('line_start', 1)}-{fn.get('line_end', 10)}"
        questions.append({
            "id": idx + 1,
            "target": f"{fn['name']} ({lr})",
            "question": (
                f"Walk through `{fn['name']}` ({lr}): what are its time/space trade-offs (AST: {complexity}), "
                "and how does it handle empty, duplicate, or invalid inputs?"
            ),
        })

    if len(questions) < n_q and classes:
        cls = classes[0]
        questions.append({
            "id": len(questions) + 1,
            "target": f"class {cls['name']} (Lines {cls.get('line_start', 1)}-{cls.get('line_end', 20)})",
            "question": (
                f"Explain state management and encapsulation inside `{cls['name']}` — "
                "what breaks under concurrent updates or large inputs?"
            ),
        })

    fallback_prompts = [
        (
            "Complexity & Bottleneck",
            f"Your code's AST loop complexity is `{complexity}` with {ast_summary.get('branch_count', 0)} branches. "
            "Could a different data structure reduce worst-case latency or memory pressure?"
        ),
        (
            "Error Handling & Resilience",
            f"AST detected {ast_summary.get('try_except_count', 0)} try/except boundaries. "
            "Identify the most likely runtime failure path and how you isolate it safely."
        ),
        (
            "Production & Scale Verification",
            f"Context: {repo_summary[:180] or 'Submitted implementation'}. "
            "What deterministic unit or integration assertions verify this module against silent regressions?"
        ),
    ]
    while len(questions) < n_q:
        t, q = fallback_prompts[len(questions) % len(fallback_prompts)]
        questions.append({"id": len(questions) + 1, "target": t, "question": q})

    return {"provider": "smart-ast", "questions": questions[:n_q]}


def evaluate_defense_answer(
    question: str,
    answer: str,
    ast_summary: Optional[Dict[str, Any]] = None,
    code_context: str = "",
    api_key: Optional[str] = None,
) -> Dict[str, Any]:
    """Defense Evaluation Mode: grades spoken/typed explanation 0-10 + feedback + followup_question."""
    ans = (answer or "").strip()
    if len(ans.split()) < 4:
        return {
            "score": 2,
            "passed": False,
            "provider": "smart-rubric",
            "feedback": "Explanation is too short. Describe specific variables, time/space complexity (Big-O), and edge-case behavior.",
            "followup_question": "Which exact variable or loop invariant prevents invalid state in this function?",
        }

    prompt = (
        "Evaluate this developer's spoken/typed code defense answer strictly for technical accuracy, trade-offs, and Big-O reasoning.\n"
        f"Question: {question}\n"
        f"AST Context: {json.dumps(ast_summary or {})}\n"
        f"Code Context:\n{code_context[:2000]}\n"
        f"Candidate Answer: {ans}\n"
        "Return JSON only: {\"score\": <int 0-10>, \"feedback\": \"<2 concise sentences>\", \"followup_question\": \"<targeted followup if score < 8 or empty string>\"}"
    )

    ai_text = _call_gemini_text(prompt, api_key=api_key)
    if ai_text:
        m = re.search(r"\{[\s\S]*\}", ai_text)
        if m:
            try:
                parsed = json.loads(m.group(0))
                score_10 = max(0, min(10, int(parsed.get("score", 7))))
                return {
                    "score": score_10,
                    "passed": score_10 >= 6,
                    "provider": "gemini-2.5-flash",
                    "feedback": str(parsed.get("feedback") or "Evaluated against AST code context."),
                    "followup_question": str(parsed.get("followup_question") or ""),
                }
            except Exception:
                pass

    # Deterministic technical rubric (0-10)
    lower = ans.lower()
    tech_terms = {
        "o(n)", "o(1)", "o(log", "o(n^2)", "complexity", "memory", "space", "hash", "map", "set",
        "edge", "empty", "null", "none", "exception", "try", "catch", "error", "lock", "atomic",
        "race", "loop", "invariant", "leakage", "split", "eval", "normalize", "cosine", "timeout",
    }
    fn_names = [str(f.get("name", "")).lower() for f in (ast_summary or {}).get("functions", []) if f.get("name")]
    hits = sum(1 for t in tech_terms if t in lower)
    fn_hits = sum(1 for fn in fn_names if fn in lower)
    words = len(ans.split())

    raw = (4 if words >= 20 else max(1, words // 5)) + min(4, hits) + min(2, fn_hits * 2)
    score_10 = max(1, min(10, raw))
    vague = score_10 < 7
    return {
        "score": score_10,
        "passed": score_10 >= 6,
        "provider": "smart-rubric",
        "feedback": (
            f"Strong defense ({score_10}/10): referenced key trade-offs and implementation details."
            if not vague
            else f"Partial defense ({score_10}/10): explain explicit Big-O complexity, edge cases, and failure handling to score higher."
        ),
        "followup_question": (
            f"How does `{fn_names[0]}` maintain its invariant on empty/duplicate inputs or O(N) memory limits?"
            if vague and fn_names
            else ("What happens if concurrency or payload size increases 100x?" if vague else "")
        ),
    }
