#!/usr/bin/env python3
"""Validate the Nena question data. Run: python3 scripts/validate.py

Checks subjects.json and every subject file: valid JSON, four options per question, in-range answer index,
known topic ids, and unique question ids. Exits non-zero on any problem, so it can run in CI.
"""
import json
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"
DIFF = {"easy", "medium", "hard"}


def fail(msg, errs):
    errs.append(msg)


def main() -> int:
    errs = []
    subjects_path = DATA / "subjects.json"
    if not subjects_path.exists():
        print("missing data/subjects.json")
        return 1
    subjects = json.loads(subjects_path.read_text())["subjects"]
    total = 0
    for s in subjects:
        f = DATA / s["file"]
        if not f.exists():
            fail(f"{s['id']}: missing file {s['file']}", errs)
            continue
        try:
            d = json.loads(f.read_text())
        except json.JSONDecodeError as e:
            fail(f"{s['file']}: invalid JSON ({e})", errs)
            continue
        topic_ids = {t["id"] for t in d.get("topics", [])}
        ids = set()
        qs = d.get("questions", [])
        for q in qs:
            qid = q.get("id", "?")
            if q.get("id") in ids:
                fail(f"{s['file']}: duplicate id {qid}", errs)
            ids.add(q.get("id"))
            if len(q.get("options", [])) != 4:
                fail(f"{s['file']}:{qid}: must have exactly 4 options", errs)
            opts = [str(o).strip().lower() for o in q.get("options", [])]
            if len(set(opts)) != len(opts):
                fail(f"{s['file']}:{qid}: two options are the same", errs)
            if not isinstance(q.get("answer"), int) or not 0 <= q.get("answer", -1) <= 3:
                fail(f"{s['file']}:{qid}: answer must be an index 0-3", errs)
            if q.get("topic") not in topic_ids:
                fail(f"{s['file']}:{qid}: unknown topic '{q.get('topic')}'", errs)
            if q.get("difficulty") not in DIFF:
                fail(f"{s['file']}:{qid}: difficulty must be easy/medium/hard", errs)
            if not str(q.get("q", "")).strip() or not str(q.get("explanation", "")).strip():
                fail(f"{s['file']}:{qid}: empty question or explanation", errs)
        total += len(qs)
        print(f"  {s['id']}: {len(qs)} questions, {len(topic_ids)} topics")

    if errs:
        print(f"\n{len(errs)} problem(s):")
        for e in errs:
            print("  -", e)
        return 1
    print(f"\nOK: {len(subjects)} subjects, {total} questions, no problems.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
