"""
Saturn.ai DSA Execution, AST Loop Analyzer & Saturn Logic Score (SLS) Engine.
Supports Python (native subprocess + AST), JavaScript (Node.js), and TypeScript (tsc + Node.js).
"""

import ast
import json
import os
import re
import subprocess
import sys
import tempfile
import textwrap
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

try:
    from seed_db import Base, DB_PATH, DSAProblem, seed_database
except ImportError:
    from backend.seed_db import Base, DB_PATH, DSAProblem, seed_database

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
DATABASE_URL = f"sqlite:///{DB_PATH.as_posix()}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def ensure_db_ready():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        count = db.query(DSAProblem).count()
        if count == 0:
            db.close()
            seed_database(force=False)
    finally:
        db.close()


# =====================================================================
# 1. EXAMPLE PARSER (Input/Output extraction from merged_problems.json)
# =====================================================================

def _split_top_level_assignments(input_str: str) -> List[Tuple[str, str]]:
    """Splits 'nums = [2,7,11,15], target = 9' safely outside brackets/quotes."""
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
    """Converts LeetCode JS-style literal ('[1,2]', 'true', 'null', '\"abc\"') to Python data."""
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
    # Replace single quotes with double quotes or use ast.literal_eval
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
# 2. PYTHON & JS/TS AST ANALYZER + SATURN LOGIC SCORE (SLS)
# =====================================================================

def analyze_python_ast(code: str) -> Dict[str, Any]:
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return {
            "valid": False,
            "syntax_error": {
                "type": type(e).__name__,
                "message": e.msg,
                "line": e.lineno or 1,
                "column": e.offset or 1,
                "text": (e.text or "").rstrip("\n"),
            },
            "max_loop_depth": 0,
            "branch_count": 0,
            "function_count": 0,
            "estimated_complexity": "Syntax Error",
            "uses_hash_lookup": False,
            "quality_score": 0,
            "warnings": [f"Line {e.lineno or 1}: {e.msg}"],
        }

    max_depth = 0
    branch_count = 0
    function_count = 0
    uses_hash_lookup = False
    has_recursion = False
    func_names = set()

    def walk_loops(node: ast.AST, depth: int):
        nonlocal max_depth
        is_loop = isinstance(node, (ast.For, ast.AsyncFor, ast.While, ast.ListComp, ast.SetComp, ast.DictComp))
        new_depth = depth + 1 if is_loop else depth
        if new_depth > max_depth:
            max_depth = new_depth
        for child in ast.iter_child_nodes(node):
            walk_loops(child, new_depth)

    walk_loops(tree, 0)

    for node in ast.walk(tree):
        if isinstance(node, (ast.If, ast.IfExp, ast.Try, ast.With)):
            branch_count += 1
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            function_count += 1
            func_names.add(node.name)
        elif isinstance(node, (ast.Dict, ast.Set)):
            uses_hash_lookup = True
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if node.func.id in {"dict", "set", "defaultdict", "Counter"}:
                uses_hash_lookup = True
            if node.func.id in func_names:
                has_recursion = True

    if max_depth == 0:
        est_complexity = "O(N) / Recursion" if has_recursion else "O(1)"
    elif max_depth == 1:
        est_complexity = "O(N)"
    elif max_depth == 2:
        est_complexity = "O(N²)"
    else:
        est_complexity = f"O(N^{max_depth})"

    warnings: List[str] = []
    if max_depth >= 2:
        warnings.append(
            f"Nested loop depth {max_depth} detected ({est_complexity}). Consider Hash Table or Two Pointers for O(N)."
        )

    quality_score = max(45, min(99, 96 - max(0, max_depth - 1) * 14 - max(0, branch_count - 5) * 2 + (4 if uses_hash_lookup else 0)))

    return {
        "valid": True,
        "syntax_error": None,
        "max_loop_depth": max_depth,
        "branch_count": branch_count,
        "function_count": function_count,
        "estimated_complexity": est_complexity,
        "uses_hash_lookup": uses_hash_lookup,
        "quality_score": quality_score,
        "warnings": warnings,
    }


def analyze_js_ts_ast_heuristic(code: str) -> Dict[str, Any]:
    """Static loop nesting & branch heuristic for JS/TS (actual syntax/types checked by Node/tsc)."""
    max_depth = 0
    loop_depth_stack: List[int] = []
    brace_depth = 0
    branch_count = 0

    lines = code.splitlines()
    for line in lines:
        stripped = line.strip()
        if stripped.startswith("//") or stripped.startswith("*"):
            continue
        if re.search(r"\b(for|while)\s*\(", stripped) or ".forEach(" in stripped or ".map(" in stripped:
            loop_depth_stack.append(brace_depth)
            max_depth = max(max_depth, len(loop_depth_stack))
        if re.search(r"\b(if|else\s+if|switch|try)\b", stripped):
            branch_count += 1
        brace_depth += stripped.count("{") - stripped.count("}")
        while loop_depth_stack and brace_depth <= loop_depth_stack[-1]:
            loop_depth_stack.pop()

    uses_hash = bool(re.search(r"\b(new\s+Map|new\s+Set|\{\s*\})", code))
    if max_depth == 0:
        est_complexity = "O(1)"
    elif max_depth == 1:
        est_complexity = "O(N)"
    elif max_depth == 2:
        est_complexity = "O(N²)"
    else:
        est_complexity = f"O(N^{max_depth})"

    warnings = []
    if max_depth >= 2:
        warnings.append(
            f"Nested loop depth {max_depth} detected ({est_complexity}). Consider Map/Set lookup to optimize to O(N)."
        )

    quality_score = max(45, min(99, 95 - max(0, max_depth - 1) * 14 + (4 if uses_hash else 0)))
    return {
        "valid": True,
        "syntax_error": None,
        "max_loop_depth": max_depth,
        "branch_count": branch_count,
        "function_count": len(re.findall(r"\b(function\s+\w+|=>)\b", code)),
        "estimated_complexity": est_complexity,
        "uses_hash_lookup": uses_hash,
        "quality_score": quality_score,
        "warnings": warnings,
    }


