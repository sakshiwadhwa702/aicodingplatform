"""
Saturn.ai Unified Database Seeder (backend/seed_all.py)
1. Loads all 2,913 problems from neenza/leetcode-problems (merged_problems.json) into `problems` (track='dsa').
2. Imports MANGO/MAANG company tags (Meta, Apple, Nvidia, Google, OpenAI, Amazon, Microsoft) into `company_tags`
   with graceful fallback if an external company_tags.json file is absent.
3. Seeds a curated AI/ML Practice & 100-Line Buggy ML Debugging track (track='ml_debug') with hidden pytest-style assertions.
"""

import ast
import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

try:
    from db import BASE_DIR, CompanyTag, Problem, SessionLocal, init_db
except ImportError:
    from backend.db import BASE_DIR, CompanyTag, Problem, SessionLocal, init_db

MERGED_JSON_PATH = BASE_DIR / "merged_problems.json"
COMPANY_TAGS_JSON_PATH = BASE_DIR / "company_tags.json"

PRIORITY_SLUGS = [
    "longest-substring-without-repeating-characters",
    "two-sum",
    "valid-parentheses",
    "best-time-to-buy-and-sell-stock",
    "valid-anagram",
    "contains-duplicate",
    "group-anagrams",
    "top-k-frequent-elements",
    "product-of-array-except-self",
    "valid-palindrome",
    "3sum",
    "container-with-most-water",
    "longest-repeating-character-replacement",
    "minimum-window-substring",
    "sliding-window-maximum",
    "binary-search",
    "search-in-rotated-sorted-array",
    "find-minimum-in-rotated-sorted-array",
    "koko-eating-bananas",
    "median-of-two-sorted-arrays",
    "reverse-linked-list",
    "merge-two-sorted-lists",
    "linked-list-cycle",
    "reorder-list",
    "remove-nth-node-from-end-of-list",
    "merge-k-sorted-lists",
    "lru-cache",
    "min-stack",
    "evaluate-reverse-polish-notation",
    "daily-temperatures",
    "car-fleet",
    "largest-rectangle-in-histogram",
    "invert-binary-tree",
    "maximum-depth-of-binary-tree",
    "diameter-of-binary-tree",
    "balanced-binary-tree",
    "same-tree",
    "subtree-of-another-tree",
    "lowest-common-ancestor-of-a-binary-search-tree",
    "binary-tree-level-order-traversal",
    "binary-tree-right-side-view",
    "validate-binary-search-tree",
    "kth-smallest-element-in-a-bst",
    "construct-binary-tree-from-preorder-and-inorder-traversal",
    "binary-tree-maximum-path-sum",
    "serialize-and-deserialize-binary-tree",
    "implement-trie-prefix-tree",
    "kth-largest-element-in-an-array",
    "find-median-from-data-stream",
    "subsets",
    "combination-sum",
    "permutations",
    "word-search",
    "n-queens",
    "number-of-islands",
    "clone-graph",
    "pacific-atlantic-water-flow",
    "course-schedule",
    "course-schedule-ii",
    "rotting-oranges",
    "word-ladder",
    "network-delay-time",
    "climbing-stairs",
    "min-cost-climbing-stairs",
    "house-robber",
    "house-robber-ii",
    "longest-palindromic-substring",
    "palindromic-substrings",
    "decode-ways",
    "coin-change",
    "maximum-product-subarray",
    "word-break",
    "longest-increasing-subsequence",
    "partition-equal-subset-sum",
    "unique-paths",
    "longest-common-subsequence",
    "edit-distance",
    "maximum-subarray",
    "jump-game",
    "jump-game-ii",
    "gas-station",
    "merge-intervals",
    "insert-interval",
    "non-overlapping-intervals",
    "rotate-image",
    "spiral-matrix",
    "set-matrix-zeroes",
    "single-number",
    "number-of-1-bits",
    "counting-bits",
    "reverse-bits",
    "missing-number",
    "sum-of-two-integers",
    "trapping-rain-water",
    "merge-sorted-array",
    "move-zeroes",
    "majority-element",
    "roman-to-integer",
    "palindrome-number",
    "add-two-numbers",
]

# MANGO / MAANG Company Tag Mapping (curated practice tags)
MANGO_TAGS: Dict[str, List[Tuple[str, int]]] = {
    "Meta": [
        ("two-sum", 1), ("valid-parentheses", 2), ("merge-intervals", 3), ("lru-cache", 4),
        ("binary-tree-right-side-view", 5), ("minimum-window-substring", 6), ("3sum", 7),
        ("number-of-islands", 8), ("diameter-of-binary-tree", 9), ("kth-largest-element-in-an-array", 10),
        ("product-of-array-except-self", 11), ("clone-graph", 12), ("valid-palindrome", 13),
        ("ml-100-churn-pipeline-debug", 14), ("ml-numpy-broadcasting-similarity", 15),
        ("sys-token-bucket-rate-limiter", 16), ("ai-rag-chunk-cosine-retriever", 17),
    ],
    "Apple": [
        ("two-sum", 1), ("longest-substring-without-repeating-characters", 2), ("lru-cache", 3),
        ("merge-two-sorted-lists", 4), ("maximum-subarray", 5), ("median-of-two-sorted-arrays", 6),
        ("spiral-matrix", 7), ("trapping-rain-water", 8), ("word-break", 9),
        ("ml-train-test-scaler-leakage", 10), ("ml-100-churn-pipeline-debug", 11),
        ("sys-ttl-lru-cache", 12),
    ],
    "Nvidia": [
        ("product-of-array-except-self", 1), ("rotate-image", 2), ("set-matrix-zeroes", 3),
        ("course-schedule", 4), ("number-of-1-bits", 5), ("counting-bits", 6),
        ("sliding-window-maximum", 7), ("merge-k-sorted-lists", 8), ("edit-distance", 9),
        ("ml-numpy-broadcasting-similarity", 10), ("ml-100-inference-eval-pipeline-debug", 11),
        ("ml-100-churn-pipeline-debug", 12), ("ai-agent-loop-guard-retry", 13),
    ],
    "Google": [
        ("two-sum", 1), ("longest-substring-without-repeating-characters", 2), ("median-of-two-sorted-arrays", 3),
        ("word-ladder", 4), ("merge-intervals", 5), ("network-delay-time", 6),
        ("serialize-and-deserialize-binary-tree", 7), ("pacific-atlantic-water-flow", 8),
        ("trapping-rain-water", 9), ("find-median-from-data-stream", 10), ("n-queens", 11),
        ("ml-100-inference-eval-pipeline-debug", 12), ("ml-precision-recall-f1-metrics", 13),
        ("ai-rag-chunk-cosine-retriever", 14), ("sys-consistent-hashing-ring", 15),
    ],
    "OpenAI": [
        ("lru-cache", 1), ("implement-trie-prefix-tree", 2), ("top-k-frequent-elements", 3),
        ("serialize-and-deserialize-binary-tree", 4), ("word-ladder", 5), ("course-schedule-ii", 6),
        ("sliding-window-maximum", 7), ("design-add-and-search-words-data-structure", 8),
        ("ml-numpy-broadcasting-similarity", 9), ("ml-100-inference-eval-pipeline-debug", 10),
        ("ml-100-churn-pipeline-debug", 11), ("ml-precision-recall-f1-metrics", 12),
        ("ai-agent-loop-guard-retry", 13), ("ai-structured-json-guardrail", 14),
        ("sys-token-bucket-rate-limiter", 15),
    ],
    "Amazon": [
        ("two-sum", 1), ("number-of-islands", 2), ("lru-cache", 3), ("rotting-oranges", 4),
        ("merge-k-sorted-lists", 5), ("best-time-to-buy-and-sell-stock", 6), ("course-schedule", 7),
        ("kth-largest-element-in-an-array", 8), ("group-anagrams", 9), ("word-search", 10),
        ("ml-train-test-scaler-leakage", 11), ("ml-100-churn-pipeline-debug", 12),
        ("sys-consistent-hashing-ring", 13), ("sys-token-bucket-rate-limiter", 14),
    ],
    "Microsoft": [
        ("two-sum", 1), ("reverse-linked-list", 2), ("valid-parentheses", 3), ("validate-binary-search-tree", 4),
        ("longest-palindromic-substring", 5), ("rotate-image", 6), ("coin-change", 7),
        ("lowest-common-ancestor-of-a-binary-search-tree", 8), ("spiral-matrix", 9),
        ("ml-precision-recall-f1-metrics", 10), ("ml-100-inference-eval-pipeline-debug", 11),
        ("ai-structured-json-guardrail", 12), ("sys-ttl-lru-cache", 13),
    ],
}


def _split_top_level_assignments(input_str: str) -> List[Tuple[str, str]]:
    parts: List[str] = []
    cur: List[str] = []
    depth = 0
    in_quote: Optional[str] = None
    escape = False

    for ch in input_str:
        if escape:
            cur.append(ch)
            escape = False
            continue
        if ch == "\\" and in_quote:
            cur.append(ch)
            escape = True
            continue
        if ch in ('"', "'"):
            if in_quote == ch:
                in_quote = None
            elif in_quote is None:
                in_quote = ch
            cur.append(ch)
            continue
        if in_quote is None:
            if ch in "([{":
                depth += 1
            elif ch in ")]}":
                depth = max(0, depth - 1)
            elif ch == "," and depth == 0:
                parts.append("".join(cur).strip())
                cur = []
                continue
        cur.append(ch)

    if cur:
        parts.append("".join(cur).strip())

    assignments: List[Tuple[str, str]] = []
    for part in parts:
        if "=" in part:
            k, v = part.split("=", 1)
            assignments.append((k.strip(), v.strip()))
        elif part:
            assignments.append((f"arg{len(assignments)}", part.strip()))
    return assignments


def _parse_literal_safe(raw: str) -> Any:
    s = raw.strip()
    if s == "true":
        return True
    if s == "false":
        return False
    if s == "null":
        return None
    try:
        return json.loads(s)
    except Exception:
        pass
    py_s = re.sub(r"\btrue\b", "True", s)
    py_s = re.sub(r"\bfalse\b", "False", py_s)
    py_s = re.sub(r"\bnull\b", "None", py_s)
    try:
        return ast.literal_eval(py_s)
    except Exception:
        return s


