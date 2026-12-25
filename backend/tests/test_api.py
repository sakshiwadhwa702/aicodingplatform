import os
import sys
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

import badge_scanner  # noqa: E402
from main import app  # noqa: E402
from runner import ensure_db_ready  # noqa: E402

ensure_db_ready()
client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["problems_count"] >= 2918


def test_list_problems_dsa_and_ml_tracks():
    # All tracks
    resp_all = client.get("/api/problems?limit=50&page=1")
    assert resp_all.status_code == 200
    all_data = resp_all.json()
    assert all_data["total"] >= 2918
    assert "Google" in all_data["companies"]

    # ML Debug track
    resp_ml = client.get("/api/problems?track=ml_debug")
    assert resp_ml.status_code == 200
    ml_data = resp_ml.json()
    slugs = {p["slug"] for p in ml_data["problems"]}
    assert "ml-100-churn-pipeline-debug" in slugs
    assert "ml-100-inference-eval-pipeline-debug" in slugs

    # MANGO company filter
    resp_google = client.get("/api/problems?company=Google&limit=20")
    assert resp_google.status_code == 200
    g_data = resp_google.json()
    assert g_data["total"] >= 5
    for p in g_data["problems"]:
        assert "Google" in p["company_tags"]


def test_get_ml_debug_problem_detail_has_buggy_code():
    resp = client.get("/api/problems/ml-100-churn-pipeline-debug")
    assert resp.status_code == 200
    prob = resp.json()["problem"]
    assert prob["track"] == "ml_debug"
    assert prob["buggy_code"] and len(prob["buggy_code"].splitlines()) >= 60
    assert prob["has_hidden_assertions"] is True
    assert len(prob["company_tags"]) >= 1


def test_execute_python_dsa_pass_and_syntax_error():
    good_code = """
class Solution:
    def twoSum(self, nums, target):
        seen = {}
        for i, num in enumerate(nums):
            diff = target - num
            if diff in seen:
                return [seen[diff], i]
            seen[num] = i
        return []
"""
    resp = client.post(
        "/api/execute",
        json={
            "language": "python",
            "problem_slug": "two-sum",
            "code": good_code,
            "mode": "submit",
            "telemetry": {"selfTypedChars": 180, "pastedChars": 0, "pasteEvents": 0, "keystrokeCount": 90, "wpm": 72},
        },
    )
    assert resp.status_code == 200
    res = resp.json()
    assert res["passed"] is True
    assert res["sls"]["logic_score"] >= 60
    assert res["ast_analysis"]["valid"] is True

    bad_code = "class Solution:\n    def twoSum(self, nums, target)\n        return []\n"
    resp_err = client.post(
        "/api/execute",
        json={"language": "python", "problem_slug": "two-sum", "code": bad_code, "mode": "run"},
    )
    assert resp_err.status_code == 200
    err_data = resp_err.json()
    assert err_data["status"] == "syntax_error"
    assert err_data["error"]["line"] >= 1