def compute_sls_score(
    passed_count: int,
    total_count: int,
    has_error: bool,
    ast_analysis: Dict[str, Any],
    exec_ms: float,
) -> Dict[str, Any]:
    if has_error:
        logic_score = 18
        delta = -5
        rank = "Diagnostic Repair Needed"
    elif total_count > 0:
        pass_ratio = passed_count / total_count
        correctness_pts = int(round(pass_ratio * 55))
        depth = ast_analysis.get("max_loop_depth", 1)
        efficiency_pts = 25 if depth <= 1 else (14 if depth == 2 else 6)
        speed_pts = 10 if exec_ms < 150 else 5
        quality_pts = 10 if ast_analysis.get("quality_score", 70) >= 85 else 6
        logic_score = min(100, correctness_pts + efficiency_pts + speed_pts + quality_pts)
        delta = 15 if pass_ratio == 1.0 else (4 if pass_ratio >= 0.5 else 0)
        rank = "Top 5% Verified" if logic_score >= 90 else ("Top 15% Architect" if logic_score >= 75 else "Needs Optimization")
    else:
        # Standalone script run without test suite
        logic_score = min(95, ast_analysis.get("quality_score", 85))
        delta = 2
        rank = "Clean Execution"

    return {
        "logic_score": logic_score,
        "delta": delta,
        "rank_label": rank,
    }


# =====================================================================
# 3. SAFE SUBPROCESS EXECUTION HARNESSES (Python, JS, TypeScript)
# =====================================================================

def _extract_python_entrypoint(code: str, snippet: str = "") -> Optional[Tuple[str, str]]:
    """Returns ('class_method', method_name) or ('function', func_name) or None.
    Prefers matching the expected method/function from starter snippet first so helper functions don't hijack tests.
    """
    try:
        tree = ast.parse(code)
    except Exception:
        return None

    expected_method: Optional[str] = None
    if snippet:
        try:
            s_tree = ast.parse(snippet + "\n    pass" if snippet.rstrip().endswith(":") else snippet)
            for node in s_tree.body:
                if isinstance(node, ast.ClassDef) and node.name == "Solution":
                    for item in node.body:
                        if isinstance(item, ast.FunctionDef) and not item.name.startswith("_"):
                            expected_method = item.name
                            break
        except Exception:
            pass

    for node in tree.body:
        if isinstance(node, ast.ClassDef) and node.name == "Solution":
            methods = [item.name for item in node.body if isinstance(item, ast.FunctionDef) and not item.name.startswith("_")]
            if expected_method and expected_method in methods:
                return ("class_method", expected_method)
            if methods:
                return ("class_method", methods[0])
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and not node.name.startswith("_"):
            return ("function", node.name)
    return None


