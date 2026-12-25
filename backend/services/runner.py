"""
Saturn.ai Multi-Language Code Execution Sandbox (backend/services/runner.py)
Executes Python (DSA + pytest-style ML/RAG debug assertions), JavaScript (Node VM),
and TypeScript (tsc + Node VM), measures runtime_ms, analyzes AST complexity,
computes Saturn Logic Score (SLS: 0.35*correctness + 0.25*ast + 0.20*authenticity + 0.20*efficiency, 0-1000),
returns optional Socratic hint on failure, and persists Submissions.
"""

import ast
import json
import os
import re
import subprocess
import sys
import tempfile
import textwrap
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

try:
    from db import BASE_DIR, Problem, SessionLocal, Submission, init_db
    from seed_all import seed_all
    from services.ast_analyzer import analyze_js_ts_ast_heuristic, analyze_python_ast
    from services.gemini_service import generate_socratic_hint
except ImportError:
    from backend.db import BASE_DIR, Problem, SessionLocal, Submission, init_db
    from backend.seed_all import seed_all
    from backend.services.ast_analyzer import analyze_js_ts_ast_heuristic, analyze_python_ast
    from backend.services.gemini_service import generate_socratic_hint

PROJECT_ROOT = BASE_DIR.parent


def ensure_db_ready():
    init_db()
    db = SessionLocal()
    try:
        missing_core = db.query(Problem).count() == 0
        missing_rag = db.query(Problem).filter(Problem.track == "rag_debug").count() == 0
        missing_agents = db.query(Problem).filter(Problem.track == "ai_agents").count() == 0
        missing_sys = db.query(Problem).filter(Problem.track == "system_design").count() == 0
        if missing_core or missing_rag or missing_agents or missing_sys:
            db.close()
            seed_all(force=False)
    finally:
        db.close()


