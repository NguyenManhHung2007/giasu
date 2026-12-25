#!/usr/bin/env python3
"""Dựng phần kiến thức từng bài môn Toán lớp 6–12: data/toan/<lớp>*.txt -> public/kt/toan/<lớp>.json

Chạy: python3 scripts/build_toan.py [lớp ...]   (cách viết file nguồn: xem data/toan/README.md)
"""
import glob, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bai_hoc import ROOT, Reader, check_lesson, die, knowledge, new_lesson, run_checks
from toan_figs import FIGS

SRC = os.path.join(ROOT, "data", "toan")
OUT = os.path.join(ROOT, "public", "kt", "toan")
SO_BAI = {6: 43, 7: 37, 8: 39, 9: 32, 10: 27, 11: 33, 12: 19}  # đúng mục lục SGK Kết nối tri thức


def lessons(g, checks):
    chapters = []
    for path in sorted(glob.glob(os.path.join(SRC, f"{g}[a-z].txt"))):
        r = Reader(path)
        ch = le = None
        while (s := r.next()) is not None:
            if s.startswith("@@ "):  # @@ Tên chương trong SGK | chủ đề luyện tập (nếu khác tên chương)
                t, _, topic = s[3:].partition("|")
                ch = {"t": t.strip(), "no": len(chapters) + 1, "ls": []}
                if topic.strip():
                    ch["tp"] = topic.strip()
                chapters.append(ch)
            elif s.startswith("@ "):  # @ số | tên bài | chủ đề luyện tập riêng của bài
                n, t, *tp = s[2:].split("|")
                le = new_lesson(n, t)
                if tp:
                    le["tp"] = tp[0].strip()
                ch["ls"].append(le)
            elif not knowledge(r, s, le, checks):
                die(r.where(), f"dòng không hiểu: {s[:80]}")
    nums = [l["n"] for c in chapters for l in c["ls"]]
    if nums != list(range(1, SO_BAI[g] + 1)):
        die(f"Toán {g}", f"cần đủ bài 1 đến {SO_BAI[g]}, đang có: {nums}")
    for c in chapters:
        for l in c["ls"]:
            w = f"Toán {g} bài {l['n']}"
            if not l["k"] or not l.get("d"):
                die(w, "thiếu kiến thức hoặc dạng bài")
            check_lesson(w, l)
            for f in l.get("g", []):
                if f[0] not in FIGS:
                    die(w, f"không có hình '{f[0]}' trong scripts/toan_figs.py")
                f[0] = FIGS[f[0]]()
    return chapters


def main():
    os.makedirs(OUT, exist_ok=True)
    checks = []
    for g in [int(x) for x in sys.argv[1:]] or SO_BAI:
        ch = lessons(g, checks)
        with open(os.path.join(OUT, f"{g}.json"), "w", encoding="utf-8") as f:
            json.dump(ch, f, ensure_ascii=False, separators=(",", ":"))
        ls = [l for c in ch for l in c["ls"]]
        print(f"Toán {g}: {len(ch)} chương, {len(ls)} bài, {sum(len(l['d']) for l in ls)} dạng, {sum(len(d['v']) for l in ls for d in l['d'])} ví dụ giải mẫu, {sum(len(l.get('g', [])) for l in ls)} hình")
    run_checks(checks)


if __name__ == "__main__":
    main()