def _execute_python(
    code: str,
    test_cases: List[Dict[str, Any]],
    starter_snippet: str = "",
) -> Dict[str, Any]:
    ast_info = analyze_python_ast(code)
    if not ast_info["valid"]:
        err = ast_info["syntax_error"]
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 0.0)
        return {
            "status": "syntax_error",
            "language": "python",
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": 0,
            "stdout": "",
            "stderr": f"File \"Solution.py\", line {err['line']}\n  {err['text']}\nSyntaxError: {err['message']}",
            "error": {
                "type": err["type"],
                "message": err["message"],
                "line": err["line"],
                "column": err["column"],
            },
            "test_results": [],
            "ast_analysis": ast_info,
            "sls": sls,
        }

    entrypoint = _extract_python_entrypoint(code, starter_snippet)
    # Detect if ListNode or TreeNode are referenced in starter/user code
    uses_listnode = "ListNode" in starter_snippet or "ListNode" in code
    uses_treenode = "TreeNode" in starter_snippet or "TreeNode" in code

    prelude = textwrap.dedent("""
        import json, sys, time, math, heapq, bisect, collections, itertools, functools, re, traceback, io, contextlib
        from typing import List, Optional, Dict, Set, Tuple, Any
        from collections import defaultdict, Counter, deque

        class ListNode:
            def __init__(self, val=0, next=None):
                self.val = val
                self.next = next

        class TreeNode:
            def __init__(self, val=0, left=None, right=None):
                self.val = val
                self.left = left
                self.right = right

        def _to_listnode(arr):
            if not isinstance(arr, list):
                return arr
            dummy = ListNode(0)
            cur = dummy
            for v in arr:
                cur.next = ListNode(v)
                cur = cur.next
            return dummy.next

        def _from_listnode(node):
            out = []
            seen = set()
            while node is not None and id(node) not in seen:
                seen.add(id(node))
                out.append(node.val)
                node = node.next
            return out

        def _to_treenode(arr):
            if not isinstance(arr, list) or not arr:
                return None if isinstance(arr, list) else arr
            root = TreeNode(arr[0])
            q = deque([root])
            i = 1
            while q and i < len(arr):
                node = q.popleft()
                if i < len(arr) and arr[i] is not None:
                    node.left = TreeNode(arr[i])
                    q.append(node.left)
                i += 1
                if i < len(arr) and arr[i] is not None:
                    node.right = TreeNode(arr[i])
                    q.append(node.right)
                i += 1
            return root

        def _from_treenode(root):
            if root is None:
                return []
            out = []
            q = deque([root])
            while q:
                node = q.popleft()
                if node is None:
                    out.append(None)
                else:
                    out.append(node.val)
                    q.append(node.left)
                    q.append(node.right)
            while out and out[-1] is None:
                out.pop()
            return out
    """).lstrip()

    prelude_lines = len(prelude.splitlines()) + 1  # +1 for compile offset

    runner_script = textwrap.dedent("""
        USER_CODE = __USER_CODE_JSON__
        TEST_CASES = __TEST_CASES_JSON__
        ENTRYPOINT = __ENTRYPOINT_JSON__
        USES_LISTNODE = __USES_LISTNODE__
        USES_TREENODE = __USES_TREENODE__

        def _clean_tb(exc):
            tb_frames = traceback.extract_tb(exc.__traceback__)
            user_line = None
            lines = []
            for frame in tb_frames:
                if frame.filename == "Solution.py":
                    user_line = frame.lineno
                    lines.append(f'  File "Solution.py", line {frame.lineno}, in {frame.name}')
            if not lines:
                for frame in tb_frames[-2:]:
                    lines.append(f'  File "{frame.filename}", line {frame.lineno}, in {frame.name}')
            lines.append(f"{type(exc).__name__}: {exc}")
            return user_line or 1, "\\n".join(lines)

        ns = {
            "List": List, "Optional": Optional, "Dict": Dict, "Set": Set, "Tuple": Tuple, "Any": Any,
            "defaultdict": defaultdict, "Counter": Counter, "deque": deque,
            "heapq": heapq, "bisect": bisect, "math": math, "collections": collections,
            "itertools": itertools, "functools": functools, "re": re,
            "ListNode": ListNode, "TreeNode": TreeNode,
        }

        stdout_buf = io.StringIO()
        start_total = time.perf_counter()

        try:
            compiled = compile(USER_CODE, "Solution.py", "exec")
            with contextlib.redirect_stdout(stdout_buf):
                exec(compiled, ns)
        except Exception as exc:
            u_line, tb_str = _clean_tb(exc)
            print(json.dumps({
                "status": "runtime_error",
                "stdout": stdout_buf.getvalue(),
                "stderr": tb_str,
                "error": {"type": type(exc).__name__, "message": str(exc), "line": u_line, "column": 1},
                "test_results": [],
                "execution_time_ms": round((time.perf_counter() - start_total) * 1000, 2),
            }))
            sys.exit(0)

        results = []
        runtime_err = None
        if ENTRYPOINT and TEST_CASES:
            kind, name = ENTRYPOINT
            try:
                target_fn = getattr(ns["Solution"](), name) if kind == "class_method" else ns[name]
            except Exception as exc:
                u_line, tb_str = _clean_tb(exc)
                print(json.dumps({
                    "status": "runtime_error",
                    "stdout": stdout_buf.getvalue(),
                    "stderr": tb_str,
                    "error": {"type": type(exc).__name__, "message": str(exc), "line": u_line, "column": 1},
                    "test_results": [],
                    "execution_time_ms": round((time.perf_counter() - start_total) * 1000, 2),
                }))
                sys.exit(0)

            for tc in TEST_CASES:
                case_buf = io.StringIO()
                t0 = time.perf_counter()
                try:
                    import copy
                    args = copy.deepcopy(tc["args"])
                    if USES_LISTNODE:
                        args = [_to_listnode(a) if isinstance(a, list) else a for a in args]
                    elif USES_TREENODE:
                        args = [_to_treenode(a) if isinstance(a, list) else a for a in args]
                    with contextlib.redirect_stdout(case_buf):
                        actual = target_fn(*args)
                    if USES_LISTNODE and isinstance(actual, ListNode):
                        actual = _from_listnode(actual)
                    elif USES_TREENODE and isinstance(actual, TreeNode):
                        actual = _from_treenode(actual)
                    dt = round((time.perf_counter() - t0) * 1000, 2)
                    expected = tc["expected"]
                    passed = (actual == expected)
                    results.append({
                        "case_num": tc["case_num"],
                        "input": tc["raw_input"],
                        "expected": json.dumps(expected),
                        "actual": json.dumps(actual),
                        "passed": passed,
                        "stdout": case_buf.getvalue(),
                        "time_ms": dt,
                    })
                except Exception as exc:
                    u_line, tb_str = _clean_tb(exc)
                    runtime_err = {"type": type(exc).__name__, "message": str(exc), "line": u_line, "column": 1, "traceback": tb_str}
                    results.append({
                        "case_num": tc["case_num"],
                        "input": tc["raw_input"],
                        "expected": json.dumps(tc["expected"]),
                        "actual": f"{type(exc).__name__}: {exc}",
                        "passed": False,
                        "stdout": case_buf.getvalue(),
                        "time_ms": round((time.perf_counter() - t0) * 1000, 2),
                        "error_line": u_line,
                    })
                    break

        total_ms = round((time.perf_counter() - start_total) * 1000, 2)
        print(json.dumps({
            "status": "runtime_error" if runtime_err else "ok",
            "stdout": stdout_buf.getvalue(),
            "stderr": runtime_err["traceback"] if runtime_err else "",
            "error": ({k: v for k, v in runtime_err.items() if k != "traceback"} if runtime_err else None),
            "test_results": results,
            "execution_time_ms": total_ms,
        }))
    """)

    full_script = prelude + "\n" + (
        runner_script
        .replace("__USER_CODE_JSON__", json.dumps(code))
        .replace("__TEST_CASES_JSON__", json.dumps(test_cases))
        .replace("__ENTRYPOINT_JSON__", json.dumps(entrypoint))
        .replace("__USES_LISTNODE__", "True" if uses_listnode else "False")
        .replace("__USES_TREENODE__", "True" if uses_treenode else "False")
    )

    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as tmp:
        tmp.write(full_script)
        tmp_path = tmp.name

    try:
        proc = subprocess.run(
            [sys.executable, "-I", tmp_path],
            capture_output=True,
            text=True,
            timeout=4,
            encoding="utf-8",
            errors="replace",
        )
    except subprocess.TimeoutExpired:
        os.unlink(tmp_path)
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 4000.0)
        return {
            "status": "time_limit_exceeded",
            "language": "python",
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": 4000,
            "stdout": "",
            "stderr": "TimeoutExpired: Execution exceeded 4000ms limit (possible infinite loop).",
            "error": {"type": "TimeLimitExceeded", "message": "Execution timed out after 4000ms", "line": 1, "column": 1},
            "test_results": [],
            "ast_analysis": ast_info,
            "sls": sls,
        }
    finally:
        if os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass

    raw_out = (proc.stdout or "").strip()
    last_line = raw_out.splitlines()[-1] if raw_out else ""
    try:
        payload = json.loads(last_line)
    except Exception:
        err_msg = (proc.stderr or raw_out or "Unknown execution error").strip()
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 0.0)
        return {
            "status": "runtime_error",
            "language": "python",
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": 0,
            "stdout": raw_out,
            "stderr": err_msg,
            "error": {"type": "ExecutionError", "message": err_msg.splitlines()[-1] if err_msg else "Execution failed", "line": 1, "column": 1},
            "test_results": [],
            "ast_analysis": ast_info,
            "sls": sls,
        }

    results = payload.get("test_results") or []
    passed_count = sum(1 for r in results if r.get("passed"))
    total_count = len(test_cases) if (entrypoint and test_cases) else len(results)
    has_err = payload.get("status") == "runtime_error" or payload.get("error") is not None
    all_passed = (not has_err) and (total_count > 0 and passed_count == total_count)
    if has_err:
        final_status = payload["status"]
    elif total_count == 0:
        final_status = "executed"
    else:
        final_status = "accepted" if all_passed else "wrong_answer"
    exec_ms = payload.get("execution_time_ms", 0)
    sls = compute_sls_score(passed_count, total_count, has_err, ast_info, exec_ms)

    # Combine top-level stdout and per-case stdout for terminal visibility
    combined_stdout = payload.get("stdout", "")
    for r in results:
        if r.get("stdout"):
            combined_stdout += f"[Case {r['case_num']} stdout]\n{r['stdout']}"

    return {
        "status": final_status,
        "language": "python",
        "passed": all_passed,
        "passed_count": passed_count,
        "total_count": total_count,
        "execution_time_ms": exec_ms,
        "stdout": combined_stdout.strip(),
        "stderr": payload.get("stderr", ""),
        "error": payload.get("error"),
        "test_results": results,
        "ast_analysis": ast_info,
        "sls": sls,
    }


