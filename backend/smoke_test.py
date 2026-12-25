"""
Saturn.ai Backend Smoke Test (backend/smoke_test.py)
Verifies every core endpoint against a running FastAPI server (default: http://127.0.0.1:8000).
Usage:
    python backend/smoke_test.py
"""

import argparse
import sys
import requests


def run_check(name: str, fn):
    try:
        detail = fn()
        print(f"[PASS] {name:<36} -> {detail}")
        return True
    except Exception as exc:
        print(f"[FAIL] {name:<36} -> {exc}")
        return False


def main():
    parser = argparse.ArgumentParser(description="Smoke-test live Saturn.ai FastAPI endpoints")
    parser.add_argument("--base-url", default="http://127.0.0.1:8000", help="FastAPI base URL")
    args = parser.parse_args()
    base = args.base_url.rstrip("/")

    results = []

    def check_health():
        r = requests.get(f"{base}/health", timeout=6)
        assert r.status_code == 200, f"status={r.status_code}"
        d = r.json()
        assert d.get("status") == "ok" and d.get("problems_count", 0) >= 2900
        return f"problems={d['problems_count']} gemini={d.get('gemini_status')}"

    def check_problems():
        r = requests.get(f"{base}/api/problems?track=rag_debug&page=1&limit=20", timeout=6)
        assert r.status_code == 200
        d = r.json()
        assert d.get("total", 0) >= 2
        return f"rag_debug_count={d['total']}"

    def check_problem_detail():
        r = requests.get(f"{base}/api/problems/rag-100-cosine-chunk-debug", timeout=6)
        assert r.status_code == 200
        p = r.json()["problem"]
        assert p.get("buggy_code")
        return f"title={p['title'][:36]}"

    def check_execute():
        code = (
            "class Solution:\n"
            "    def twoSum(self, nums, target):\n"
            "        seen = {}\n"
            "        for i, n in enumerate(nums):\n"
            "            if target - n in seen: return [seen[target - n], i]\n"
            "            seen[n] = i\n"
            "        return []\n"
        )
        r = requests.post(
            f"{base}/api/execute",
            json={"language": "python", "problem_slug": "two-sum", "code": code, "mode": "submit"},
            timeout=12,
        )
        assert r.status_code == 200
        d = r.json()
        assert d.get("passed") is True and d.get("sls", {}).get("sls_score_1000", 0) >= 600
        return f"passed={d['passed']} sls_1000={d['sls']['sls_score_1000']}"

    def check_mentor():
        r = requests.post(
            f"{base}/api/mentor/hint",
            json={
                "problem_slug": "two-sum",
                "problem_title": "Two Sum",
                "language": "python",
                "code": "def f(nums):\n  for i in nums:\n    for j in nums:\n      pass\n",
            },
            timeout=10,
        )
        assert r.status_code == 200
        d = r.json()
        assert d.get("hint") and "```" not in d["hint"]
        return f"provider={d.get('provider')}"

    state = {}

    def check_defense_generate():
        r = requests.post(
            f"{base}/api/defense/generate",
            json={
                "source_type": "editor",
                "language": "python",
                "code": "def twoSum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i\n",
                "num_questions": 3,
            },
            timeout=10,
        )
        assert r.status_code == 200
        d = r.json()
        assert len(d.get("questions", [])) == 3
        state["session_id"] = d["session_id"]
        state["question"] = d["questions"][0]["question"]
        return f"session_id={state['session_id']}"

    def check_defense_evaluate():
        r = requests.post(
            f"{base}/api/defense/evaluate",
            json={
                "session_id": state["session_id"],
                "question_id": 1,
                "question": state["question"],
                "answer": "Using a hash map `seen` reduces lookups inside `twoSum` from O(N^2) to O(N) time complexity and O(N) extra space, handling duplicates cleanly.",
            },
            timeout=10,
        )
        assert r.status_code == 200
        d = r.json()
        assert 0 <= d.get("score", -1) <= 10 and d.get("feedback")
        return f"score={d['score']}/10 provider={d.get('provider')}"

    def check_badge_scan():
        r = requests.post(
            f"{base}/api/badge/scan",
            json={"repo_url": "https://github.com/fastapi/full-stack-fastapi-template", "tier": "intermediate"},
            timeout=25,
        )
        assert r.status_code == 200
        d = r.json()
        assert d.get("badge_id") and len(d.get("sha256_hash", "")) == 64
        svg_r = requests.get(f"{base}{d['svg_url']}", timeout=6)
        assert svg_r.status_code == 200 and "<svg" in svg_r.text
        return f"badge_id={d['badge_id']} score={d['overall_score']}"

    def check_telemetry():
        r = requests.post(
            f"{base}/api/telemetry/sync",
            json={"session_id": "smoke-session", "tab_switches": 0, "gaze_away_count": 0, "paste_spikes": 0, "self_typed_chars": 100, "pasted_chars": 0},
            timeout=6,
        )
        assert r.status_code == 200
        assert r.json().get("authenticity_score") == 100.0
        return "authenticity=100.0"

    checks = [
        ("GET /health", check_health),
        ("GET /api/problems?track=rag_debug", check_problems),
        ("GET /api/problems/{slug}", check_problem_detail),
        ("POST /api/execute", check_execute),
        ("POST /api/mentor/hint", check_mentor),
        ("POST /api/defense/generate", check_defense_generate),
        ("POST /api/defense/evaluate", check_defense_evaluate),
        ("POST /api/badge/scan + .svg", check_badge_scan),
        ("POST /api/telemetry/sync", check_telemetry),
    ]

    for name, fn in checks:
        results.append(run_check(name, fn))

    passed = sum(1 for r in results if r)
    print(f"\nSmoke Test Summary: {passed}/{len(results)} PASSED")
    sys.exit(0 if all(results) else 1)


if __name__ == "__main__":
    main()