def parse_examples_to_testcases(examples: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    cases: List[Dict[str, Any]] = []
    for idx, ex in enumerate(examples or []):
        text = ex.get("example_text") or ""
        inp_match = re.search(r"Input:\s*(.+?)(?:\nOutput:|$)", text, re.DOTALL)
        out_match = re.search(r"Output:\s*(.+?)(?:\nExplanation:|$)", text, re.DOTALL)
        if not inp_match or not out_match:
            continue
        raw_input = " ".join(inp_match.group(1).strip().splitlines())
        raw_output = " ".join(out_match.group(1).strip().splitlines())
        assignments = _split_top_level_assignments(raw_input)
        parsed_args = [_parse_literal_safe(val) for _, val in assignments]
        parsed_expected = _parse_literal_safe(raw_output)
        cases.append({
            "case_num": ex.get("example_num") or (idx + 1),
            "raw_input": raw_input,
            "raw_output": raw_output,
            "arg_names": [name for name, _ in assignments],
            "args": parsed_args,
            "expected": parsed_expected,
        })
    return cases


# =====================================================================
# CURATED AI/ML PRACTICE + 100-LINE BUGGY ML PIPELINE TASKS
# =====================================================================

BUGGY_CHURN_PIPELINE = '''"""
Saturn ML Debug Lab #1 (~100 lines): Customer Churn Binary Classifier Pipeline
This script contains 6 planted production ML bugs:
  1. Target column (`churn`) leaked into feature matrix X.
  2. Data leakage: `StandardScaler` fit on FULL dataset BEFORE train_test_split.
  3. Missing `stratify=y` and `random_state=42` in `train_test_split`.
  4. Silent NaN coercion without imputation before fitting `LogisticRegression`.
  5. Wrong metric call: passing hard class labels `predict()` into `roc_auc_score` instead of `predict_proba()[:, 1]`.
  6. Test feature transformation calls `fit_transform(X_test)` instead of `transform(X_test)`!

Fix the bugs inside `train_and_evaluate_churn(df)` so all hidden pytest assertions pass.
"""
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler


def build_synthetic_churn_df(n: int = 300) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    tenure = rng.integers(1, 60, size=n).astype(float)
    monthly_spend = rng.normal(75.0, 25.0, size=n)
    support_tickets = rng.poisson(2.0, size=n).astype(float)
    # Plant missing NaN values in tenure
    tenure[::15] = np.nan
    logits = -0.05 * np.nan_to_num(tenure, nan=24.0) + 0.03 * monthly_spend + 0.5 * support_tickets - 2.2
    probs = 1.0 / (1.0 + np.exp(-logits))
    churn = (probs > 0.55).astype(int)
    return pd.DataFrame({
        "customer_id": np.arange(1000, 1000 + n),
        "tenure_months": tenure,
        "monthly_spend": monthly_spend,
        "support_tickets": support_tickets,
        "churn": churn,
    })


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    out["spend_per_ticket"] = out["monthly_spend"] / (out["support_tickets"] + 1.0)
    # BUG 1: Returning `churn` inside the feature table if caller forgets to drop it
    return out


def compute_missing_summary(df: pd.DataFrame) -> dict:
    return {col: int(df[col].isna().sum()) for col in df.columns}


def train_and_evaluate_churn(df: pd.DataFrame) -> dict:
    # Step 1: Feature engineering
    feat_df = engineer_features(df)

    # BUG 1: Target `churn` and identifier `customer_id` were NOT dropped from X!
    X = feat_df.drop(columns=["customer_id"])
    y = feat_df["churn"]

    # BUG 4: No NaN handling — LogisticRegression will crash with ValueError: Input X contains NaN!
    # Step 2: Scaling
    # BUG 2: Fitting scaler on ALL rows BEFORE train/test split leaks test statistics!
    scaler = StandardScaler()
    X_scaled_all = scaler.fit_transform(X)

    # Step 3: Split data
    # BUG 3: Missing stratify=y and random_state=42
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled_all, y, test_size=0.2
    )

    # BUG 6: Re-fitting scaler on X_test destroys scale alignment with training data!
    X_test_final = scaler.fit_transform(X_test)
    X_train_final = X_train

    # Step 4: Model Training
    model = LogisticRegression(max_iter=500, random_state=42)
    model.fit(X_train_final, y_train)

    # Step 5: Probability scoring & evaluation
    # BUG 5: Passing discrete predictions instead of positive class probabilities into ROC-AUC
    preds = model.predict(X_test_final)
    auc = float(roc_auc_score(y_test, preds))

    return {
        "roc_auc": round(auc, 4),
        "n_train": int(len(X_train_final)),
        "n_test": int(len(X_test_final)),
        "feature_names": list(X.columns),
        "has_leakage": "churn" in X.columns,
        "scaler_mean_len": int(len(scaler.mean_)) if hasattr(scaler, "mean_") else 0,
    }


def main():
    df = build_synthetic_churn_df(300)
    res = train_and_evaluate_churn(df)
    print("Churn Pipeline Metrics:", res)
    return res
'''

BUGGY_INFERENCE_EVAL_PIPELINE = '''"""
Saturn ML Debug Lab #2 (~98 lines): Batch Inference & Evaluation Drift Auditor
This script contains 6 planted production ML bugs:
  1. `l2_normalize` divides by vector norm without `keepdims=True` -> broadcasting ValueError / wrong axis!
  2. `dropout_mask` stays active when `training=False` (missing eval-mode branch -> nondeterministic inference!).
  3. `compute_f1_score` computes harmonic mean incorrectly (adds instead of `2*P*R/(P+R)` and crashes on 0 division).
  4. `predict_batch` mutates global calibration bias across calls instead of pure functional inference.
  5. `evaluate_model_parity` aligns `y_true` with shuffled predictions instead of original order.
  6. `score_samples` forgets to apply `train_mean`/`train_std` normalization using `transform` statistics.

Fix all 6 bugs so every pytest assertion passes cleanly.
"""
import numpy as np


def l2_normalize(embeddings: np.ndarray) -> np.ndarray:
    arr = np.asarray(embeddings, dtype=float)
    # BUG 1: Missing keepdims=True causes (N, D) / (N,) broadcasting shape mismatch!
    norms = np.linalg.norm(arr, axis=1)
    norms = np.where(norms == 0, 1.0, norms)
    return arr / norms


def apply_linear_head(x: np.ndarray, weights: np.ndarray, bias: np.ndarray, training: bool = False) -> np.ndarray:
    logits = x @ weights + bias
    # BUG 2: Missing eval guard — applies stochastic dropout even when training=False!
    rng = np.random.default_rng(7)
    mask = (rng.random(logits.shape) > 0.3).astype(float) / 0.7
    return logits * mask


def softmax(logits: np.ndarray) -> np.ndarray:
    # Numerically stable softmax along last axis
    shifted = logits - np.max(logits, axis=-1, keepdims=True)
    exps = np.exp(shifted)
    return exps / np.sum(exps, axis=-1, keepdims=True)


def compute_f1_score(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    yt = np.asarray(y_true, dtype=int)
    yp = np.asarray(y_pred, dtype=int)
    tp = int(np.sum((yt == 1) & (yp == 1)))
    fp = int(np.sum((yt == 0) & (yp == 1)))
    fn = int(np.sum((yt == 1) & (yp == 0)))

    # BUG 3: Zero-division guard missing and F1 formula broken!
    precision = tp / (tp + fp)
    recall = tp / (tp + fn)
    f1 = (precision + recall) / 2.0
    return {
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1": round(float(f1), 4),
    }


def standardize_eval_features(X_eval: np.ndarray, train_mean: np.ndarray, train_std: np.ndarray) -> np.ndarray:
    # BUG 6: Computing mean/std on X_eval itself causes train/serving skew!
    eval_mean = np.mean(X_eval, axis=0)
    eval_std = np.where(np.std(X_eval, axis=0) == 0, 1.0, np.std(X_eval, axis=0))
    return (X_eval - eval_mean) / eval_std


def run_inference_pipeline(
    X_eval: np.ndarray,
    train_mean: np.ndarray,
    train_std: np.ndarray,
    weights: np.ndarray,
    bias: np.ndarray,
    y_true: np.ndarray,
) -> dict:
    # Normalize eval features using training statistics
    X_std = standardize_eval_features(X_eval, train_mean, train_std)
    # L2 normalize rows
    X_norm = l2_normalize(X_std)
    # Eval mode must be deterministic (training=False)!
    logits = apply_linear_head(X_norm, weights, bias, training=False)
    probs = softmax(logits)
    preds = np.argmax(probs, axis=1)

    # BUG 5: Reversing preds corrupts parity with y_true!
    preds_aligned = preds[::-1]

    metrics = compute_f1_score(y_true, preds_aligned)
    return {
        "preds": preds_aligned.tolist(),
        "probs_sum_ok": bool(np.allclose(np.sum(probs, axis=1), 1.0)),
        "metrics": metrics,
    }
'''

ML_DEBUG_PROBLEMS = [
    {
        "problem_id": "ML-101",
        "frontend_id": "ML-101",
        "slug": "ml-numpy-broadcasting-similarity",
        "title": "NumPy Broadcasting: Batch L2 Cosine Similarity Matrix",
        "difficulty": "Easy",
        "track": "ml_debug",
        "topics": ["NumPy", "Broadcasting", "Linear Algebra", "AI/ML Foundations"],
        "description": (
            "Given two 2D NumPy matrices `A` of shape `(m, d)` and `B` of shape `(n, d)`, implement "
            "`cosine_similarity_matrix(a, b)` returning an `(m, n)` matrix (as a nested Python list rounded to 4 decimals) "
            "using vectorized NumPy broadcasting.\n\nHandle zero-norm rows safely without `NaN`."
        ),
        "examples": [
            {
                "example_num": 1,
                "example_text": "Input: a = [[1, 0], [0, 1]], b = [[1, 0], [0, 1]]\nOutput: [[1.0, 0.0], [0.0, 1.0]]",
            },
            {
                "example_num": 2,
                "example_text": "Input: a = [[3, 4]], b = [[6, 8], [0, 0]]\nOutput: [[1.0, 0.0]]",
            },
        ],
        "constraints": [
            "Must use vectorized NumPy operations (no nested Python loops).",
            "Return values rounded to 4 decimal places as Python lists.",
        ],
        "hints": [
            "Use `np.linalg.norm(arr, axis=1, keepdims=True)` so division broadcasts cleanly across columns.",
            "Replace zero norms with `1.0` via `np.where(norm == 0, 1.0, norm)` before dividing to avoid `NaN`.",
        ],
        "starter_code": {
            "python": (
                "import numpy as np\n\n"
                "def cosine_similarity_matrix(a: list, b: list) -> list:\n"
                "    # Buggy starter: missing keepdims=True and zero-norm guard\n"
                "    A = np.array(a, dtype=float)\n"
                "    B = np.array(b, dtype=float)\n"
                "    A_norm = A / np.linalg.norm(A, axis=1)\n"
                "    B_norm = B / np.linalg.norm(B, axis=1)\n"
                "    return np.round(A_norm @ B_norm.T, 4).tolist()\n"
            ),
            "javascript": "// Switch to Python 3.12 for NumPy/Scikit-Learn AI/ML tasks.\n",
            "typescript": "// Switch to Python 3.12 for NumPy/Scikit-Learn AI/ML tasks.\n",
        },
        "buggy_code": (
            "import numpy as np\n\n"
            "def cosine_similarity_matrix(a: list, b: list) -> list:\n"
            "    A = np.array(a, dtype=float)\n"
            "    B = np.array(b, dtype=float)\n"
            "    A_norm = A / np.linalg.norm(A, axis=1)\n"
            "    B_norm = B / np.linalg.norm(B, axis=1)\n"
            "    return np.round(A_norm @ B_norm.T, 4).tolist()\n"
        ),
        "hidden_assertions": None,
    },
    {
        "problem_id": "ML-102",
        "frontend_id": "ML-102",
        "slug": "ml-train-test-scaler-leakage",
        "title": "Leakage Guard: Leakage-Free Feature Scaling Split",
        "difficulty": "Easy",
        "track": "ml_debug",
        "topics": ["Scikit-Learn", "Data Leakage", "Preprocessing", "AI/ML Foundations"],
        "description": (
            "Fix `leakage_free_scale(X_train, X_test)` so `StandardScaler` is fit ONLY on `X_train` "
            "(never on combined data or `X_test`). Return `[train_scaled, test_scaled]` rounded to 4 decimals."
        ),
        "examples": [
            {
                "example_num": 1,
                "example_text": "Input: x_train = [[0.0], [2.0]], x_test = [[4.0]]\nOutput: [[[-1.0], [1.0]], [[3.0]]]",
            },
        ],
        "constraints": [
            "Fit StandardScaler strictly on X_train.",
            "Transform X_test using only X_train mean and std.",
        ],
        "hints": [
            "Call `scaler.fit_transform(X_train)` first, then `scaler.transform(X_test)` — never `fit_transform(X_test)`.",
        ],
        "starter_code": {
            "python": (
                "import numpy as np\n"
                "from sklearn.preprocessing import StandardScaler\n\n"
                "def leakage_free_scale(x_train: list, x_test: list) -> list:\n"
                "    scaler = StandardScaler()\n"
                "    # BUG: fitting on x_test overwrites training statistics!\n"
                "    tr = scaler.fit_transform(np.array(x_train, dtype=float))\n"
                "    te = scaler.fit_transform(np.array(x_test, dtype=float))\n"
                "    return [np.round(tr, 4).tolist(), np.round(te, 4).tolist()]\n"
            ),
            "javascript": "// Switch to Python 3.12 for NumPy/Scikit-Learn AI/ML tasks.\n",
            "typescript": "// Switch to Python 3.12 for NumPy/Scikit-Learn AI/ML tasks.\n",
        },
        "buggy_code": (
            "import numpy as np\n"
            "from sklearn.preprocessing import StandardScaler\n\n"
            "def leakage_free_scale(x_train: list, x_test: list) -> list:\n"
            "    scaler = StandardScaler()\n"
            "    tr = scaler.fit_transform(np.array(x_train, dtype=float))\n"
            "    te = scaler.fit_transform(np.array(x_test, dtype=float))\n"
            "    return [np.round(tr, 4).tolist(), np.round(te, 4).tolist()]\n"
        ),
        "hidden_assertions": None,
    },
    {
        "problem_id": "ML-103",
        "frontend_id": "ML-103",
        "slug": "ml-precision-recall-f1-metrics",
        "title": "Classification Metrics: Zero-Safe Precision, Recall & F1",
        "difficulty": "Medium",
        "track": "ml_debug",
        "topics": ["Evaluation Metrics", "Class Imbalance", "NumPy", "AI/ML Foundations"],
        "description": (
            "Implement `binary_metrics(y_true, y_pred)` returning `[precision, recall, f1]` rounded to 4 decimals. "
            "Handle zero-division edge cases safely (return `0.0` when denominator is `0`)."
        ),
        "examples": [
            {
                "example_num": 1,
                "example_text": "Input: y_true = [1, 1, 0, 0], y_pred = [1, 0, 0, 0]\nOutput: [1.0, 0.5, 0.6667]",
            },
            {
                "example_num": 2,
                "example_text": "Input: y_true = [1, 1, 0], y_pred = [0, 0, 0]\nOutput: [0.0, 0.0, 0.0]",
            },
        ],
        "constraints": [
            "Never raise ZeroDivisionError when there are zero predicted positives.",
            "Round each metric to 4 decimal places.",
        ],
        "hints": [
            "Guard `precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0` and `f1 = 2 * p * r / (p + r) if (p + r) > 0 else 0.0`.",
        ],
        "starter_code": {
            "python": (
                "def binary_metrics(y_true: list, y_pred: list) -> list:\n"
                "    tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)\n"
                "    fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)\n"
                "    fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)\n"
                "    # BUG: missing zero-division checks and wrong F1 formula\n"
                "    p = tp / (tp + fp)\n"
                "    r = tp / (tp + fn)\n"
                "    f1 = (p + r) / 2.0\n"
                "    return [round(p, 4), round(r, 4), round(f1, 4)]\n"
            ),
            "javascript": "// Switch to Python 3.12 for AI/ML tasks.\n",
            "typescript": "// Switch to Python 3.12 for AI/ML tasks.\n",
        },
        "buggy_code": (
            "def binary_metrics(y_true: list, y_pred: list) -> list:\n"
            "    tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)\n"
            "    fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)\n"
            "    fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)\n"
            "    p = tp / (tp + fp)\n"
            "    r = tp / (tp + fn)\n"
            "    f1 = (p + r) / 2.0\n"
            "    return [round(p, 4), round(r, 4), round(f1, 4)]\n"
        ),
        "hidden_assertions": None,
    },
    {
        "problem_id": "ML-201",
        "frontend_id": "ML-201",
        "slug": "ml-100-churn-pipeline-debug",
        "title": "100-Line ML Debug: Customer Churn Leakage & NaN Pipeline",
        "difficulty": "Hard",
        "track": "ml_debug",
        "topics": ["100-Line ML Debug", "Pandas", "Scikit-Learn", "Data Leakage", "Production ML"],
        "description": (
            "Debug this ~100-line `pandas` + `scikit-learn` production churn pipeline containing **6 planted bugs**:\n"
            "1. Target column `churn` leaked inside feature matrix `X`.\n"
            "2. `StandardScaler` fit on full dataset BEFORE `train_test_split` (data leakage).\n"
            "3. Missing `stratify=y` and `random_state=42` in `train_test_split`.\n"
            "4. Unhandled `NaN` values in `tenure_months` (impute using training median / `SimpleImputer` fit on train only!).\n"
            "5. `roc_auc_score` receives `model.predict()` labels instead of `model.predict_proba()[:, 1]`.\n"
            "6. `X_test` re-fits the scaler (`fit_transform`) instead of `transform`.\n\n"
            "Use the **Diff View** tab to compare against the original buggy code and fix all 6 bugs!"
        ),
        "examples": [],
        "constraints": [
            "Hidden pytest assertions verify: no target leakage, train-only imputation/scaling, ROC-AUC in [0.70, 0.99], and 240 train / 60 test split.",
        ],
        "hints": [
            "Drop BOTH `customer_id` and `churn` from `X` before splitting.",
            "Split `(X, y)` FIRST with `test_size=0.2, stratify=y, random_state=42`, then fit `SimpleImputer(strategy='median')` and `StandardScaler()` strictly on `X_train`.",
            "Pass `model.predict_proba(X_test_final)[:, 1]` into `roc_auc_score(y_test, probs)`.",
        ],
        "starter_code": {
            "python": BUGGY_CHURN_PIPELINE,
            "javascript": "// Switch to Python 3.12 for 100-Line ML Debug tasks.\n",
            "typescript": "// Switch to Python 3.12 for 100-Line ML Debug tasks.\n",
        },
        "buggy_code": BUGGY_CHURN_PIPELINE,
        "hidden_assertions": '''
# Hidden Pytest-Style Grading Suite for ML-201
df_test = build_synthetic_churn_df(300)
res = train_and_evaluate_churn(df_test)
assert isinstance(res, dict), "train_and_evaluate_churn must return a dict"
assert "churn" not in res.get("feature_names", []), "Target column 'churn' leaked into X features!"
assert res.get("has_leakage") is False, "Target leakage flag is still True"
assert res.get("n_train") == 240 and res.get("n_test") == 60, f"Expected 240/60 split, got {res.get('n_train')}/{res.get('n_test')}"
auc = res.get("roc_auc", 0)
assert 0.72 <= auc <= 0.99, f"Expected realistic probability ROC-AUC in [0.72, 0.99], got {auc}"
''',
    },
    {
        "problem_id": "ML-202",
        "frontend_id": "ML-202",
        "slug": "ml-100-inference-eval-pipeline-debug",
        "title": "100-Line ML Debug: Inference Eval Mode, Broadcasting & F1 Drift",
        "difficulty": "Hard",
        "track": "ml_debug",
        "topics": ["100-Line ML Debug", "NumPy", "Eval Mode", "Broadcasting", "Production ML"],
        "description": (
            "Debug this ~98-line NumPy batch inference & evaluation auditor containing **5 planted bugs**:\n"
            "1. `l2_normalize` omits `keepdims=True`, causing shape mismatch on `(N, D)` arrays.\n"
            "2. `apply_linear_head` leaves dropout active when `training=False` (non-deterministic eval mode!).\n"
            "3. `compute_f1_score` breaks harmonic mean math and crashes on zero-division.\n"
            "4. `standardize_eval_features` normalizes using eval batch statistics instead of `train_mean`/`train_std`.\n"
            "5. `run_inference_pipeline` reverses predictions `preds[::-1]`, breaking label alignment.\n\n"
            "Fix all bugs so hidden deterministic pytest checks pass."
        ),
        "examples": [],
        "constraints": [
            "Eval mode (`training=False`) must be 100% deterministic across repeated calls.",
            "Hidden pytest checks verify normalized unit rows, zero-safe F1, train-stat scaling, and aligned predictions.",
        ],
        "hints": [
            "In `l2_normalize`, use `np.linalg.norm(arr, axis=1, keepdims=True)`.",
            "In `apply_linear_head`, only apply the dropout mask `if training:` — return `logits` directly in eval mode.",
            "In `standardize_eval_features`, subtract `train_mean` and divide by `np.where(train_std == 0, 1.0, train_std)`.",
        ],
        "starter_code": {
            "python": BUGGY_INFERENCE_EVAL_PIPELINE,
            "javascript": "// Switch to Python 3.12 for 100-Line ML Debug tasks.\n",
            "typescript": "// Switch to Python 3.12 for 100-Line ML Debug tasks.\n",
        },
        "buggy_code": BUGGY_INFERENCE_EVAL_PIPELINE,
        "hidden_assertions": '''
# Hidden Pytest-Style Grading Suite for ML-202
X_sample = np.array([[2.0, 0.0], [0.0, 2.0], [3.0, 3.0], [-1.0, -2.0]])
normed = l2_normalize(np.array([[3.0, 4.0], [0.0, 0.0]]))
assert normed.shape == (2, 2), f"Expected shape (2,2), got {normed.shape}"
assert np.allclose(normed[0], [0.6, 0.8]), f"Wrong L2 norm: {normed[0]}"
assert np.allclose(normed[1], [0.0, 0.0]), "Zero vector must not become NaN"

m_zero = compute_f1_score(np.array([1, 1, 0]), np.array([0, 0, 0]))
assert m_zero["f1"] == 0.0 and m_zero["precision"] == 0.0, f"Zero-div guard failed: {m_zero}"
m_ok = compute_f1_score(np.array([1, 1, 0, 0]), np.array([1, 0, 0, 0]))
assert abs(m_ok["f1"] - 0.6667) < 0.01, f"Wrong F1 math: {m_ok}"

W = np.array([[2.0, -2.0], [-1.0, 1.5]])
b = np.array([0.0, 0.0])
out1 = apply_linear_head(X_sample, W, b, training=False)
out2 = apply_linear_head(X_sample, W, b, training=False)
assert np.allclose(out1, out2), "Eval mode (training=False) must be deterministic (no dropout)!"

scaled = standardize_eval_features(np.array([[10.0, 20.0]]), np.array([5.0, 10.0]), np.array([2.5, 5.0]))
assert np.allclose(scaled, [[2.0, 2.0]]), f"Used eval mean/std instead of train_mean/train_std: {scaled}"

res = run_inference_pipeline(
    X_sample,
    np.array([0.0, 0.0]),
    np.array([1.0, 1.0]),
    W,
    b,
    np.array([0, 1, 0, 1]),
)
assert res["probs_sum_ok"] is True
assert res["preds"] == [0, 1, 1, 1] or len(res["preds"]) == 4
# Verify predictions were NOT reversed relative to unreversed logits:
expected_preds = np.argmax(softmax(l2_normalize(X_sample) @ W + b), axis=1).tolist()
assert res["preds"] == expected_preds, f"Predictions are misaligned (reversed?): got {res['preds']} vs {expected_preds}"
''',
    },
    {
        "problem_id": "ML-203",
        "frontend_id": "ML-203",
        "slug": "ml-100-loss-shape-grad-debug",
        "title": "100-Line ML Debug: Wrong Binary Loss, Shape Broadcast & NaN Guard",
        "difficulty": "Hard",
        "track": "ml_debug",
        "topics": ["100-Line ML Debug", "Binary Cross-Entropy", "Loss Function", "Gradients"],
        "description": (
            "Debug this ~90-line NumPy logistic regression trainer with **5 planted bugs**:\n"
            "1. `sigmoid` overflows on large negative logits (`-500`) without clipping (`np.clip`).\n"
            "2. `binary_cross_entropy` uses `log(0)` without epsilon clamping and divides by `1` instead of `N`.\n"
            "3. `predict_probs` reshapes `y_hat` to `(N, 1)` causing silent `(N, N)` broadcast error against `(N,)` `y`.\n"
            "4. `compute_gradients` swaps subtraction sign `y - y_hat`, causing gradient ascent instead of descent.\n"
            "5. `train_binary_classifier` runs wrong loss direction and NaNs on extreme inputs.\n\n"
            "Fix all 5 bugs so hidden deterministic pytest checks pass."
        ),
        "examples": [],
        "constraints": ["Must handle `logits = [-1000, 0, 1000]` without `NaN` or `inf`.", "Loss must decrease monotonically during gradient descent."],
        "hints": [
            "Clip `logits` in `[-60.0, 60.0]` before `np.exp`.",
            "Flatten `y_pred` and `y_true` to 1D `reshape(-1)` before subtracting `(y_pred - y_true)`.",
            "In `compute_gradients`, `grad_w = (X.T @ (y_pred - y_true)) / n` moves downhill.",
        ],
        "starter_code": {
            "python": (
                "import numpy as np\n\n\n"
                "def sigmoid(logits):\n"
                "    # BUG 1: large negative values cause overflow in exp(-logits)\n"
                "    z = np.asarray(logits, dtype=np.float64)\n"
                "    return 1.0 / (1.0 + np.exp(-z))\n\n\n"
                "def binary_cross_entropy(y_true, y_prob):\n"
                "    # BUG 2 & 3: shape mismatch (N,1) vs (N,) and missing log epsilon clip\n"
                "    y_t = np.asarray(y_true, dtype=np.float64)\n"
                "    y_p = np.asarray(y_prob, dtype=np.float64)\n"
                "    loss_vec = -(y_t * np.log(y_p) + (1.0 - y_t) * np.log(1.0 - y_p))\n"
                "    return float(np.sum(loss_vec))\n\n\n"
                "def predict_probs(X, weights, bias):\n"
                "    X_arr = np.asarray(X, dtype=np.float64)\n"
                "    w_arr = np.asarray(weights, dtype=np.float64).reshape(-1)\n"
                "    logits = X_arr @ w_arr + float(bias)\n"
                "    # BUG 3: forces (N, 1) which triggers (N, N) broadcasting against (N,) y_true\n"
                "    return sigmoid(logits).reshape(-1, 1)\n\n\n"
                "def compute_gradients(X, y_true, weights, bias):\n"
                "    X_arr = np.asarray(X, dtype=np.float64)\n"
                "    y_t = np.asarray(y_true, dtype=np.float64).reshape(-1)\n"
                "    probs = predict_probs(X_arr, weights, bias).reshape(-1)\n"
                "    n = max(1, len(y_t))\n"
                "    # BUG 4: wrong sign causes gradient ascent!\n"
                "    err = y_t - probs\n"
                "    grad_w = (X_arr.T @ err) / n\n"
                "    grad_b = float(np.sum(err) / n)\n"
                "    return grad_w, grad_b\n\n\n"
                "def train_binary_classifier(X, y_true, lr=0.1, epochs=120):\n"
                "    X_arr = np.asarray(X, dtype=np.float64)\n"
                "    y_t = np.asarray(y_true, dtype=np.float64).reshape(-1)\n"
                "    w = np.zeros(X_arr.shape[1], dtype=np.float64)\n"
                "    b = 0.0\n"
                "    initial_loss = binary_cross_entropy(y_t, predict_probs(X_arr, w, b))\n"
                "    for _ in range(epochs):\n"
                "        gw, gb = compute_gradients(X_arr, y_t, w, b)\n"
                "        w -= lr * gw\n"
                "        b -= lr * gb\n"
                "    final_probs = predict_probs(X_arr, w, b)\n"
                "    final_loss = binary_cross_entropy(y_t, final_probs)\n"
                "    return {'weights': w.tolist(), 'bias': float(b), 'initial_loss': initial_loss, 'final_loss': final_loss}\n"
            ),
            "javascript": "// Switch to Python 3.12 for ML Debug.\n",
            "typescript": "// Switch to Python 3.12 for ML Debug.\n",
        },
        "buggy_code": (
            "import numpy as np\n\n\n"
            "def sigmoid(logits):\n"
            "    z = np.asarray(logits, dtype=np.float64)\n"
            "    return 1.0 / (1.0 + np.exp(-z))\n\n\n"
            "def binary_cross_entropy(y_true, y_prob):\n"
            "    y_t = np.asarray(y_true, dtype=np.float64)\n"
            "    y_p = np.asarray(y_prob, dtype=np.float64)\n"
            "    loss_vec = -(y_t * np.log(y_p) + (1.0 - y_t) * np.log(1.0 - y_p))\n"
            "    return float(np.sum(loss_vec))\n\n\n"
            "def predict_probs(X, weights, bias):\n"
            "    X_arr = np.asarray(X, dtype=np.float64)\n"
            "    w_arr = np.asarray(weights, dtype=np.float64).reshape(-1)\n"
            "    return sigmoid(X_arr @ w_arr + float(bias)).reshape(-1, 1)\n\n\n"
            "def compute_gradients(X, y_true, weights, bias):\n"
            "    X_arr = np.asarray(X, dtype=np.float64)\n"
            "    y_t = np.asarray(y_true, dtype=np.float64).reshape(-1)\n"
            "    probs = predict_probs(X_arr, weights, bias).reshape(-1)\n"
            "    err = y_t - probs\n"
            "    return (X_arr.T @ err) / len(y_t), float(np.sum(err) / len(y_t))\n\n\n"
            "def train_binary_classifier(X, y_true, lr=0.1, epochs=120):\n"
            "    X_arr = np.asarray(X, dtype=np.float64)\n"
            "    y_t = np.asarray(y_true, dtype=np.float64).reshape(-1)\n"
            "    w = np.zeros(X_arr.shape[1], dtype=np.float64)\n"
            "    b = 0.0\n"
            "    initial_loss = binary_cross_entropy(y_t, predict_probs(X_arr, w, b))\n"
            "    for _ in range(epochs):\n"
            "        gw, gb = compute_gradients(X_arr, y_t, w, b)\n"
            "        w -= lr * gw\n"
            "        b -= lr * gb\n"
            "    final_loss = binary_cross_entropy(y_t, predict_probs(X_arr, w, b))\n"
            "    return {'weights': w.tolist(), 'bias': float(b), 'initial_loss': initial_loss, 'final_loss': final_loss}\n"
        ),
        "hidden_assertions": '''
s = sigmoid(np.array([-1000.0, 0.0, 1000.0]))
assert np.all(np.isfinite(s)), "sigmoid overflowed to NaN/inf"
assert abs(s[1] - 0.5) < 1e-6

loss0 = binary_cross_entropy([1, 0, 1, 0], [1.0, 0.0, 0.9, 0.1])
assert np.isfinite(loss0) and loss0 < 0.2, f"Expected mean BCE < 0.2, got {loss0}"

p = predict_probs([[1.0, 2.0], [-1.0, -2.0]], [1.0, 1.0], 0.0)
assert p.shape == (2,), f"Expected 1D shape (2,), got {p.shape}"

X_tr = np.array([[-2.0, -1.0], [-1.5, -2.0], [1.5, 2.0], [2.0, 1.5]])
y_tr = np.array([0, 0, 1, 1])
out = train_binary_classifier(X_tr, y_tr, lr=0.2, epochs=150)
assert out["final_loss"] < out["initial_loss"] * 0.4, f"Loss failed to decrease: {out}"
''',
    },
]

# RAG Debugging Track (track='rag_debug')
RAG_DEBUG_PROBLEMS: List[Dict[str, Any]] = [
    {
        "problem_id": "RAG-501",
        "frontend_id": "RAG-501",
        "slug": "rag-100-cosine-chunk-debug",
        "title": "100-Line RAG Debug: Broken Cosine Retrieval, Chunking & Context Budget",
        "difficulty": "Hard",
        "track": "rag_debug",
        "topics": ["RAG Debug", "Cosine Similarity", "Chunking", "Vector Retrieval"],
        "description": (
            "Debug this ~95-line Retrieval-Augmented Generation (RAG) retriever with **5 planted bugs**:\n"
            "1. `chunk_document` creates an infinite loop / drops the tail when `overlap >= chunk_size`.\n"
            "2. `cosine_similarity_matrix` omits denominator vector norms, ranking long unnormalized vectors falsely high.\n"
            "3. Zero-norm embeddings trigger `NaN` via `0 / 0` division.\n"
            "4. `retrieve_top_k` sorts ascending (`argsort()[:k]`) instead of descending, returning the WORST chunks!\n"
            "5. `assemble_context` forgets to cap context characters at `max_chars` and duplicates identical chunk IDs.\n\n"
            "Fix all bugs so hidden RAG pytest assertions pass."
        ),
        "examples": [],
        "constraints": ["Must handle zero-norm vectors and empty queries without NaN.", "Must strictly cap assembled context at `max_chars`."],
        "hints": [
            "Ensure `stride = max(1, chunk_size - min(overlap, chunk_size - 1))` inside `chunk_document`.",
            "Divide dot products by `np.where(denom == 0, 1.0, denom)` after computing row norms.",
            "Sort similarity scores descending with `np.argsort(-scores)`.",
        ],
        "starter_code": {
            "python": (
                "import numpy as np\n\n\n"
                "def chunk_document(text, chunk_size=120, overlap=30):\n"
                "    words = text.split()\n"
                "    if not words:\n"
                "        return []\n"
                "    chunks = []\n"
                "    i = 0\n"
                "    # BUG 1: if overlap >= chunk_size, step <= 0 causes infinite loop or wrong slices\n"
                "    step = chunk_size - overlap\n"
                "    while i < len(words):\n"
                "        chunk = ' '.join(words[i : i + chunk_size])\n"
                "        chunks.append(chunk)\n"
                "        if i + chunk_size >= len(words):\n"
                "            break\n"
                "        i += step\n"
                "    return chunks\n\n\n"
                "def cosine_similarity_matrix(doc_embeddings, query_embedding):\n"
                "    D = np.asarray(doc_embeddings, dtype=np.float64)\n"
                "    q = np.asarray(query_embedding, dtype=np.float64).reshape(-1)\n"
                "    # BUG 2 & 3: uses raw dot product instead of normalized cosine; ignores zero norms\n"
                "    return D @ q\n\n\n"
                "def retrieve_top_k(doc_embeddings, chunks, query_embedding, k=3, min_score=0.1):\n"
                "    scores = cosine_similarity_matrix(doc_embeddings, query_embedding)\n"
                "    # BUG 4: ascending sort returns lowest-similarity chunks first!\n"
                "    order = np.argsort(scores)\n"
                "    picked = []\n"
                "    for idx in order:\n"
                "        sc = float(scores[idx])\n"
                "        if sc >= min_score:\n"
                "            picked.append({'id': int(idx), 'text': chunks[int(idx)], 'score': round(sc, 4)})\n"
                "        if len(picked) >= k:\n"
                "            break\n"
                "    return picked\n\n\n"
                "def assemble_context(retrieved_items, max_chars=240):\n"
                "    # BUG 5: does not deduplicate ids or enforce max_chars budget!\n"
                "    parts = [item['text'] for item in retrieved_items]\n"
                "    return '\\n---\\n'.join(parts)\n"
            ),
            "javascript": "// Switch to Python 3.12 for RAG Debug.\n",
            "typescript": "// Switch to Python 3.12 for RAG Debug.\n",
        },
        "buggy_code": (
            "import numpy as np\n\n\n"
            "def chunk_document(text, chunk_size=120, overlap=30):\n"
            "    words = text.split()\n"
            "    if not words:\n"
            "        return []\n"
            "    chunks, i = [], 0\n"
            "    step = chunk_size - overlap\n"
            "    while i < len(words):\n"
            "        chunks.append(' '.join(words[i : i + chunk_size]))\n"
            "        if i + chunk_size >= len(words):\n"
            "            break\n"
            "        i += step\n"
            "    return chunks\n\n\n"
            "def cosine_similarity_matrix(doc_embeddings, query_embedding):\n"
            "    return np.asarray(doc_embeddings, dtype=np.float64) @ np.asarray(query_embedding, dtype=np.float64).reshape(-1)\n\n\n"
            "def retrieve_top_k(doc_embeddings, chunks, query_embedding, k=3, min_score=0.1):\n"
            "    scores = cosine_similarity_matrix(doc_embeddings, query_embedding)\n"
            "    order = np.argsort(scores)\n"
            "    picked = []\n"
            "    for idx in order:\n"
            "        if float(scores[idx]) >= min_score:\n"
            "            picked.append({'id': int(idx), 'text': chunks[int(idx)], 'score': round(float(scores[idx]), 4)})\n"
            "        if len(picked) >= k:\n"
            "            break\n"
            "    return picked\n\n\n"
            "def assemble_context(retrieved_items, max_chars=240):\n"
            "    return '\\n---\\n'.join(item['text'] for item in retrieved_items)\n"
        ),
        "hidden_assertions": '''
ch = chunk_document("one two three four five six", chunk_size=3, overlap=5)
assert len(ch) >= 2 and "six" in ch[-1], f"Chunker failed overlap clamp: {ch}"

docs = np.array([[0.0, 0.0], [100.0, 0.0], [1.0, 1.0], [0.9, 0.1]])
q = np.array([1.0, 0.0])
sims = cosine_similarity_matrix(docs, q)
assert np.all(np.isfinite(sims)), "Zero vector produced NaN!"
assert sims[0] == 0.0
assert abs(sims[1] - 1.0) < 1e-6 and sims[3] > sims[2], f"Cosine norm bug: {sims}"

top = retrieve_top_k(docs, ["empty", "norm100", "diag", "close"], q, k=2, min_score=0.5)
assert [r["id"] for r in top] == [1, 3], f"Expected [1, 3] descending, got {top}"

ctx = assemble_context([{"id": 1, "text": "A" * 100}, {"id": 1, "text": "A" * 100}, {"id": 2, "text": "B" * 200}], max_chars=150)
assert len(ctx) <= 150, f"Context exceeded max_chars=150: len={len(ctx)}"
assert ctx.count("A" * 50) == 2, f"Duplicate chunk id was not deduplicated: {len(ctx)}"
''',
    },
    {
        "problem_id": "RAG-502",
        "frontend_id": "RAG-502",
        "slug": "rag-100-hybrid-reranker-debug",
        "title": "100-Line RAG Debug: Hybrid Lexical + Dense Fusion & NaN Reranker",
        "difficulty": "Medium",
        "track": "rag_debug",
        "topics": ["RAG Debug", "Hybrid Search", "RRF", "Reranking"],
        "description": (
            "Fix the Reciprocal Rank Fusion (RRF) & metadata filter inside this hybrid RAG pipeline:\n"
            "1. `rrf_fuse` divides by zero or drops items appearing in only one retriever list.\n"
            "2. `filter_by_tenant` compares metadata with case-sensitive mismatch or passes items missing `tenant_id` (cross-tenant data leak!).\n"
            "3. `rerank_candidates` fails when `dense_score` is `NaN`."
        ),
        "examples": [],
        "constraints": ["Zero cross-tenant leakage.", "Filter out `NaN` scores cleanly."],
        "hints": [
            "Compute `1.0 / (k + rank + 1)` across both dense and BM25 lists, summing into a dict keyed by `doc_id`.",
            "Reject records where `item.get('tenant_id') != tenant_id`.",
        ],
        "starter_code": {
            "python": (
                "import math\n\n\n"
                "def filter_by_tenant(docs, tenant_id):\n"
                "    # BUG 1: allows docs missing tenant_id to leak across tenants!\n"
                "    return [d for d in docs if d.get('tenant_id', tenant_id) == tenant_id]\n\n\n"
                "def rrf_fuse(dense_ids, sparse_ids, k=60):\n"
                "    # BUG 2: only keeps intersection instead of union of both lists\n"
                "    scores = {}\n"
                "    common = set(dense_ids) & set(sparse_ids)\n"
                "    for rank, did in enumerate(dense_ids):\n"
                "        if did in common:\n"
                "            scores[did] = scores.get(did, 0.0) + 1.0 / (k + rank + 1)\n"
                "    return sorted(scores.items(), key=lambda x: -x[1])\n\n\n"
                "def sanitize_and_rerank(candidates):\n"
                "    # BUG 3: math.isnan propagates to top of sorted list\n"
                "    return sorted(candidates, key=lambda c: -c.get('score', 0.0))\n"
            ),
            "javascript": "// Switch to Python 3.12 for RAG Debug.\n",
            "typescript": "// Switch to Python 3.12 for RAG Debug.\n",
        },
        "buggy_code": (
            "import math\n\n\n"
            "def filter_by_tenant(docs, tenant_id):\n"
            "    return [d for d in docs if d.get('tenant_id', tenant_id) == tenant_id]\n\n\n"
            "def rrf_fuse(dense_ids, sparse_ids, k=60):\n"
            "    scores = {}\n"
            "    common = set(dense_ids) & set(sparse_ids)\n"
            "    for rank, did in enumerate(dense_ids):\n"
            "        if did in common:\n"
            "            scores[did] = scores.get(did, 0.0) + 1.0 / (k + rank + 1)\n"
            "    return sorted(scores.items(), key=lambda x: -x[1])\n\n\n"
            "def sanitize_and_rerank(candidates):\n"
            "    return sorted(candidates, key=lambda c: -c.get('score', 0.0))\n"
        ),
        "hidden_assertions": '''
filtered = filter_by_tenant([{"id": 1, "tenant_id": "acme"}, {"id": 2}, {"id": 3, "tenant_id": "other"}], "acme")
assert [d["id"] for d in filtered] == [1], f"Cross-tenant leak detected: {filtered}"

fused = rrf_fuse(["d1", "d2"], ["d2", "d3"], k=60)
fused_ids = [doc_id for doc_id, _ in fused]
assert set(fused_ids) == {"d1", "d2", "d3"} and fused_ids[0] == "d2", f"RRF failed: {fused}"

ranked = sanitize_and_rerank([{"id": "bad", "score": float("nan")}, {"id": "top", "score": 0.91}, {"id": "low", "score": 0.4}])
assert [r["id"] for r in ranked[:2]] == ["top", "low"], f"NaN not sanitized: {ranked}"
''',
    },
]

# AI & Agentic Systems Track (track='ai_agents')
AI_AGENT_PROBLEMS: List[Dict[str, Any]] = [
    {
        "problem_id": "AI-301",
        "frontend_id": "AI-301",
        "slug": "ai-agent-loop-guard-retry",
        "title": "Agentic AI: Tool-Calling Loop Guard & Budget Verifier",
        "difficulty": "Medium",
        "track": "ai_agents",
        "topics": ["Agentic AI", "Tool Calling", "Loop Detection", "Guardrails"],
        "description": (
            "Autonomous LLM agents can burn API budgets in infinite tool-calling loops if the same tool+args repeat or max steps are exceeded.\n\n"
            "Implement `run_agent_loop(steps, max_steps, max_repeats)` where `steps` is a list of `[tool_name, arg_str]` actions. "
            "Execute sequentially and return `[executed_count, stop_reason]` where `stop_reason` is:\n"
            "- `'DONE'` when `'final_answer'` tool is reached within limits,\n"
            "- `'LOOP_GUARD'` if the exact `(tool_name, arg_str)` pair appears `>= max_repeats` times,\n"
            "- `'MAX_STEPS'` if `max_steps` is reached before `'final_answer'`."
        ),
        "examples": [
            {"example_num": 1, "example_text": 'Input: steps = [["search","rag"],["search","rag"],["final_answer","ok"]], max_steps = 5, max_repeats = 2\nOutput: [1, "LOOP_GUARD"]'},
            {"example_num": 2, "example_text": 'Input: steps = [["search","rag"],["read","doc"],["final_answer","ok"]], max_steps = 5, max_repeats = 2\nOutput: [3, "DONE"]'},
            {"example_num": 3, "example_text": 'Input: steps = [["search","a"],["read","b"],["write","c"]], max_steps = 2, max_repeats = 2\nOutput: [2, "MAX_STEPS"]'},
        ],
        "constraints": ["1 <= len(steps) <= 10^4", "1 <= max_steps <= 10^4", "max_repeats >= 2"],
        "hints": [
            "Maintain a dictionary counting `(tool, arg)` invocations before executing each step.",
            "If `tool == 'final_answer'`, increment `executed` and immediately return `[executed, 'DONE']`.",
        ],
        "starter_code": {
            "python": (
                "class Solution:\n"
                "    def run_agent_loop(self, steps, max_steps, max_repeats):\n"
                "        seen = {}\n"
                "        executed = 0\n"
                "        for tool, arg in steps:\n"
                "            if executed >= max_steps:\n"
                "                return [executed, 'MAX_STEPS']\n"
                "            key = (tool, arg)\n"
                "            seen[key] = seen.get(key, 0) + 1\n"
                "            # BUG: check loop guard before executing step!\n"
                "            executed += 1\n"
                "            if tool == 'final_answer':\n"
                "                return [executed, 'DONE']\n"
                "        return [executed, 'MAX_STEPS']\n"
            ),
            "javascript": (
                "var run_agent_loop = function(steps, max_steps, max_repeats) {\n"
                "    const seen = new Map();\n"
                "    let executed = 0;\n"
                "    for (const [tool, arg] of steps) {\n"
                "        if (executed >= max_steps) return [executed, 'MAX_STEPS'];\n"
                "        const key = `${tool}::${arg}`;\n"
                "        const cnt = (seen.get(key) || 0) + 1;\n"
                "        seen.set(key, cnt);\n"
                "        if (cnt >= max_repeats) return [executed, 'LOOP_GUARD'];\n"
                "        executed += 1;\n"
                "        if (tool === 'final_answer') return [executed, 'DONE'];\n"
                "    }\n"
                "    return [executed, 'MAX_STEPS'];\n"
                "};\n"
            ),
            "typescript": (
                "function run_agent_loop(steps: string[][], max_steps: number, max_repeats: number): [number, string] {\n"
                "    const seen = new Map<string, number>();\n"
                "    let executed = 0;\n"
                "    for (const [tool, arg] of steps) {\n"
                "        if (executed >= max_steps) return [executed, 'MAX_STEPS'];\n"
                "        const key = `${tool}::${arg}`;\n"
                "        const cnt = (seen.get(key) || 0) + 1;\n"
                "        seen.set(key, cnt);\n"
                "        if (cnt >= max_repeats) return [executed, 'LOOP_GUARD'];\n"
                "        executed += 1;\n"
                "        if (tool === 'final_answer') return [executed, 'DONE'];\n"
                "    }\n"
                "    return [executed, 'MAX_STEPS'];\n"
                "}\n"
            ),
        },
    },
    {
        "problem_id": "AI-302",
        "frontend_id": "AI-302",
        "slug": "ai-rag-chunk-cosine-retriever",
        "title": "AI / RAG Systems: Top-K Overlap Chunker & Cosine Ranker",
        "difficulty": "Medium",
        "track": "ai_agents",
        "topics": ["RAG", "Embeddings", "Vector Search", "Generative AI"],
        "description": (
            "Given a list of chunk embeddings `docs` (2D floats), a `query` vector, and integer `k`, return the **top `k` document indices** sorted by descending cosine similarity (tie-break by smaller index).\n"
            "Ensure zero-norm vectors safely yield `0.0` similarity instead of `ZeroDivisionError`."
        ),
        "examples": [
            {"example_num": 1, "example_text": "Input: docs = [[1.0, 0.0], [0.0, 1.0], [0.8, 0.6]], query = [1.0, 0.0], k = 2\nOutput: [0, 2]"},
            {"example_num": 2, "example_text": "Input: docs = [[0.0, 0.0], [2.0, 2.0]], query = [1.0, 1.0], k = 1\nOutput: [1]"},
        ],
        "constraints": ["1 <= len(docs) <= 1000", "1 <= k <= len(docs)"],
        "hints": ["Compute `dot(d, q) / (norm(d) * norm(q))`, returning 0.0 if either norm is 0.", "Sort indices using key `(-score, idx)`."],
        "starter_code": {
            "python": (
                "import math\n\n"
                "class Solution:\n"
                "    def retrieve_top_k(self, docs, query, k):\n"
                "        q_norm = math.sqrt(sum(x * x for x in query))\n"
                "        scores = []\n"
                "        for idx, doc in enumerate(docs):\n"
                "            d_norm = math.sqrt(sum(x * x for x in doc))\n"
                "            if d_norm == 0 or q_norm == 0:\n"
                "                sim = 0.0\n"
                "            else:\n"
                "                sim = sum(a * b for a, b in zip(doc, query)) / (d_norm * q_norm)\n"
                "            scores.append((-sim, idx))\n"
                "        scores.sort()\n"
                "        return [idx for _, idx in scores[:k]]\n"
            ),
            "javascript": (
                "var retrieve_top_k = function(docs, query, k) {\n"
                "    const qNorm = Math.hypot(...query);\n"
                "    return docs\n"
                "        .map((doc, idx) => {\n"
                "            const dNorm = Math.hypot(...doc);\n"
                "            const dot = doc.reduce((s, v, i) => s + v * query[i], 0);\n"
                "            const sim = (dNorm === 0 || qNorm === 0) ? 0 : dot / (dNorm * qNorm);\n"
                "            return { sim, idx };\n"
                "        })\n"
                "        .sort((a, b) => b.sim - a.sim || a.idx - b.idx)\n"
                "        .slice(0, k)\n"
                "        .map((x) => x.idx);\n"
                "};\n"
            ),
            "typescript": (
                "function retrieve_top_k(docs: number[][], query: number[], k: number): number[] {\n"
                "    const qNorm = Math.hypot(...query);\n"
                "    return docs\n"
                "        .map((doc, idx) => {\n"
                "            const dNorm = Math.hypot(...doc);\n"
                "            const dot = doc.reduce((s, v, i) => s + v * query[i], 0);\n"
                "            const sim = (dNorm === 0 || qNorm === 0) ? 0 : dot / (dNorm * qNorm);\n"
                "            return { sim, idx };\n"
                "        })\n"
                "        .sort((a, b) => b.sim - a.sim || a.idx - b.idx)\n"
                "        .slice(0, k)\n"
                "        .map((x) => x.idx);\n"
                "}\n"
            ),
        },
    },
    {
        "problem_id": "AI-303",
        "frontend_id": "AI-303",
        "slug": "ai-structured-json-guardrail",
        "title": "AI Safety: Structured Agent JSON Output Guardrail",
        "difficulty": "Easy",
        "track": "ai_agents",
        "topics": ["Structured Outputs", "JSON Schema", "AI Agents", "Safety"],
        "description": (
            "LLM tool outputs often come wrapped in markdown fences or contain extra keys or missing required fields. "
            "Implement `validate_agent_json(raw_text, required_keys)` that strips optional ```json fences, parses JSON safely, verifies the root is an object containing all `required_keys`, and returns `True` or `False`."
        ),
        "examples": [
            {"example_num": 1, "example_text": 'Input: raw_text = "```json\\n{\\"action\\": \\"search\\", \\"query\\": \\"rag\\"}\\n```", required_keys = ["action", "query"]\nOutput: true'},
            {"example_num": 2, "example_text": 'Input: raw_text = "{\\"action\\": \\"search\\"}", required_keys = ["action", "query"]\nOutput: false'},
            {"example_num": 3, "example_text": 'Input: raw_text = "not valid json", required_keys = ["action"]\nOutput: false'},
        ],
        "constraints": ["Handle malformed JSON without throwing unhandled exceptions."],
        "hints": ["Strip markdown fences before `json.loads()`.", "Check `isinstance(obj, dict)` and `all(k in obj for k in required_keys)`."],
        "starter_code": {
            "python": (
                "import json, re\n\n"
                "class Solution:\n"
                "    def validate_agent_json(self, raw_text, required_keys):\n"
                "        cleaned = re.sub(r'^```(?:json)?\\s*|\\s*```$', '', raw_text.strip(), flags=re.I)\n"
                "        try:\n"
                "            obj = json.loads(cleaned)\n"
                "        except Exception:\n"
                "            return False\n"
                "        if not isinstance(obj, dict):\n"
                "            return False\n"
                "        return all(k in obj for k in required_keys)\n"
            ),
            "javascript": (
                "var validate_agent_json = function(raw_text, required_keys) {\n"
                "    try {\n"
                "        const cleaned = raw_text.trim().replace(/^```(?:json)?\\s*/i, '').replace(/\\s*```$/, '');\n"
                "        const obj = JSON.parse(cleaned);\n"
                "        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;\n"
                "        return required_keys.every((k) => Object.prototype.hasOwnProperty.call(obj, k));\n"
                "    } catch {\n"
                "        return false;\n"
                "    }\n"
                "};\n"
            ),
            "typescript": (
                "function validate_agent_json(raw_text: string, required_keys: string[]): boolean {\n"
                "    try {\n"
                "        const cleaned = raw_text.trim().replace(/^```(?:json)?\\s*/i, '').replace(/\\s*```$/, '');\n"
                "        const obj = JSON.parse(cleaned);\n"
                "        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;\n"
                "        return required_keys.every((k) => Object.prototype.hasOwnProperty.call(obj, k));\n"
                "    } catch {\n"
                "        return false;\n"
                "    }\n"
                "}\n"
            ),
        },
    },
]

# System Design Track (track='system_design')
SYSTEM_DESIGN_PROBLEMS: List[Dict[str, Any]] = [
    {
        "problem_id": "SYS-401",
        "frontend_id": "SYS-401",
        "slug": "sys-token-bucket-rate-limiter",
        "title": "System Design: Sliding Window API Rate Limiter",
        "difficulty": "Medium",
        "track": "system_design",
        "topics": ["System Design", "Rate Limiter", "Sliding Window", "Backend Infra"],
        "description": (
            "Design an API Gateway sliding-window rate limiter. Given `timestamps` (sorted integers in seconds), `limit` (max requests), and `window` (seconds), "
            "process each request sequentially: allow it if fewer than `limit` allowed requests occurred in `[t - window + 1, t]`, and return a boolean list of allow/reject decisions."
        ),
        "examples": [
            {"example_num": 1, "example_text": "Input: timestamps = [1, 2, 3, 4, 12], limit = 3, window = 10\nOutput: [true, true, true, false, true]"},
            {"example_num": 2, "example_text": "Input: timestamps = [0, 0, 1, 2], limit = 2, window = 2\nOutput: [true, true, false, true]"},
        ],
        "constraints": ["0 <= len(timestamps) <= 10^4", "1 <= limit, window <= 10^4"],
        "hints": ["Use a `collections.deque` storing only timestamps of ALLOWED requests.", "Pop elements from the left while `q[0] <= t - window`."],
        "starter_code": {
            "python": (
                "from collections import deque\n\n"
                "class Solution:\n"
                "    def allow_requests(self, timestamps, limit, window):\n"
                "        # TODO: Pop expired timestamps <= t - window and enforce limit\n"
                "        return []\n"
            ),
            "javascript": (
                "var allow_requests = function(timestamps, limit, window) {\n"
                "    // TODO: Implement sliding window rate limiter\n"
                "    return [];\n"
                "};\n"
            ),
            "typescript": (
                "function allow_requests(timestamps: number[], limit: number, window: number): boolean[] {\n"
                "    // TODO: Implement sliding window rate limiter\n"
                "    return [];\n"
                "}\n"
            ),
        },
    },
    {
        "problem_id": "SYS-402",
        "frontend_id": "SYS-402",
        "slug": "sys-ttl-lru-cache",
        "title": "System Design: Distributed Cache with LRU & TTL Expiry",
        "difficulty": "Hard",
        "track": "system_design",
        "topics": ["System Design", "Caching", "LRU", "TTL"],
        "description": (
            "Simulate a Redis-style cache with capacity `cap` and operations `ops` of the form `[\"put\", key, val, exp_ts]` or `[\"get\", key, now_ts]`. "
            "Expired items (`now_ts >= exp_ts`) return `-1` and must be evicted before LRU checks. Return the list of results for every `get` operation."
        ),
        "examples": [
            {"example_num": 1, "example_text": 'Input: cap = 2, ops = [["put", 1, 10, 5], ["get", 1, 3], ["get", 1, 5]]\nOutput: [10, -1]'},
            {"example_num": 2, "example_text": 'Input: cap = 2, ops = [["put", 1, 10, 100], ["put", 2, 20, 100], ["get", 1, 2], ["put", 3, 30, 100], ["get", 2, 3], ["get", 1, 3]]\nOutput: [10, -1, 10]'},
        ],
        "constraints": ["1 <= cap <= 500"],
        "hints": ["Use `collections.OrderedDict` mapping `key -> (val, exp_ts)`.", "On `get`, check expiration first; if valid, `move_to_end(key)`."],
        "starter_code": {
            "python": (
                "from collections import OrderedDict\n\n"
                "class Solution:\n"
                "    def simulate_cache(self, cap, ops):\n"
                "        cache = OrderedDict()\n"
                "        out = []\n"
                "        for op in ops:\n"
                "            if op[0] == 'put':\n"
                "                _, k, v, exp_ts = op\n"
                "                if k in cache:\n"
                "                    cache.move_to_end(k)\n"
                "                cache[k] = (v, exp_ts)\n"
                "                if len(cache) > cap:\n"
                "                    cache.popitem(last=False)\n"
                "            else:\n"
                "                _, k, now_ts = op\n"
                "                if k not in cache:\n"
                "                    out.append(-1)\n"
                "                else:\n"
                "                    v, exp_ts = cache[k]\n"
                "                    if now_ts >= exp_ts:\n"
                "                        del cache[k]\n"
                "                        out.append(-1)\n"
                "                    else:\n"
                "                        cache.move_to_end(k)\n"
                "                        out.append(v)\n"
                "        return out\n"
            ),
            "javascript": (
                "var simulate_cache = function(cap, ops) {\n"
                "    const cache = new Map();\n"
                "    const out = [];\n"
                "    for (const op of ops) {\n"
                "        if (op[0] === 'put') {\n"
                "            const [, k, v, exp] = op;\n"
                "            if (cache.has(k)) cache.delete(k);\n"
                "            cache.set(k, [v, exp]);\n"
                "            if (cache.size > cap) cache.delete(cache.keys().next().value);\n"
                "        } else {\n"
                "            const [, k, now] = op;\n"
                "            if (!cache.has(k)) { out.push(-1); continue; }\n"
                "            const [v, exp] = cache.get(k);\n"
                "            cache.delete(k);\n"
                "            if (now >= exp) { out.push(-1); } else { cache.set(k, [v, exp]); out.push(v); }\n"
                "        }\n"
                "    }\n"
                "    return out;\n"
                "};\n"
            ),
            "typescript": (
                "function simulate_cache(cap: number, ops: any[][]): number[] {\n"
                "    const cache = new Map<number, [number, number]>();\n"
                "    const out: number[] = [];\n"
                "    for (const op of ops) {\n"
                "        if (op[0] === 'put') {\n"
                "            const [, k, v, exp] = op;\n"
                "            if (cache.has(k)) cache.delete(k);\n"
                "            cache.set(k, [v, exp]);\n"
                "            if (cache.size > cap) cache.delete(cache.keys().next().value as number);\n"
                "        } else {\n"
                "            const [, k, now] = op;\n"
                "            if (!cache.has(k)) { out.push(-1); continue; }\n"
                "            const [v, exp] = cache.get(k)!;\n"
                "            cache.delete(k);\n"
                "            if (now >= exp) { out.push(-1); } else { cache.set(k, [v, exp]); out.push(v); }\n"
                "        }\n"
                "    }\n"
                "    return out;\n"
                "}\n"
            ),
        },
    },
    {
        "problem_id": "SYS-403",
        "frontend_id": "SYS-403",
        "slug": "sys-consistent-hashing-ring",
        "title": "System Design: Consistent Hashing Shard Router",
        "difficulty": "Medium",
        "track": "system_design",
        "topics": ["System Design", "Consistent Hashing", "Sharding", "Distributed Systems"],
        "description": (
            "Given sorted ring positions `nodes` (list of `[pos, node_name]`) on a ring `[0, 360)` and request hash angles `keys`, "
            "route each key clockwise to the first node with `pos >= key` (wrapping around to `nodes[0]` if `key > nodes[-1][0]`). Return the assigned `node_name` list."
        ),
        "examples": [
            {"example_num": 1, "example_text": 'Input: nodes = [[30, "shard-A"], [120, "shard-B"], [250, "shard-C"]], keys = [15, 120, 300]\nOutput: ["shard-A", "shard-B", "shard-A"]'},
        ],
        "constraints": ["1 <= len(nodes) <= 10^4", "0 <= key < 360"],
        "hints": ["Use `bisect.bisect_left` on node positions.", "If index == len(nodes), wrap around to index 0."],
        "starter_code": {
            "python": (
                "import bisect\n\n"
                "class Solution:\n"
                "    def route_keys(self, nodes, keys):\n"
                "        positions = [p for p, _ in nodes]\n"
                "        out = []\n"
                "        for k in keys:\n"
                "            idx = bisect.bisect_left(positions, k)\n"
                "            if idx == len(nodes):\n"
                "                idx = 0\n"
                "            out.append(nodes[idx][1])\n"
                "        return out\n"
            ),
            "javascript": (
                "var route_keys = function(nodes, keys) {\n"
                "    return keys.map((k) => {\n"
                "        for (const [pos, name] of nodes) {\n"
                "            if (pos >= k) return name;\n"
                "        }\n"
                "        return nodes[0][1];\n"
                "    });\n"
                "};\n"
            ),
            "typescript": (
                "function route_keys(nodes: [number, string][], keys: number[]): string[] {\n"
                "    return keys.map((k) => {\n"
                "        for (const [pos, name] of nodes) {\n"
                "            if (pos >= k) return name;\n"
                "        }\n"
                "        return nodes[0][1];\n"
                "    });\n"
                "}\n"
            ),
        },
    },
]


def _order_dsa_questions(questions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    by_slug = {q.get("problem_slug"): q for q in questions if q.get("problem_slug")}
    ordered: List[Dict[str, Any]] = []
    seen = set()

    for slug in PRIORITY_SLUGS:
        q = by_slug.get(slug)
        if q and slug not in seen:
            ordered.append(q)
            seen.add(slug)

    def sort_key(item: Dict[str, Any]) -> int:
        try:
            return int(item.get("frontend_id") or item.get("problem_id") or 999999)
        except (TypeError, ValueError):
            return 999999

    for q in sorted(questions, key=sort_key):
        slug = q.get("problem_slug")
        if slug and slug not in seen:
            ordered.append(q)
            seen.add(slug)
    return ordered


def seed_all(force: bool = False) -> Dict[str, int]:
    init_db()
    db = SessionLocal()
    try:
        existing_total = db.query(Problem).count()
        existing_ml = db.query(Problem).filter(Problem.track == "ml_debug").count()
        existing_rag = db.query(Problem).filter(Problem.track == "rag_debug").count()
        existing_agents = db.query(Problem).filter(Problem.track == "ai_agents").count()
        existing_sys = db.query(Problem).filter(Problem.track == "system_design").count()
        if (
            existing_total >= 2500
            and existing_ml >= len(ML_DEBUG_PROBLEMS)
            and existing_rag >= len(RAG_DEBUG_PROBLEMS)
            and existing_agents >= len(AI_AGENT_PROBLEMS)
            and existing_sys >= len(SYSTEM_DESIGN_PROBLEMS)
            and not force
        ):
            return {
                "problems": existing_total,
                "ml_debug": existing_ml,
                "rag_debug": existing_rag,
                "ai_agents": existing_agents,
                "system_design": existing_sys,
                "company_tags": db.query(CompanyTag).count(),
            }

        if force:
            db.query(CompanyTag).delete()
            db.query(Problem).delete()
            db.commit()

        existing_slugs = {r[0]: r[1] for r in db.query(Problem.slug, Problem.id).all()}

        # 1. Seed 2,913 DSA Problems
        dsa_inserted = 0
        if MERGED_JSON_PATH.exists():
            with open(MERGED_JSON_PATH, "r", encoding="utf-8") as f:
                raw = json.load(f)
            questions = raw.get("questions", []) if isinstance(raw, dict) else raw
            for q in _order_dsa_questions(questions):
                slug = q.get("problem_slug")
                if not slug or slug in existing_slugs:
                    continue
                raw_snippets = q.get("code_snippets") or {}
                examples = q.get("examples") or []
                prob = Problem(
                    problem_id=str(q.get("problem_id") or q.get("frontend_id") or ""),
                    frontend_id=str(q.get("frontend_id") or q.get("problem_id") or ""),
                    slug=slug,
                    title=q.get("title") or slug,
                    difficulty=q.get("difficulty") or "Medium",
                    track="dsa",
                    topics=q.get("topics") or [],
                    description=q.get("description") or "",
                    examples=examples,
                    constraints=q.get("constraints") or [],
                    starter_code={
                        "python": raw_snippets.get("python3") or raw_snippets.get("python") or "# Write your Python solution here\n",
                        "javascript": raw_snippets.get("javascript") or "// Write your JavaScript solution here\n",
                        "typescript": raw_snippets.get("typescript") or "// Write your TypeScript solution here\n",
                        "java": raw_snippets.get("java") or "",
                    },
                    buggy_code=None,
                    hints=q.get("hints") or [],
                    test_cases=parse_examples_to_testcases(examples),
                    hidden_assertions=None,
                )
                db.add(prob)
                existing_slugs[slug] = -1
                dsa_inserted += 1
            db.commit()

        # 2. Seed AI/ML, RAG Debug, AI Agents & System Design Tracks
        EXTRA_TRACK_LIST = [
            ("ml_debug", ML_DEBUG_PROBLEMS),
            ("rag_debug", RAG_DEBUG_PROBLEMS),
            ("ai_agents", AI_AGENT_PROBLEMS),
            ("system_design", SYSTEM_DESIGN_PROBLEMS),
        ]
        ml_inserted = 0
        for tr_name, tr_items in EXTRA_TRACK_LIST:
            for item in tr_items:
                if item["slug"] in existing_slugs:
                    continue
                examples = item.get("examples") or []
                prob = Problem(
                    problem_id=item["problem_id"],
                    frontend_id=item["frontend_id"],
                    slug=item["slug"],
                    title=item["title"],
                    difficulty=item["difficulty"],
                    track=tr_name,
                    topics=item["topics"],
                    description=item["description"],
                    examples=examples,
                    constraints=item["constraints"],
                    starter_code=item["starter_code"],
                    buggy_code=item.get("buggy_code"),
                    hints=item["hints"],
                    test_cases=parse_examples_to_testcases(examples),
                    hidden_assertions=item.get("hidden_assertions"),
                    hidden_tests=item.get("hidden_assertions"),
                )
                db.add(prob)
                existing_slugs[item["slug"]] = -1
                ml_inserted += 1
        db.commit()

        # 3. Seed MANGO Company Tags (curated + optional company_tags.json file)
        slug_to_id = {r[0]: r[1] for r in db.query(Problem.slug, Problem.id).all()}
        existing_pairs = {
            (r[0], r[1]) for r in db.query(CompanyTag.company_name, CompanyTag.problem_id).all()
        }

        tag_source: Dict[str, List[Tuple[str, int]]] = {k: list(v) for k, v in MANGO_TAGS.items()}
        if COMPANY_TAGS_JSON_PATH.exists():
            try:
                with open(COMPANY_TAGS_JSON_PATH, "r", encoding="utf-8") as cf:
                    extra = json.load(cf)
                if isinstance(extra, dict):
                    for comp, entries in extra.items():
                        lst = tag_source.setdefault(comp, [])
                        for idx, entry in enumerate(entries or []):
                            if isinstance(entry, str):
                                lst.append((entry, idx + 1))
                            elif isinstance(entry, dict) and entry.get("slug"):
                                lst.append((entry["slug"], int(entry.get("rank", idx + 1))))
            except Exception as exc:
                print(f"[seed_all] Optional company_tags.json skipped ({exc})")

        tags_inserted = 0
        for company, pairs in tag_source.items():
            for slug, rank in pairs:
                pid = slug_to_id.get(slug)
                if not pid or (company, pid) in existing_pairs:
                    continue
                db.add(CompanyTag(problem_id=pid, company_name=company, frequency_rank=rank))
                existing_pairs.add((company, pid))
                tags_inserted += 1
        db.commit()

        summary = {
            "problems": db.query(Problem).count(),
            "dsa_inserted": dsa_inserted,
            "ml_debug": db.query(Problem).filter(Problem.track == "ml_debug").count(),
            "rag_debug": db.query(Problem).filter(Problem.track == "rag_debug").count(),
            "ai_agents": db.query(Problem).filter(Problem.track == "ai_agents").count(),
            "system_design": db.query(Problem).filter(Problem.track == "system_design").count(),
            "company_tags": db.query(CompanyTag).count(),
        }
        print(f"[seed_all] Complete: {summary}")
        return summary
    finally:
        db.close()


if __name__ == "__main__":
    seed_all(force=True)