def _extract_js_ts_fn_name(code: str, starter_snippet: str = "") -> Optional[str]:
    patterns = [
        r"(?:var|let|const)\s+([a-zA-Z_]\w*)\s*=\s*function\s*\(",
        r"(?:var|let|const)\s+([a-zA-Z_]\w*)\s*=\s*\([^)]*\)\s*=>",
        r"function\s+([a-zA-Z_]\w*)\s*\(",
    ]
    for src in (starter_snippet, code):
        if not src:
            continue
        for pat in patterns:
            m = re.search(pat, src)
            if m:
                return m.group(1)
    return None


def _execute_js_or_ts(
    language: str,
    code: str,
    test_cases: List[Dict[str, Any]],
    starter_snippet: str = "",
) -> Dict[str, Any]:
    ast_info = analyze_js_ts_ast_heuristic(code)
    fn_name = _extract_js_ts_fn_name(code, starter_snippet)
    ts_dir = (PROJECT_ROOT / "node_modules" / "typescript").as_posix()

    runner_js = textwrap.dedent("""
        const vm = require('vm');
        const path = require('path');
        const LANGUAGE = __LANGUAGE_JSON__;
        const USER_CODE = __USER_CODE_JSON__;
        const TEST_CASES = __TEST_CASES_JSON__;
        const FN_NAME = __FN_NAME_JSON__;
        const TS_PATH = __TS_PATH_JSON__;

        let jsCode = USER_CODE;
        if (LANGUAGE === 'typescript') {
            try {
                const ts = require(TS_PATH);
                const fileName = 'Solution.ts';
                const compilerOptions = {
                    target: ts.ScriptTarget.ES2022,
                    module: ts.ModuleKind.CommonJS,
                    strict: false,
                    noImplicitAny: false,
                    skipLibCheck: true,
                    noEmitOnError: false,
                    types: [],
                };
                const virtualLibName = 'lib.virtual.d.ts';
                const virtualLibText = `
                    interface Boolean {}
                    interface Function { apply(thisArg: any, argArray?: any): any; call(thisArg: any, ...argArray: any[]): any; bind(thisArg: any, ...argArray: any[]): any; }
                    interface IArguments { length: number; [index: number]: any; }
                    interface Number { toFixed(fractionDigits?: number): string; toString(radix?: number): string; }
                    interface Object { constructor: Function; toString(): string; hasOwnProperty(v: PropertyKey): boolean; }
                    interface RegExp { exec(string: string): RegExpExecArray | null; test(string: string): boolean; }
                    interface RegExpExecArray extends Array<string> { index: number; input: string; }
                    interface String {
                        readonly length: number;
                        charAt(pos: number): string;
                        charCodeAt(index: number): number;
                        concat(...strings: string[]): string;
                        indexOf(searchString: string, position?: number): number;
                        lastIndexOf(searchString: string, position?: number): number;
                        slice(start?: number, end?: number): string;
                        split(splitter: string | RegExp, limit?: number): string[];
                        substring(start: number, end?: number): string;
                        toLowerCase(): string;
                        toUpperCase(): string;
                        trim(): string;
                        includes(searchString: string, position?: number): boolean;
                        startsWith(searchString: string, position?: number): boolean;
                        endsWith(searchString: string, endPosition?: number): boolean;
                        replace(searchValue: string | RegExp, replaceValue: string): string;
                        match(regexp: string | RegExp): RegExpExecArray | null;
                        repeat(count: number): string;
                        [index: number]: string;
                    }
                    interface Array<T> {
                        length: number;
                        push(...items: T[]): number;
                        pop(): T | undefined;
                        shift(): T | undefined;
                        unshift(...items: T[]): number;
                        concat(...items: (T | ReadonlyArray<T>)[]): T[];
                        join(separator?: string): string;
                        reverse(): T[];
                        slice(start?: number, end?: number): T[];
                        sort(compareFn?: (a: T, b: T) => number): this;
                        splice(start: number, deleteCount?: number, ...items: T[]): T[];
                        indexOf(searchElement: T, fromIndex?: number): number;
                        includes(searchElement: T, fromIndex?: number): boolean;
                        map<U>(callbackfn: (value: T, index: number, array: T[]) => U): U[];
                        filter(predicate: (value: T, index: number, array: T[]) => unknown): T[];
                        reduce<U>(callbackfn: (previousValue: U, currentValue: T, currentIndex: number, array: T[]) => U, initialValue: U): U;
                        reduce(callbackfn: (previousValue: T, currentValue: T, currentIndex: number, array: T[]) => T): T;
                        forEach(callbackfn: (value: T, index: number, array: T[]) => void): void;
                        some(predicate: (value: T, index: number, array: T[]) => unknown): boolean;
                        every(predicate: (value: T, index: number, array: T[]) => unknown): boolean;
                        find(predicate: (value: T, index: number, obj: T[]) => unknown): T | undefined;
                        fill(value: T, start?: number, end?: number): this;
                        flat<D extends number = 1>(depth?: D): any[];
                        [n: number]: T;
                    }
                    interface ReadonlyArray<T> { readonly length: number; readonly [n: number]: T; }
                    interface ArrayConstructor { new <T>(...items: T[]): T[]; new (arrayLength?: number): any[]; isArray(arg: any): arg is any[]; from<T>(iterable: any, mapfn?: (v: any, k: number) => T): T[]; }
                    declare var Array: ArrayConstructor;
                    interface Map<K, V> { clear(): void; delete(key: K): boolean; forEach(callbackfn: (value: V, key: K, map: Map<K, V>) => void): void; get(key: K): V | undefined; has(key: K): boolean; set(key: K, value: V): this; readonly size: number; keys(): any; values(): any; entries(): any; }
                    interface MapConstructor { new <K = any, V = any>(entries?: readonly (readonly [K, V])[] | null): Map<K, V>; }
                    declare var Map: MapConstructor;
                    interface Set<T> { add(value: T): this; clear(): void; delete(value: T): boolean; forEach(callbackfn: (value: T, value2: T, set: Set<T>) => void): void; has(value: T): boolean; readonly size: number; }
                    interface SetConstructor { new <T = any>(values?: readonly T[] | null): Set<T>; }
                    declare var Set: SetConstructor;
                    interface ObjectConstructor { keys(o: object): string[]; values<T = any>(o: any): T[]; entries<T = any>(o: any): [string, T][]; assign(target: any, ...sources: any[]): any; }
                    declare var Object: ObjectConstructor;
                    interface NumberConstructor { (value?: any): number; isInteger(number: unknown): boolean; isNaN(number: unknown): boolean; MAX_SAFE_INTEGER: number; MIN_SAFE_INTEGER: number; POSITIVE_INFINITY: number; NEGATIVE_INFINITY: number; }
                    declare var Number: NumberConstructor;
                    interface StringConstructor { (value?: any): string; fromCharCode(...codes: number[]): string; }
                    declare var String: StringConstructor;
                    declare var Math: { abs(x: number): number; ceil(x: number): number; floor(x: number): number; max(...values: number[]): number; min(...values: number[]): number; pow(x: number, y: number): number; round(x: number): number; sqrt(x: number): number; trunc(x: number): number; random(): number; };
                    declare var JSON: { parse(text: string): any; stringify(value: any): string; };
                    declare var console: { log(...data: any[]): void; error(...data: any[]): void; warn(...data: any[]): void; };
                    interface Error { name: string; message: string; stack?: string; }
                    interface ErrorConstructor { new (message?: string): Error; }
                    declare var Error: ErrorConstructor;
                    declare function parseInt(string: string, radix?: number): number;
                    declare function parseFloat(string: string): number;
                    declare function isNaN(number: number): boolean;
                    declare var Infinity: number;
                    declare var NaN: number;
                    declare var undefined: undefined;
                    type PropertyKey = string | number | symbol;
                    type Record<K extends keyof any, T> = { [P in K]: T; };
                    class ListNode { val: number; next: ListNode | null; constructor(val?: number, next?: ListNode | null); }
                    class TreeNode { val: number; left: TreeNode | null; right: TreeNode | null; constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null); }
                `;
                const sourceFile = ts.createSourceFile(fileName, USER_CODE, ts.ScriptTarget.ES2022, true);
                const libSourceFile = ts.createSourceFile(virtualLibName, virtualLibText, ts.ScriptTarget.ES2022, true);
                const host = {
                    getSourceFile: (name) => name === fileName ? sourceFile : (name === virtualLibName ? libSourceFile : undefined),
                    getDefaultLibFileName: () => virtualLibName,
                    writeFile: () => {},
                    getCurrentDirectory: () => '',
                    getDirectories: () => [],
                    fileExists: (f) => f === fileName || f === virtualLibName,
                    readFile: (f) => f === fileName ? USER_CODE : (f === virtualLibName ? virtualLibText : undefined),
                    getCanonicalFileName: (f) => f,
                    useCaseSensitiveFileNames: () => true,
                    getNewLine: () => '\\n',
                };
                const program = ts.createProgram([fileName], compilerOptions, host);
                const diagnostics = [
                    ...program.getSyntacticDiagnostics(sourceFile),
                    ...program.getSemanticDiagnostics(sourceFile),
                ].filter(d => d.category === ts.DiagnosticCategory.Error);

                if (diagnostics.length > 0) {
                    const d = diagnostics[0];
                    const pos = d.file && typeof d.start === 'number'
                        ? d.file.getLineAndCharacterOfPosition(d.start)
                        : { line: 0, character: 0 };
                    const msg = ts.flattenDiagnosticMessageText(d.messageText, '\\n');
                    const formatted = diagnostics.slice(0, 4).map(item => {
                        const p = item.file && typeof item.start === 'number'
                            ? item.file.getLineAndCharacterOfPosition(item.start)
                            : { line: 0, character: 0 };
                        return `Solution.ts(${p.line + 1},${p.character + 1}): error TS${item.code}: ${ts.flattenDiagnosticMessageText(item.messageText, ' ')}`;
                    }).join('\\n');
                    console.log(JSON.stringify({
                        status: 'syntax_error',
                        stdout: '',
                        stderr: formatted,
                        error: { type: `TS${d.code}`, message: msg, line: pos.line + 1, column: pos.character + 1 },
                        test_results: [],
                        execution_time_ms: 0
                    }));
                    process.exit(0);
                }

                const transpiled = ts.transpileModule(USER_CODE, { compilerOptions });
                jsCode = transpiled.outputText;
            } catch (e) {
                console.log(JSON.stringify({
                    status: 'runtime_error',
                    stdout: '',
                    stderr: String(e),
                    error: { type: 'TypeScriptCompilerError', message: String(e), line: 1, column: 1 },
                    test_results: [],
                    execution_time_ms: 0
                }));
                process.exit(0);
            }
        }

        const logs = [];
        const sandbox = {
            console: {
                log: (...args) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
                error: (...args) => logs.push('[stderr] ' + args.map(a => String(a)).join(' ')),
                warn: (...args) => logs.push('[warn] ' + args.map(a => String(a)).join(' ')),
            },
            Math, JSON, Array, Object, String, Number, Boolean, Map, Set, RegExp, Date, Error,
            parseInt, parseFloat, isNaN, isFinite, Infinity, NaN,
            exports: {}, module: { exports: {} },
        };

        const extractLine = (err) => {
            const st = String(err && err.stack || '');
            const m = st.match(/Solution\\.[jt]s:(\\d+)(?::(\\d+))?/);
            return m ? { line: parseInt(m[1], 10), col: parseInt(m[2] || '1', 10) } : { line: 1, col: 1 };
        };

        const tStart = performance.now();
        const context = vm.createContext(sandbox);
        const filename = LANGUAGE === 'typescript' ? 'Solution.ts' : 'Solution.js';

        try {
            const script = new vm.Script(jsCode, { filename });
            script.runInContext(context, { timeout: 3500 });
        } catch (err) {
            const loc = extractLine(err);
            console.log(JSON.stringify({
                status: err instanceof SyntaxError ? 'syntax_error' : 'runtime_error',
                stdout: logs.join('\\n'),
                stderr: `${filename}:${loc.line}\\n${err.name}: ${err.message}`,
                error: { type: err.name || 'Error', message: err.message || String(err), line: loc.line, column: loc.col },
                test_results: [],
                execution_time_ms: Number((performance.now() - tStart).toFixed(2))
            }));
            process.exit(0);
        }

        const results = [];
        let runtimeErr = null;
        const targetFn = FN_NAME ? context[FN_NAME] : null;

        if (typeof targetFn === 'function' && TEST_CASES.length > 0) {
            for (const tc of TEST_CASES) {
                const beforeIdx = logs.length;
                const t0 = performance.now();
                try {
                    const clonedArgs = JSON.parse(JSON.stringify(tc.args));
                    const actual = targetFn(...clonedArgs);
                    const dt = Number((performance.now() - t0).toFixed(2));
                    const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
                    results.push({
                        case_num: tc.case_num,
                        input: tc.raw_input,
                        expected: JSON.stringify(tc.expected),
                        actual: actual === undefined ? 'undefined' : JSON.stringify(actual),
                        passed,
                        stdout: logs.slice(beforeIdx).join('\\n'),
                        time_ms: dt
                    });
                } catch (err) {
                    const loc = extractLine(err);
                    runtimeErr = {
                        type: err.name || 'RuntimeError',
                        message: err.message || String(err),
                        line: loc.line,
                        column: loc.col,
                        traceback: `${filename}:${loc.line}\\n${err.name}: ${err.message}`
                    };
                    results.push({
                        case_num: tc.case_num,
                        input: tc.raw_input,
                        expected: JSON.stringify(tc.expected),
                        actual: `${runtimeErr.type}: ${runtimeErr.message}`,
                        passed: false,
                        stdout: logs.slice(beforeIdx).join('\\n'),
                        time_ms: Number((performance.now() - t0).toFixed(2)),
                        error_line: loc.line
                    });
                    break;
                }
            }
        }

        console.log(JSON.stringify({
            status: runtimeErr ? 'runtime_error' : 'ok',
            stdout: logs.join('\\n'),
            stderr: runtimeErr ? runtimeErr.traceback : '',
            error: runtimeErr ? { type: runtimeErr.type, message: runtimeErr.message, line: runtimeErr.line, column: runtimeErr.column } : null,
            test_results: results,
            execution_time_ms: Number((performance.now() - tStart).toFixed(2))
        }));
    """).lstrip()

    full_js = (
        runner_js
        .replace("__LANGUAGE_JSON__", json.dumps(language))
        .replace("__USER_CODE_JSON__", json.dumps(code))
        .replace("__TEST_CASES_JSON__", json.dumps(test_cases))
        .replace("__FN_NAME_JSON__", json.dumps(fn_name))
        .replace("__TS_PATH_JSON__", json.dumps(ts_dir))
    )

    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tmp:
        tmp.write(full_js)
        tmp_path = tmp.name

    try:
        proc = subprocess.run(
            ["node", tmp_path],
            capture_output=True,
            text=True,
            timeout=4,
            encoding="utf-8",
            errors="replace",
        )
    except subprocess.TimeoutExpired:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 4000.0)
        return {
            "status": "time_limit_exceeded",
            "language": language,
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": 4000,
            "stdout": "",
            "stderr": "TimeoutExpired: Execution exceeded 4000ms limit.",
            "error": {"type": "TimeLimitExceeded", "message": "Execution timed out after 4000ms", "line": 1, "column": 1},
            "test_results": [],
            "ast_analysis": ast_info,
            "sls": sls,
        }
    finally:
        if os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass

    raw_out = (proc.stdout or "").strip()
    last_line = raw_out.splitlines()[-1] if raw_out else ""
    try:
        payload = json.loads(last_line)
    except Exception:
        err_msg = (proc.stderr or raw_out or "Node execution failed").strip()
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 0.0)
        return {
            "status": "runtime_error",
            "language": language,
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": 0,
            "stdout": raw_out,
            "stderr": err_msg,
            "error": {"type": "ExecutionError", "message": err_msg, "line": 1, "column": 1},
            "test_results": [],
            "ast_analysis": ast_info,
            "sls": sls,
        }

    results = payload.get("test_results") or []
    passed_count = sum(1 for r in results if r.get("passed"))
    total_count = len(test_cases) if (fn_name and test_cases) else len(results)
    has_err = payload.get("status") in ("syntax_error", "runtime_error") or payload.get("error") is not None
    all_passed = (not has_err) and (total_count > 0 and passed_count == total_count)
    if has_err:
        final_status = payload["status"]
    elif total_count == 0:
        final_status = "executed"
    else:
        final_status = "accepted" if all_passed else "wrong_answer"
    exec_ms = payload.get("execution_time_ms", 0)
    sls = compute_sls_score(passed_count, total_count, has_err, ast_info, exec_ms)

    return {
        "status": final_status,
        "language": language,
        "passed": all_passed,
        "passed_count": passed_count,
        "total_count": total_count,
        "execution_time_ms": exec_ms,
        "stdout": payload.get("stdout", ""),
        "stderr": payload.get("stderr", ""),
        "error": payload.get("error"),
        "test_results": results,
        "ast_analysis": ast_info,
        "sls": sls,
    }


