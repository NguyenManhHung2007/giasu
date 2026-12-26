#!/usr/bin/env python3
"""Gộp kho câu và đề Toán cấp 3 (data/thpt/*.py) thành functions/_data/bank_thpt.js và exams_thpt.js.
Mỗi câu đều có máy tính lại đáp số (sympy); sai một câu là dừng. Chạy: python3 scripts/build_thpt.py   (cần pip install sympy)"""
import sys, re, json, hashlib, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "data/thpt")); sys.dont_write_bytecode = True
import lib
import l10a, l10b, l11a, l11b, l12a, l12b, bienthe  # noqa: F401  (nạp vào là soạn và kiểm tra luôn)
V1 = len(lib.Q)
import bienthe2  # noqa: E402,F401
for q in lib.Q[V1:]: q["v"] = 2  # đợt kho câu, xem functions/_mix.js
import de12, debo, deso
DE = debo.EB + deso.SO + de12.E12
OUT = ROOT / "functions/_data"
HEAD = "// File do scripts/build_thpt.py tạo ra từ data/thpt. Đừng sửa tay.\nexport default "
def dump(name, data): (OUT / name).write_text(HEAD + "[\n" + ",\n".join(json.dumps(d, ensure_ascii=False, separators=(",", ":")) for d in data) + "\n];\n", encoding="utf-8")

# Bảng Markdown phải có dòng trống phía sau, nếu không câu văn kế tiếp bị nuốt vào bảng
TB = lambda s: re.sub(r"(?m)^(\|.*)\n(?=[^|\s])", r"\1\n\n", s)
for q in lib.Q + [q for d in DE for q in d["qs"]]: q["question"], q["solution"] = TB(q["question"]), TB(q["solution"])

bank, ids = [], set()
for q in lib.Q:
    h = hashlib.md5((q["question"] + "|".join(q["choices"])).encode()).hexdigest()[:7]; i = f"t{q['grade']}_{h}"
    if i in ids and q.get("tpl"): continue  # câu máy sinh trùng câu đã soạn
    assert i not in ids, f"trùng câu: {q['question'][:80]}"; ids.add(i)
    bank.append({"id": i, **q, "hasFigure": False, "subj": "toan", "source": ""})
bank.sort(key=lambda q: q["grade"])  # giữ thứ tự chương trong từng khối
dump("bank_thpt.js", bank)

PARTS = [("trac_nghiem", "Phần I. Trắc nghiệm nhiều phương án lựa chọn", "Mỗi câu chỉ chọn một phương án. Mỗi câu đúng được 0,25 điểm."),
         ("dung_sai", "Phần II. Trắc nghiệm đúng sai", "Mỗi ý chọn đúng hoặc sai. Đúng 1 ý được 0,1 điểm, 2 ý được 0,25 điểm, 3 ý được 0,5 điểm, cả 4 ý được 1 điểm."),
         ("tra_loi_ngan", "Phần III. Trả lời ngắn", "Điền đáp số là một số. Mỗi câu đúng được 0,5 điểm.")]
PTS = {"trac_nghiem": .25, "dung_sai": 1, "tra_loi_ngan": .5}
exams = []
for d in DE:
    secs = [{"title": t, "note": note, "questions": [{"num": k + 1, "points": PTS[ty], "type": ty, "stem": q["question"], "choices": q["choices"], "answer": q["answer"], "solution": q["solution"], "topic": q["topic"], "parts": [],
             "figure": q.get("figure"), "solFigure": None, "figureNote": q.get("figureNote")} for k, q in enumerate([q for q in d["qs"] if q["type"] == ty])]} for ty, t, note in PARTS]
    tot = sum(q["points"] for s in secs for q in s["questions"]); assert tot == 10, (d["id"], tot)
    exams.append({"id": d["id"], "grade": 12, "subj": "toan", "title": d["title"], "group": d.get("group", "Đề luyện thi tốt nghiệp THPT, cấu trúc từ năm 2025"), "source": d.get("source", ""), "url": None, "duration": 90, "totalPoints": 10, "sections": secs})
dump("exams_thpt.js", exams)
print(f"{len(bank)} câu, {len(exams)} đề")
