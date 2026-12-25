"""
Saturn.ai Deterministic AST Analyzer (backend/services/ast_analyzer.py)
Extracts function names, classes, exact line ranges, loop nesting depth,
try/except error handling, and syntax errors for SLS scoring and defense grounding.
"""

import ast
import re
from typing import Any, Dict, List


def analyze_python_ast(code: str) -> Dict[str, Any]:
    """Parses Python source with `ast.parse` and extracts structural & complexity metrics."""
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
            "class_count": 0,
            "try_except_count": 0,
            "has_error_handling": False,
            "bare_except_count": 0,
            "functions": [],
            "classes": [],
            "estimated_complexity": "Syntax Error",
            "uses_hash_lookup": False,
            "quality_score": 0,
            "warnings": [f"Line {e.lineno or 1}: {e.msg}"],
        }

    max_depth = 0
    branch_count = 0
    function_count = 0
    class_count = 0
    try_except_count = 0
    bare_except_count = 0
    uses_hash_lookup = False
    has_recursion = False
    func_names = set()
    functions: List[Dict[str, Any]] = []
    classes: List[Dict[str, Any]] = []

    def walk_loops(node: ast.AST, depth: int):
        nonlocal max_depth
        is_loop = isinstance(
            node,
            (ast.For, ast.AsyncFor, ast.While, ast.ListComp, ast.SetComp, ast.DictComp),
        )
        new_depth = depth + 1 if is_loop else depth
        if new_depth > max_depth:
            max_depth = new_depth
        for child in ast.iter_child_nodes(node):
            walk_loops(child, new_depth)

    walk_loops(tree, 0)

    for node in ast.walk(tree):
        if isinstance(node, (ast.If, ast.IfExp, ast.With)):
            branch_count += 1
        elif isinstance(node, ast.Try):
            branch_count += 1
            try_except_count += 1
        elif isinstance(node, ast.ExceptHandler) and node.type is None:
            bare_except_count += 1
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            function_count += 1
            func_names.add(node.name)
            functions.append({
                "name": node.name,
                "line_start": getattr(node, "lineno", 1),
                "line_end": getattr(node, "end_lineno", getattr(node, "lineno", 1)),
                "args": [a.arg for a in node.args.args],
                "is_async": isinstance(node, ast.AsyncFunctionDef),
            })
        elif isinstance(node, ast.ClassDef):
            class_count += 1
            classes.append({
                "name": node.name,
                "line_start": getattr(node, "lineno", 1),
                "line_end": getattr(node, "end_lineno", getattr(node, "lineno", 1)),
            })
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
    if bare_except_count > 0:
        warnings.append("Avoid bare `except:` clauses; catch explicit exception types.")

    quality_score = max(
        40,
        min(
            99,
            96
            - max(0, max_depth - 1) * 14
            - max(0, branch_count - 5) * 2
            - bare_except_count * 5
            + (4 if uses_hash_lookup else 0),
        ),
    )

    return {
        "valid": True,
        "syntax_error": None,
        "max_loop_depth": max_depth,
        "branch_count": branch_count,
        "function_count": function_count,
        "class_count": class_count,
        "try_except_count": try_except_count,
        "has_error_handling": try_except_count > 0,
        "bare_except_count": bare_except_count,
        "functions": functions[:15],
        "classes": classes[:10],
        "estimated_complexity": est_complexity,
        "uses_hash_lookup": uses_hash_lookup,
        "quality_score": quality_score,
        "warnings": warnings,
    }


def analyze_js_ts_ast_heuristic(code: str) -> Dict[str, Any]:
    """Static heuristic analyzer for JavaScript & TypeScript submissions."""
    max_depth = 0
    loop_depth_stack: List[int] = []
    brace_depth = 0
    branch_count = 0
    try_except_count = 0

    functions: List[Dict[str, Any]] = []
    for idx, line in enumerate(code.splitlines(), start=1):
        stripped = line.strip()
        if stripped.startswith("//") or stripped.startswith("*"):
            continue
        if re.search(r"\b(for|while)\s*\(", stripped) or ".forEach(" in stripped or ".map(" in stripped:
            loop_depth_stack.append(brace_depth)
            max_depth = max(max_depth, len(loop_depth_stack))
        if re.search(r"\btry\b", stripped):
            try_except_count += 1
        if re.search(r"\b(if|else\s+if|switch|try)\b", stripped):
            branch_count += 1
        fn_m = re.search(r"(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s*)?\()", stripped)
        if fn_m:
            functions.append({
                "name": fn_m.group(1) or fn_m.group(2),
                "line_start": idx,
                "line_end": idx + 8,
            })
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
        "function_count": max(len(functions), len(re.findall(r"\b(function\s+\w+|=>)\b", code))),
        "class_count": len(re.findall(r"\bclass\s+\w+", code)),
        "try_except_count": try_except_count,
        "has_error_handling": try_except_count > 0,
        "bare_except_count": 0,
        "functions": functions[:15],
        "classes": [],
        "estimated_complexity": est_complexity,
        "uses_hash_lookup": uses_hash,
        "quality_score": quality_score,
        "warnings": warnings,
    }