def evaluate_authorship(
    code: str,
    starter_snippet: str,
    telemetry: Optional[Dict[str, Any]],
) -> Dict[str, Any]:
    t = telemetry or {}
    pasted_chars = int(t.get("pasted_chars") or 0)
    self_typed_chars = int(t.get("self_typed_chars") or 0)
    paste_events = int(t.get("paste_events") or 0)
    keystroke_count = int(t.get("keystroke_count") or 0)
    wpm = int(t.get("wpm") or 0)

    is_untouched_stub = bool(starter_snippet.strip()) and (code.strip() == starter_snippet.strip())
    total_tracked = self_typed_chars + pasted_chars

    if pasted_chars > 25 or (paste_events >= 1 and total_tracked > 0 and (pasted_chars / total_tracked) > 0.35):
        human_flow_pct = round(max(5.0, (self_typed_chars / max(1, total_tracked)) * 100.0), 1)
        return {
            "verdict": "COPY_PASTE_DETECTED",
            "is_self_written": False,
            "human_flow_pct": human_flow_pct,
            "self_typed_chars": self_typed_chars,
            "pasted_chars": pasted_chars,
            "paste_events": paste_events,
            "keystroke_count": keystroke_count,
            "wpm": wpm,
            "summary": f"Copy-Paste Detected: {pasted_chars} pasted chars across {paste_events} paste event(s).",
        }
    elif is_untouched_stub:
        return {
            "verdict": "STUB_UNMODIFIED",
            "is_self_written": False,
            "human_flow_pct": 100.0,
            "self_typed_chars": self_typed_chars,
            "pasted_chars": pasted_chars,
            "paste_events": paste_events,
            "keystroke_count": keystroke_count,
            "wpm": wpm,
            "summary": "Starter template unmodified. Write your implementation before submitting.",
        }
    else:
        return {
            "verdict": "VERIFIED_SELF_WRITTEN",
            "is_self_written": True,
            "human_flow_pct": round(max(90.0, min(100.0, 100.0 - pasted_chars * 0.4)), 1),
            "self_typed_chars": self_typed_chars,
            "pasted_chars": pasted_chars,
            "paste_events": paste_events,
            "keystroke_count": keystroke_count,
            "wpm": wpm,
            "summary": f"Verified Self-Written Code ({self_typed_chars} typed chars, {keystroke_count} keystrokes).",
        }


