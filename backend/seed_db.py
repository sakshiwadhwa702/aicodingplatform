"""
Saturn.ai DSA Database Seeder (seed_db.py)
Parses neenza/leetcode-problems (merged_problems.json - 2,913 problems),
filters the top 100 core DSA problems, and inserts them into SQLite (saturn_dsa.db)
using SQLAlchemy.
"""

import json
import os
from pathlib import Path
from typing import List, Dict, Any

from sqlalchemy import create_engine, Column, Integer, String, Text
from sqlalchemy.orm import declarative_base, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
MERGED_JSON_PATH = BASE_DIR / "merged_problems.json"
DB_PATH = BASE_DIR / "saturn_dsa.db"
DATABASE_URL = f"sqlite:///{DB_PATH.as_posix()}"

Base = declarative_base()


class DSAProblem(Base):
    __tablename__ = "dsa_problems"

    id = Column(Integer, primary_key=True, autoincrement=True)
    problem_id = Column(String(32), index=True)
    frontend_id = Column(String(32))
    title = Column(String(255), nullable=False)
    problem_slug = Column(String(255), unique=True, index=True, nullable=False)
    difficulty = Column(String(32), index=True, nullable=False)
    topics_json = Column(Text, nullable=False, default="[]")
    description = Column(Text, nullable=False, default="")
    examples_json = Column(Text, nullable=False, default="[]")
    constraints_json = Column(Text, nullable=False, default="[]")
    hints_json = Column(Text, nullable=False, default="[]")
    code_snippets_json = Column(Text, nullable=False, default="{}")
    solution_json = Column(Text, nullable=False, default="{}")


# Canonical Top 100 Core Interview / Blind 75 / NeetCode 150 Slugs (prioritized first)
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

CORE_TOPICS = {
    "Array", "Hash Table", "Two Pointers", "Sliding Window", "Stack",
    "Binary Search", "Linked List", "Tree", "Binary Tree", "Binary Search Tree",
    "Dynamic Programming", "Graph", "Depth-First Search", "Breadth-First Search",
    "Greedy", "Backtracking", "Heap (Priority Queue)", "Trie", "String", "Bit Manipulation"
}


def order_all_problems(questions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Orders classic interview problems first, then includes ALL remaining problems from merged_problems.json."""
    by_slug = {q.get("problem_slug"): q for q in questions if q.get("problem_slug")}
    ordered: List[Dict[str, Any]] = []
    seen_slugs = set()

    # 1. Add prioritized classic problems first
    for slug in PRIORITY_SLUGS:
        q = by_slug.get(slug)
        if q and slug not in seen_slugs:
            ordered.append(q)
            seen_slugs.add(slug)

    # 2. Include ALL remaining problems from the dataset sorted by frontend_id
    def sort_key(item: Dict[str, Any]) -> int:
        try:
            return int(item.get("frontend_id") or item.get("problem_id") or 999999)
        except (TypeError, ValueError):
            return 999999

    for q in sorted(questions, key=sort_key):
        slug = q.get("problem_slug")
        if not slug or slug in seen_slugs:
            continue
        ordered.append(q)
        seen_slugs.add(slug)

    return ordered


def seed_database(force: bool = False) -> int:
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()

    try:
        existing_count = db.query(DSAProblem).count()
        if existing_count >= 2500 and not force:
            print(f"[seed_db] Database already seeded with {existing_count} problems at {DB_PATH}")
            return existing_count

        if not MERGED_JSON_PATH.exists():
            raise FileNotFoundError(
                f"Dataset not found at {MERGED_JSON_PATH}. "
                "Download merged_problems.json from neenza/leetcode-problems into backend/."
            )

        with open(MERGED_JSON_PATH, "r", encoding="utf-8") as f:
            raw = json.load(f)

        questions = raw.get("questions", []) if isinstance(raw, dict) else raw
        all_ordered = order_all_problems(questions)

        if force:
            db.query(DSAProblem).delete()
            db.commit()

        existing_slugs = {row[0] for row in db.query(DSAProblem.problem_slug).all()}

        inserted = 0
        for q in all_ordered:
            slug = q.get("problem_slug")
            if not slug or slug in existing_slugs:
                continue

            raw_snippets = q.get("code_snippets") or {}
            normalized_snippets = {
                "python": raw_snippets.get("python3") or raw_snippets.get("python") or "# Write your Python solution here\n",
                "javascript": raw_snippets.get("javascript") or "// Write your JavaScript solution here\n",
                "typescript": raw_snippets.get("typescript") or "// Write your TypeScript solution here\n",
                "java": raw_snippets.get("java") or "",
            }

            row = DSAProblem(
                problem_id=str(q.get("problem_id") or q.get("frontend_id") or ""),
                frontend_id=str(q.get("frontend_id") or q.get("problem_id") or ""),
                title=q.get("title") or slug,
                problem_slug=slug,
                difficulty=q.get("difficulty") or "Medium",
                topics_json=json.dumps(q.get("topics") or []),
                description=q.get("description") or "",
                examples_json=json.dumps(q.get("examples") or []),
                constraints_json=json.dumps(q.get("constraints") or []),
                hints_json=json.dumps(q.get("hints") or []),
                code_snippets_json=json.dumps(normalized_snippets),
                solution_json=json.dumps(q.get("solution") or {}),
            )
            db.add(row)
            existing_slugs.add(slug)
            inserted += 1

        db.commit()
        total = db.query(DSAProblem).count()
        print(f"[seed_db] Legacy table count: {total}.")
        return total
    finally:
        db.close()


def seed_all_tracks(force: bool = False):
    try:
        from seed_all import seed_all
    except ImportError:
        from backend.seed_all import seed_all
    summary = seed_all(force=force)
    seed_database(force=False)
    return summary


if __name__ == "__main__":
    seed_all_tracks(force=False)