def compute_sls_score(
    passed_count: int,
    total_count: int,
    has_error: bool,
    ast_analysis: Dict[str, Any],
    exec_ms: float,
    authenticity_score: float = 100.0,
) -> Dict[str, Any]:
    """
    Computes Saturn Logic Score:
      weighted_pct = 0.35 * correctness + 0.25 * ast_score + 0.20 * authenticity_score + 0.20 * efficiency
      sls_score_1000 = round(weighted_pct * 10)  (scaled 0-1000)
    """
    ast_score = float(ast_analysis.get("quality_score") or 0.0)
    depth = ast_analysis.get("max_loop_depth", 1)
    efficiency_pct = 100.0 if (depth <= 1 and exec_ms < 250) else (80.0 if depth <= 1 else (55.0 if depth == 2 else 30.0))

    if has_error:
        correctness_pct = 0.0
        weighted = 0.25 * ast_score + 0.20 * authenticity_score + 0.20 * 20.0
        sls_1000 = max(0, min(1000, int(round(weighted * 10))))
        return {
            "logic_score": min(25, int(round(weighted))),
            "sls_score_1000": sls_1000,
            "delta": -5,
            "rank_label": "Diagnostic Repair Needed",
        }

    if total_count > 0:
        correctness_pct = (passed_count / total_count) * 100.0
    else:
        correctness_pct = 85.0

    weighted_pct = (
        0.35 * correctness_pct
        + 0.25 * ast_score
        + 0.20 * max(0.0, min(100.0, authenticity_score))
        + 0.20 * efficiency_pct
    )
    logic_score = max(0, min(100, int(round(weighted_pct))))
    sls_1000 = max(0, min(1000, int(round(weighted_pct * 10))))
    pass_ratio = passed_count / total_count if total_count > 0 else 1.0
    delta = 15 if pass_ratio == 1.0 else (4 if pass_ratio >= 0.5 else 0)
    rank = (
        "Top 5% Verified"
        if logic_score >= 90
        else ("Top 15% Architect" if logic_score >= 75 else "Needs Optimization")
    )
    return {
        "logic_score": logic_score,
        "sls_score_1000": sls_1000,
        "delta": delta,
        "rank_label": rank,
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
    if is_untouched_stub:
        return {
            "verdict": "STUB_UNMODIFIED",
            "is_self_written": False,
            "human_flow_pct": 100.0,
            "self_typed_chars": self_typed_chars,
            "pasted_chars": pasted_chars,
            "paste_events": paste_events,
            "keystroke_count": keystroke_count,
            "wpm": wpm,
            "summary": "Starter template unmodified. Fix or write your implementation before submitting.",
        }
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


def _extract_python_entrypoint(code: str, snippet: str = "") -> Optional[Tuple[str, str]]:
    try:
        tree = ast.parse(code)
    except Exception:
        return None

    expected_method: Optional[str] = None
    expected_fn: Optional[str] = None
    if snippet:
        try:
            s_tree = ast.parse(snippet + "\n    pass" if snippet.rstrip().endswith(":") else snippet)
            for node in s_tree.body:
                if isinstance(node, ast.ClassDef) and node.name == "Solution":
                    for item in node.body:
                        if isinstance(item, ast.FunctionDef) and not item.name.startswith("_"):
                            expected_method = item.name
                            break
                elif isinstance(node, ast.FunctionDef) and not node.name.startswith("_") and not expected_fn:
                    expected_fn = node.name
        except Exception:
            pass

    for node in tree.body:
        if isinstance(node, ast.ClassDef) and node.name == "Solution":
            methods = [item.name for item in node.body if isinstance(item, ast.FunctionDef) and not item.name.startswith("_")]
            if expected_method and expected_method in methods:
                return ("class_method", expected_method)
            if methods:
                return ("class_method", methods[0])

    top_funcs = [node.name for node in tree.body if isinstance(node, ast.FunctionDef) and not node.name.startswith("_")]
    if expected_fn and expected_fn in top_funcs:
        return ("function", expected_fn)
    if top_funcs:
        return ("function", top_funcs[0])
    return None


def _execute_python(
    code: str,
    test_cases: List[Dict[str, Any]],
    starter_snippet: str = "",
    hidden_assertions: Optional[str] = None,
    authenticity_score: float = 100.0,
) -> Dict[str, Any]:
    ast_info = analyze_python_ast(code)
    if not ast_info["valid"]:
        err = ast_info["syntax_error"]
        total = len(test_cases) if not hidden_assertions else 1
        sls = compute_sls_score(0, total, True, ast_info, 0.0, authenticity_score)
        return {
            "status": "syntax_error",
            "language": "python",
            "passed": False,
            "passed_count": 0,
            "total_count": total,
            "execution_time_ms": 0,
            "stdout": "",
            "stderr": f'File "Solution.py", line {err["line"]}\n  {err["text"]}\nSyntaxError: {err["message"]}',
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
    uses_listnode = "ListNode" in starter_snippet or "ListNode" in code
    uses_treenode = "TreeNode" in starter_snippet or "TreeNode" in code

    prelude = textwrap.dedent("""
        import json, sys, time, math, heapq, bisect, collections, itertools, functools, re, traceback, io, contextlib, copy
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

    runner_script = textwrap.dedent("""
        USER_CODE = __USER_CODE_JSON__
        TEST_CASES = __TEST_CASES_JSON__
        ENTRYPOINT = __ENTRYPOINT_JSON__
        USES_LISTNODE = __USES_LISTNODE__
        USES_TREENODE = __USES_TREENODE__
        HIDDEN_ASSERTIONS = __HIDDEN_ASSERTIONS_JSON__

        def _clean_tb(exc):
            tb_frames = traceback.extract_tb(exc.__traceback__)
            user_line = None
            lines = []
            for frame in tb_frames:
                if frame.filename == "Solution.py":
                    user_line = frame.lineno
                    lines.append(f'  File "Solution.py", line {frame.lineno}, in {frame.name}')
                elif frame.filename == "MLPytestChecks.py":
                    lines.append(f'  File "MLPytestChecks.py", line {frame.lineno}, in {frame.name}')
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

        # Mode A: Hidden Pytest-style Assertions (for ML / RAG Debug tasks)
        if HIDDEN_ASSERTIONS:
            t0 = time.perf_counter()
            case_buf = io.StringIO()
            try:
                compiled_assert = compile(HIDDEN_ASSERTIONS, "MLPytestChecks.py", "exec")
                with contextlib.redirect_stdout(case_buf):
                    exec(compiled_assert, ns)
                dt = round((time.perf_counter() - t0) * 1000, 2)
                results.append({
                    "case_num": 1,
                    "input": "Hidden ML/RAG Pytest Assertions",
                    "expected": "All Leakage, Shape, Eval & Retrieval Assertions Pass",
                    "actual": "All Assertions Passed",
                    "passed": True,
                    "stdout": case_buf.getvalue(),
                    "time_ms": dt,
                })
            except Exception as exc:
                u_line, tb_str = _clean_tb(exc)
                runtime_err = {
                    "type": type(exc).__name__,
                    "message": str(exc) or "Hidden Assertion Failed",
                    "line": u_line,
                    "column": 1,
                    "traceback": tb_str,
                }
                results.append({
                    "case_num": 1,
                    "input": "Hidden ML/RAG Pytest Assertions",
                    "expected": "All Assertions Pass",
                    "actual": f"{type(exc).__name__}: {exc}",
                    "passed": False,
                    "stdout": case_buf.getvalue(),
                    "time_ms": round((time.perf_counter() - t0) * 1000, 2),
                    "error_line": u_line,
                })

        # Mode B: Standard Function/Class Test Cases
        elif ENTRYPOINT and TEST_CASES:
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
        .replace("__USER_CODE_JSON__", repr(code))
        .replace("__TEST_CASES_JSON__", repr(test_cases))
        .replace("__ENTRYPOINT_JSON__", repr(entrypoint))
        .replace("__USES_LISTNODE__", "True" if uses_listnode else "False")
        .replace("__USES_TREENODE__", "True" if uses_treenode else "False")
        .replace("__HIDDEN_ASSERTIONS_JSON__", repr(hidden_assertions))
    )

    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as tmp:
        tmp.write(full_script)
        tmp_path = tmp.name

    exec_timeout = 18 if (hidden_assertions or "sklearn" in code or "pandas" in code) else 5
    try:
        proc = subprocess.run(
            [sys.executable, tmp_path],
            capture_output=True,
            text=True,
            timeout=exec_timeout,
            encoding="utf-8",
            errors="replace",
        )
    except subprocess.TimeoutExpired:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        sls = compute_sls_score(0, len(test_cases), True, ast_info, float(exec_timeout * 1000), authenticity_score)
        return {
            "status": "time_limit_exceeded",
            "language": "python",
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": exec_timeout * 1000,
            "stdout": "",
            "stderr": f"TimeoutExpired: Execution exceeded {exec_timeout}s limit.",
            "error": {"type": "TimeLimitExceeded", "message": f"Execution timed out after {exec_timeout}s", "line": 1, "column": 1},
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
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 0.0, authenticity_score)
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
    total_count = 1 if hidden_assertions else (len(test_cases) if (entrypoint and test_cases) else len(results))
    has_err = payload.get("status") == "runtime_error" or payload.get("error") is not None
    all_passed = (not has_err) and (total_count > 0 and passed_count == total_count)
    if has_err:
        final_status = payload["status"]
    elif total_count == 0:
        final_status = "executed"
    else:
        final_status = "accepted" if all_passed else "wrong_answer"

    exec_ms = payload.get("execution_time_ms", 0)
    sls = compute_sls_score(passed_count, total_count, has_err, ast_info, exec_ms, authenticity_score)

    combined_stdout = payload.get("stdout", "")
    for r in results:
        if r.get("stdout"):
            combined_stdout += f"\n[Case {r['case_num']} stdout]\n{r['stdout']}"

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
    authenticity_score: float = 100.0,
) -> Dict[str, Any]:
    ast_info = analyze_js_ts_ast_heuristic(code)
    fn_name = _extract_js_ts_fn_name(code, starter_snippet)
    ts_dir = (PROJECT_ROOT / "node_modules" / "typescript").as_posix()

    runner_js = textwrap.dedent("""
        const vm = require('vm');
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
                    interface String { readonly length: number; charAt(pos: number): string; charCodeAt(index: number): number; concat(...strings: string[]): string; indexOf(searchString: string, position?: number): number; lastIndexOf(searchString: string, position?: number): number; slice(start?: number, end?: number): string; split(splitter: string | RegExp, limit?: number): string[]; substring(start: number, end?: number): string; toLowerCase(): string; toUpperCase(): string; trim(): string; includes(searchString: string, position?: number): boolean; startsWith(searchString: string, position?: number): boolean; endsWith(searchString: string, endPosition?: number): boolean; replace(searchValue: string | RegExp, replaceValue: string): string; match(regexp: string | RegExp): RegExpExecArray | null; repeat(count: number): string; [index: number]: string; }
                    interface Array<T> { length: number; push(...items: T[]): number; pop(): T | undefined; shift(): T | undefined; unshift(...items: T[]): number; concat(...items: (T | ReadonlyArray<T>)[]): T[]; join(separator?: string): string; reverse(): T[]; slice(start?: number, end?: number): T[]; sort(compareFn?: (a: T, b: T) => number): this; splice(start: number, deleteCount?: number, ...items: T[]): T[]; indexOf(searchElement: T, fromIndex?: number): number; includes(searchElement: T, fromIndex?: number): boolean; map<U>(callbackfn: (value: T, index: number, array: T[]) => U): U[]; filter(predicate: (value: T, index: number, array: T[]) => unknown): T[]; reduce<U>(callbackfn: (previousValue: U, currentValue: T, currentIndex: number, array: T[]) => U, initialValue: U): U; reduce(callbackfn: (previousValue: T, currentValue: T, currentIndex: number, array: T[]) => T): T; forEach(callbackfn: (value: T, index: number, array: T[]) => void): void; some(predicate: (value: T, index: number, array: T[]) => unknown): boolean; every(predicate: (value: T, index: number, array: T[]) => unknown): boolean; find(predicate: (value: T, index: number, obj: T[]) => unknown): T | undefined; fill(value: T, start?: number, end?: number): this; flat<D extends number = 1>(depth?: D): any[]; [n: number]: T; }
                    interface ReadonlyArray<T> { readonly length: number; readonly [n: number]: T; }
                    interface ArrayConstructor { new <T>(...items: T[]): T[]; new (arrayLength?: number): any[]; isArray(arg: any): arg is any[]; from<T>(iterable: any, mapfn?: (v: any, k: number) => T): T[]; }
                    declare var Array: ArrayConstructor;
                    interface Map<K, V> { clear(): void; delete(key: K): boolean; forEach(callbackfn: (value: V, key: K, map: Map<K, V]) => void): void; get(key: K): V | undefined; has(key: K): boolean; set(key: K, value: V): this; readonly size: number; keys(): any; values(): any; entries(): any; }
                    interface MapConstructor { new <K = any, V = any>(entries?: readonly (readonly [K, V])[] | null): Map<K, V>; }
                    declare var Map: MapConstructor;
                    interface Set<T> { add(value: T): this; clear(): void; delete(key: K): boolean; forEach(callbackfn: (value: T, value2: T, set: Set<T>) => void): void; has(value: T): boolean; readonly size: number; }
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
                    console.log(JSON.stringify({
                        status: 'syntax_error',
                        stdout: '',
                        stderr: `Solution.ts(${pos.line + 1},${pos.character + 1}): error TS${d.code}: ${msg}`,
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
            timeout=5,
            encoding="utf-8",
            errors="replace",
        )
    except subprocess.TimeoutExpired:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 5000.0, authenticity_score)
        return {
            "status": "time_limit_exceeded",
            "language": language,
            "passed": False,
            "passed_count": 0,
            "total_count": len(test_cases),
            "execution_time_ms": 5000,
            "stdout": "",
            "stderr": "TimeoutExpired: Execution exceeded 5000ms limit.",
            "error": {"type": "TimeLimitExceeded", "message": "Execution timed out after 5000ms", "line": 1, "column": 1},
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
        sls = compute_sls_score(0, len(test_cases), True, ast_info, 0.0, authenticity_score)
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
    sls = compute_sls_score(passed_count, total_count, has_err, ast_info, exec_ms, authenticity_score)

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


def execute_code_submission(
    language: str,
    code: str,
    problem_slug: Optional[str] = None,
    telemetry: Optional[Dict[str, Any]] = None,
    mode: str = "run",
    user_id: str = "geetawadhwa",
    include_hint: bool = True,
) -> Dict[str, Any]:
    lang = (language or "python").lower().strip()
    test_cases: List[Dict[str, Any]] = []
    starter_snippet = ""
    hidden_assertions: Optional[str] = None
    db_problem_id: Optional[int] = None
    problem_title = problem_slug or "Coding Problem"
    problem_hints: List[str] = []

    if problem_slug:
        ensure_db_ready()
        db = SessionLocal()
        try:
            prob = db.query(Problem).filter(Problem.slug == problem_slug).first()
            if prob:
                db_problem_id = prob.id
                problem_title = prob.title
                problem_hints = prob.hints or []
                test_cases = prob.test_cases or []
                starter_snippet = (prob.starter_code or {}).get(lang, "")
                hidden_assertions = prob.hidden_tests or prob.hidden_assertions
        finally:
            db.close()

    authorship = evaluate_authorship(code, starter_snippet, telemetry)
    authenticity_score = float(authorship.get("human_flow_pct") or 100.0)

    if mode == "submit" and authorship["verdict"] == "STUB_UNMODIFIED":
        return {
            "status": "stub_unmodified",
            "language": lang,
            "mode": mode,
            "passed": False,
            "passed_count": 0,
            "total_count": 1 if hidden_assertions else len(test_cases),
            "execution_time_ms": 0,
            "stdout": "",
            "stderr": "Submission rejected: starter template is unchanged. Implement or fix the code before submitting.",
            "error": {"type": "EmptyImplementation", "message": "Modify the starter code before clicking Submit.", "line": 1, "column": 1},
            "test_results": [],
            "ast_analysis": {"valid": True, "max_loop_depth": 0, "estimated_complexity": "N/A", "quality_score": 0, "warnings": []},
            "sls": {"logic_score": 0, "sls_score_1000": 0, "delta": 0, "rank_label": "No Implementation"},
            "authorship": authorship,
        }

    if lang == "python":
        res = _execute_python(code, test_cases, starter_snippet, hidden_assertions, authenticity_score)
    elif lang in ("javascript", "typescript"):
        res = _execute_js_or_ts(lang, code, test_cases, starter_snippet, authenticity_score)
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
            "sls": {"logic_score": 0, "sls_score_1000": 0, "delta": 0, "rank_label": "N/A"},
        }

    res["mode"] = mode
    res["authorship"] = authorship
    if authorship["verdict"] == "COPY_PASTE_DETECTED" and res.get("sls"):
        res["sls"]["logic_score"] = max(10, int(res["sls"]["logic_score"]) - 18)
        res["sls"]["sls_score_1000"] = max(100, int(res["sls"].get("sls_score_1000", 500)) - 180)
        res["sls"]["delta"] = -5
        res["sls"]["rank_label"] = "Copy-Paste Flagged (-18 pts)"

    # Optional Socratic hint automatically returned on failure
    if include_hint and not res.get("passed"):
        try:
            hint_payload = generate_socratic_hint(
                problem_title=problem_title,
                problem_hints=problem_hints,
                language=lang,
                code=code,
                ast_summary=res.get("ast_analysis") or {},
                exec_error=res.get("error"),
                authorship=authorship,
            )
            res["socratic_hint"] = hint_payload.get("hint")
        except Exception:
            res["socratic_hint"] = None

    # Persist submission in DB when submitting
    if mode == "submit":
        try:
            db = SessionLocal()
            sub = Submission(
                user_id=user_id,
                problem_id=db_problem_id,
                slug=problem_slug,
                language=lang,
                code=code[:20000],
                passed=bool(res.get("passed")),
                runtime_ms=float(res.get("execution_time_ms") or 0.0),
                ast_score=int(res.get("ast_analysis", {}).get("quality_score") or 0),
                sls_score=int(res.get("sls", {}).get("logic_score") or 0),
                error_output=(res.get("stderr") or "")[:4000] or None,
                authorship_verdict=authorship["verdict"],
            )
            db.add(sub)
            db.commit()
            res["submission_id"] = sub.id
            db.close()
        except Exception:
            pass

    return res