def execute_dsa_code(
    language: str,
    code: str,
    problem_slug: Optional[str] = None,
    telemetry: Optional[Dict[str, Any]] = None,
    mode: str = "run",
) -> Dict[str, Any]:
    lang = (language or "python").lower().strip()
    test_cases: List[Dict[str, Any]] = []
    starter_snippet = ""

    if problem_slug:
        ensure_db_ready()
        db = SessionLocal()
        try:
            prob = db.query(DSAProblem).filter(DSAProblem.problem_slug == problem_slug).first()
            if prob:
                examples = json.loads(prob.examples_json or "[]")
                snippets = json.loads(prob.code_snippets_json or "{}")
                test_cases = parse_examples_to_testcases(examples)
                starter_snippet = snippets.get(lang, "")
        finally:
            db.close()

    authorship = evaluate_authorship(code, starter_snippet, telemetry)

    if mode == "submit" and authorship["verdict"] == "STUB_UNMODIFIED":
        return {
            "status": "stub_unmodified",
            "language": lang,
            "mode": mode,
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": 0,
            "stdout": "",
            "stderr": "Submission rejected: starter template is unchanged. Implement your solution first.",
            "error": {"type": "EmptyImplementation", "message": "Write your solution code before clicking Submit.", "line": 1, "column": 1},
            "test_results": [],
            "ast_analysis": {"valid": True, "max_loop_depth": 0, "estimated_complexity": "N/A", "quality_score": 0, "warnings": []},
            "sls": {"logic_score": 0, "delta": 0, "rank_label": "No Implementation"},
            "authorship": authorship,
        }

    if lang == "python":
        res = _execute_python(code, test_cases, starter_snippet)
    elif lang in ("javascript", "typescript"):
        res = _execute_js_or_ts(lang, code, test_cases, starter_snippet)
    else:
        res = {
            "status": "unsupported_language",
            "language": lang,
            "passed": False,
            "passed_count": 0,
            "total_count": 0,
            "execution_time_ms": 0,
            "stdout": "",
            "stderr": f"Language '{lang}' is not supported. Use 'python', 'javascript', or 'typescript'.",
            "error": {"type": "UnsupportedLanguage", "message": f"Unsupported language: {lang}", "line": 1, "column": 1},
            "test_results": [],
            "ast_analysis": {"valid": False, "max_loop_depth": 0, "estimated_complexity": "N/A", "quality_score": 0, "warnings": []},
            "sls": {"logic_score": 0, "delta": 0, "rank_label": "N/A"},
        }

    res["mode"] = mode
    res["authorship"] = authorship
    if authorship["verdict"] == "COPY_PASTE_DETECTED" and res.get("sls"):
        res["sls"]["logic_score"] = max(10, int(res["sls"]["logic_score"]) - 18)
        res["sls"]["delta"] = -5
        res["sls"]["rank_label"] = "Copy-Paste Flagged (-18 pts)"
    return res
