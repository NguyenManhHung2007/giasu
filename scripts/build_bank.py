"""Gộp các file JSON bài tập (trích từ PDF bằng Gemini, xem scripts/extract_pdf.py) thành functions/_data/bank.js.
Cách dùng: python3 scripts/build_bank.py <thư mục chứa *.json>"""
import json, sys, glob, os, re, hashlib
src = sys.argv[1] if len(sys.argv) > 1 else "bank_raw"
items, seen = [], set()
LATEX = re.compile(r"\\[a-zA-Z]+|\^|_\{")
VN = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]", re.I)
def wrap(s):
    """Bọc LaTeX thiếu dấu $ (thường gặp ở phương án trắc nghiệm, đáp án ngắn)."""
    s = (s or "").strip()
    if s and "$" not in s and LATEX.search(s) and not VN.search(s):
        return "$" + s + "$"
    return s
NAMES = {
    "15-de-on-tap-cuoi-ki-1-toan-9-nam-2026-2027-theo-ma-tran-so-gddt-tp-hcm": "15 đề ôn tập cuối kì 1 theo ma trận Sở GD&ĐT TP.HCM",
    "de-cuong-cuoi-hoc-ki-1-toan-9-nam-2026-2027-truong-tran-van-thuong-tp-hcm": "Đề cương cuối kì 1 – Trường Trần Văn Thường",
    "de-cuong-cuoi-ki-1-toan-9-nam-2026-2027-truong-thcs-minh-duc-tp-hcm": "Đề cương cuối kì 1 – THCS Minh Đức",
    "de-cuong-cuoi-ki-1-toan-9-nam-2026-2027-truong-thcs-nguyen-gia-thieu-tp-hcm": "Đề cương cuối kì 1 – THCS Nguyễn Gia Thiều",
    "de-cuong-cuoi-ki-1-toan-9-nam-2026-2027-truong-thcs-nguyen-van-linh-tp-hcm": "Đề cương cuối kì 1 – THCS Nguyễn Văn Linh",
    "de-cuong-hoc-ki-1-toan-9-nam-2026-2027-truong-thcs-kim-dong-tp-hcm": "Đề cương học kì 1 – THCS Kim Đồng",
    "de-cuong-hoc-ki-1-toan-9-nam-2026-2027-truong-thcs-tran-van-on-tp-hcm": "Đề cương học kì 1 – THCS Trần Văn Ơn",
    "de-giua-hoc-ki-1-toan-9-nam-2026-2027-truong-thcs-thach-khe-ha-tinh": "Đề giữa kì 1 – THCS Thạch Khê (Hà Tĩnh)",
    "on-tap-cuoi-ki-1-toan-9-nam-2026-2027-truong-thcs-hoang-hoa-tham-tp-hcm": "Ôn tập cuối kì 1 – THCS Hoàng Hoa Thám",
    "ĐỀ KIỂM TRA GIỮA HỌC KÌ MÔN TOÁN LỚP 9 - LÊ THÁNH TÔNG": "Đề kiểm tra giữa kì – Lê Thánh Tông",
    "Đề cương ôn tập môn Toán lớp 9 HK2 - Năm học 2025-2026": "Đề cương ôn tập HK2 (2025-2026)",
}
for f in sorted(glob.glob(os.path.join(src, "*.json"))):
    for q in json.load(open(f, encoding="utf-8")):
        text = (q.get("question") or "").strip()
        if len(text) < 15: continue
        key = re.sub(r"\W+", "", text.lower())[:160]
        if key in seen: continue
        seen.add(key)
        choices = [wrap(re.sub(r"^\s*[A-D][\.\)]\s*", "", c)) for c in q.get("choices") or []]
        t = "trac_nghiem" if q.get("type") == "trac_nghiem" and len(choices) >= 2 else "tu_luan"
        ans = wrap(q.get("answer"))
        if t == "trac_nghiem":
            m = re.match(r"\s*\(?([A-Da-d])\b", ans)
            if not m: t, choices = "tu_luan", []
            else: ans = m.group(1).upper()
        src_name = q.get("source", "")
        src_name = re.sub(r"\.pdf$", "", src_name).replace("[studocu.com] - ", "")
        items.append({
            "id": "b" + hashlib.md5(key.encode()).hexdigest()[:8],
            "question": text, "type": t, "choices": choices if t == "trac_nghiem" else [],
            "answer": ans, "solution": (q.get("solution") or "").strip(),
            "topic": q.get("topic") or "Khác", "difficulty": max(1, min(3, int(q.get("difficulty") or 1))),
            "hasFigure": bool(q.get("hasFigure")), "source": NAMES.get(src_name, src_name),
        })
out = "functions/_data/bank.js"
with open(out, "w", encoding="utf-8") as fo:
    fo.write("// Kho bài tập Toán 9 trích từ các đề cương/đề thi/SGK (tự sinh bởi scripts/build_bank.py)\nexport default ")
    json.dump(items, fo, ensure_ascii=False, separators=(",", ":"))
    fo.write(";\n")
from collections import Counter
print(len(items), "câu ->", out)
print(Counter(q["topic"] for q in items))