def test_execute_js_dsa_pass():
    js_code = """
var twoSum = function(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const diff = target - nums[i];
        if (map.has(diff)) return [map.get(diff), i];
        map.set(nums[i], i);
    }
    return [];
};
"""
    resp = client.post(
        "/api/execute",
        json={"language": "javascript", "problem_slug": "two-sum", "code": js_code, "mode": "run"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["passed"] is True


def test_execute_ml_100_line_buggy_fails_and_fixed_passes():
    # Fetch starter (buggy) code -> must FAIL hidden ML assertions
    detail = client.get("/api/problems/ml-100-churn-pipeline-debug").json()["problem"]
    buggy = detail["code_snippets"]["python"]
    resp_buggy = client.post(
        "/api/execute",
        json={"language": "python", "problem_slug": "ml-100-churn-pipeline-debug", "code": buggy, "mode": "run"},
    )
    assert resp_buggy.status_code == 200
    assert resp_buggy.json()["passed"] is False

    # Fixed version -> must PASS hidden ML assertions
    fixed_code = """
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

def build_synthetic_churn_df(n_rows=300, seed=42):
    rng = np.random.default_rng(seed)
    tenure = rng.integers(1, 60, size=n_rows).astype(float)
    spend = rng.normal(75.0, 22.0, size=n_rows)
    tickets = rng.poisson(1.8, size=n_rows).astype(float)
    logits = 0.04 * (30 - tenure) + 0.03 * (spend - 75.0) + 0.45 * tickets - 0.5
    probs = 1.0 / (1.0 + np.exp(-logits))
    churn = (rng.random(n_rows) < probs).astype(int)
    df = pd.DataFrame({
        "tenure_months": tenure,
        "monthly_spend": spend,
        "support_tickets": tickets,
        "churn": churn,
    })
    df.loc[::15, "monthly_spend"] = np.nan
    return df

def train_and_evaluate_churn(df):
    feature_cols = ["tenure_months", "monthly_spend", "support_tickets"]
    clean_df = df.copy()
    X = clean_df[feature_cols].copy()
    y = clean_df["churn"].to_numpy()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    train_medians = X_train.median(numeric_only=True)
    X_train = X_train.fillna(train_medians)
    X_test = X_test.fillna(train_medians)
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    clf = LogisticRegression(max_iter=500, random_state=42)
    clf.fit(X_train_scaled, y_train)
    probs = clf.predict_proba(X_test_scaled)[:, 1]
    auc = float(roc_auc_score(y_test, probs))
    return {
        "roc_auc": round(auc, 4),
        "n_train": int(len(X_train)),
        "n_test": int(len(X_test)),
        "feature_names": feature_cols,
        "has_leakage": False,
    }
"""
    resp_fixed = client.post(
        "/api/execute",
        json={"language": "python", "problem_slug": "ml-100-churn-pipeline-debug", "code": fixed_code, "mode": "submit"},
    )
    assert resp_fixed.status_code == 200
    fixed_res = resp_fixed.json()
    assert fixed_res["passed"] is True, fixed_res
    assert fixed_res["sls"]["logic_score"] >= 70


def test_mentor_hint_no_code_leak():
    resp = client.post(
        "/api/mentor/hint",
        json={
            "problem_slug": "two-sum",
            "problem_title": "Two Sum",
            "language": "python",
            "code": "class Solution:\n    def twoSum(self, nums, target):\n        for i in range(len(nums)):\n            for j in range(len(nums)):\n                pass\n",
            "user_question": "Why is my loop slow?",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "success"
    assert len(data["hint"]) > 10
    assert "```" not in data["hint"]


def test_badge_scan_json_and_svg():
    fake_snapshot = {
        "owner": "saturn",
        "repo": "demo-ml-service",
        "default_branch": "main",
        "tree_paths": [
            "README.md",
            "LICENSE",
            "requirements.txt",
            "app/main.py",
            "tests/test_app.py",
        ],
        "commits": [
            {"sha": "abc1234", "author": "Geeta", "message": "feat: add AST validator", "date": "2026-10-01"},
            {"sha": "def5678", "author": "Geeta", "message": "test: verify leakage guard", "date": "2026-10-02"},
        ],
        "sampled_files": {
            "app/main.py": "def run_service():\n    try:\n        return {'ok': True}\n    except Exception as exc:\n        raise RuntimeError(str(exc))\n",
            "tests/test_app.py": "def test_ok():\n    assert True\n",
        },
        "data_source": "github_api",
    }

    with patch.object(badge_scanner, "_fetch_github_snapshot", return_value=fake_snapshot):
        scan_resp = client.post(
            "/api/badge/scan",
            json={
                "repo_url": "https://github.com/saturn/demo-ml-service",
                "tier": "advanced",
                "defense_answers": [
                    {
                        "id": "dq-1",
                        "question": "Explain app/main.py",
                        "answer": "We isolated request validation and exception boundaries in app/main.py using explicit RuntimeError propagation so invalid payloads fail fast with predictable complexity.",
                    },
                    {
                        "id": "dq-2",
                        "question": "Explain commit modularity",
                        "answer": "Separating AST validation commits from test commits keeps schema invariants decoupled and allows unit assertions to catch leakage regressions.",
                    },
                    {
                        "id": "dq-3",
                        "question": "Explain scalability",
                        "answer": "Stateless workers bound memory overhead and cache AST summaries to minimize latency spikes under concurrency.",
                    },
                ],
            },
        )
    assert scan_resp.status_code == 200
    badge_data = scan_resp.json()
    badge_id = badge_data["badge_id"]
    assert badge_data["score"] >= 70
    assert len(badge_data["sha256_hash"]) == 64

    json_resp = client.get(f"/api/badge/{badge_id}")
    assert json_resp.status_code == 200
    assert json_resp.json()["badge"]["badge_id"] == badge_id

    svg_resp = client.get(f"/api/badge/{badge_id}.svg")
    assert svg_resp.status_code == 200
    assert "image/svg+xml" in svg_resp.headers["content-type"]
    assert "<svg" in svg_resp.text


def test_telemetry_sync():
    resp = client.post(
        "/api/telemetry/sync",
        json={
            "session_id": "pytest-session-1",
            "tab_switches": 1,
            "gaze_away_count": 2,
            "paste_spikes": 0,
            "self_typed_chars": 240,
            "pasted_chars": 0,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "success"
    assert 0 <= data["authenticity_score"] <= 100


def test_ai_agents_and_system_design_courses_and_execution():
    ai_list = client.get("/api/problems?track=ai_agents").json()
    sys_list = client.get("/api/problems?track=system_design").json()
    assert ai_list["total"] >= 3
    assert sys_list["total"] >= 3

    sys_code = """
from collections import deque

class Solution:
    def allow_requests(self, timestamps, limit, window):
        q = deque()
        res = []
        for t in timestamps:
            while q and q[0] <= t - window:
                q.popleft()
            if len(q) < limit:
                q.append(t)
                res.append(True)
            else:
                res.append(False)
        return res
"""
    exec_resp = client.post(
        "/api/execute",
        json={"language": "python", "problem_slug": "sys-token-bucket-rate-limiter", "code": sys_code, "mode": "submit"},
    )
    assert exec_resp.status_code == 200
    assert exec_resp.json()["passed"] is True


def test_interview_start_and_evaluate():
    start = client.post(
        "/api/interview/start",
        json={"track": "ai_agents", "company": "OpenAI", "difficulty": "Medium"},
    )
    assert start.status_code == 200
    s_data = start.json()
    assert len(s_data["rounds"]) == 4

    r0 = s_data["rounds"][0]
    ev = client.post(
        "/api/interview/evaluate",
        json={
            "track": "ai_agents",
            "question": r0["question"],
            "expected_keywords": r0["expected_keywords"],
            "answer": "We enforce max_steps and token budget limits, track repeated tool+arg hashes for loop detection, and use fallback circuit breakers on timeout.",
        },
    )
    assert ev.status_code == 200
    e_data = ev.json()
    assert e_data["status"] == "success"
    assert e_data["score"] >= 60


def test_rag_debug_and_sls_1000_scale():
    rag_list = client.get("/api/problems?track=rag_debug").json()
    assert rag_list["total"] >= 2

    buggy_detail = client.get("/api/problems/rag-100-cosine-chunk-debug").json()["problem"]
    resp_buggy = client.post(
        "/api/execute",
        json={"language": "python", "problem_slug": "rag-100-cosine-chunk-debug", "code": buggy_detail["code_snippets"]["python"], "mode": "run"},
    )
    assert resp_buggy.status_code == 200
    assert resp_buggy.json()["passed"] is False
    assert resp_buggy.json().get("socratic_hint")

    fixed_rag = """
import numpy as np


def chunk_document(text, chunk_size=120, overlap=30):
    words = text.split()
    if not words:
        return []
    chunks = []
    i = 0
    step = max(1, chunk_size - min(overlap, max(0, chunk_size - 1)))
    while i < len(words):
        chunks.append(' '.join(words[i : i + chunk_size]))
        if i + chunk_size >= len(words):
            break
        i += step
    return chunks


def cosine_similarity_matrix(doc_embeddings, query_embedding):
    D = np.asarray(doc_embeddings, dtype=np.float64)
    q = np.asarray(query_embedding, dtype=np.float64).reshape(-1)
    q_norm = float(np.linalg.norm(q))
    d_norms = np.linalg.norm(D, axis=1)
    denom = d_norms * q_norm
    raw_dots = D @ q
    return np.where(denom == 0.0, 0.0, raw_dots / np.where(denom == 0.0, 1.0, denom))


def retrieve_top_k(doc_embeddings, chunks, query_embedding, k=3, min_score=0.1):
    scores = cosine_similarity_matrix(doc_embeddings, query_embedding)
    order = np.argsort(-scores)
    picked = []
    for idx in order:
        sc = float(scores[idx])
        if sc >= min_score:
            picked.append({'id': int(idx), 'text': chunks[int(idx)], 'score': round(sc, 4)})
        if len(picked) >= k:
            break
    return picked


def assemble_context(retrieved_items, max_chars=240):
    seen_ids = set()
    parts = []
    cur_len = 0
    for item in retrieved_items:
        cid = item.get('id')
        if cid in seen_ids:
            continue
        seen_ids.add(cid)
        txt = item['text']
        sep = '\\n---\\n' if parts else ''
        if cur_len + len(sep) + len(txt) <= max_chars:
            parts.append(txt)
            cur_len += len(sep) + len(txt)
    return '\\n---\\n'.join(parts)
"""
    resp_ok = client.post(
        "/api/execute",
        json={"language": "python", "problem_slug": "rag-100-cosine-chunk-debug", "code": fixed_rag, "mode": "submit"},
    )
    assert resp_ok.status_code == 200
    d = resp_ok.json()
    assert d["passed"] is True, d
    assert d["sls"]["sls_score_1000"] >= 700


def test_spoken_defense_generate_evaluate_and_422_validation():
    gen = client.post(
        "/api/defense/generate",
        json={
            "source_type": "editor",
            "language": "python",
            "code": "def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n",
            "num_questions": 3,
        },
    )
    assert gen.status_code == 200
    gd = gen.json()
    assert gd["session_id"].startswith("DEF-")
    assert len(gd["questions"]) == 3

    ev = client.post(
        "/api/defense/evaluate",
        json={
            "session_id": gd["session_id"],
            "question_id": 1,
            "question": gd["questions"][0]["question"],
            "answer": "binary_search runs in O(log N) time and O(1) space by halving the sorted search range; empty array fails lo <= hi and returns -1 cleanly.",
        },
    )
    assert ev.status_code == 200
    ed = ev.json()
    assert 6 <= ed["score"] <= 10
    assert ed["passed"] is True

    # Invalid payload triggers strict 422 validation
    bad = client.post("/api/badge/scan", json={"repo_url": "bad"})
    assert bad.status_code == 422
