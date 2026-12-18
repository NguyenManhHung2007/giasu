"""Gộp các đề đã gõ lại (JSON do scripts/extract_exam.py sinh) và hình vẽ (JSON lệnh vẽ, xem public/js/figure.js)
thành functions/_data/exams.js.  Cách dùng: python3 scripts/build_exams.py <thư mục đề> <thư mục hình>"""
import json, sys, os, glob, re
src, figdir = sys.argv[1], sys.argv[2]
GROUPS = {
    "dp": ("Bộ 6 đề ôn thi cuối học kì 1 – từ Trung bình đến Vận dụng cao", "Biên soạn và giảng dạy: Đăng Phong"),
    "hcm": ("Bộ 15 đề ôn tập cuối kì 1 (ma trận Sở GD&ĐT TP.HCM)", "Bộ đề của ThS. Trương Trần Thu Thủy"),
    "tk": ("Đề kiểm tra giữa kì 1 – THCS Thạch Khê (Hà Tĩnh)", "UBND xã Thạch Khê – Trường THCS Thạch Khê"),
    "lts": ("Đề kiểm tra giữa học kì – Lê Thánh Tông", "Đề kiểm tra giữa học kì môn Toán 9"),
    "tm": ("Đề các trường năm học 2026–2027", "thcs.toanmath.com"),  # đề lớp 6–8, mỗi file có "meta"
}
def key(f):
    b = os.path.basename(f)[:-5]; m = re.match(r"([a-z]+)(\d*)", b)
    return (list(GROUPS).index(m.group(1)), int(m.group(2) or 0))
# "Công thức làm bài" từng câu/ý (sinh bởi scripts/build_methods.py); khoá "1", "2a"…
mp = os.path.join(os.path.dirname(os.path.normpath(src)), "methods", "tips.json")
METHODS = json.load(open(mp, encoding="utf-8")) if os.path.exists(mp) else {}
exams = []
for f in sorted(glob.glob(os.path.join(src, "*.json")), key=key):
    b = os.path.basename(f)[:-5]; m = re.match(r"([a-z]+)(\d*)", b); g, n = m.group(1), m.group(2)
    e = json.load(open(f, encoding="utf-8"))
    meta = e.get("meta") or {}
    title = meta.get("title") or {"dp": f"Đề 0{n} · {e.get('level', '')}", "hcm": f"Đề số {n}", "tk": f"Mã đề 0{n}", "lts": "Đề giữa kì"}[g]
    secs = []
    for si, s in enumerate(e["sections"]):
        qs = []
        for qi, q in enumerate(s["questions"]):
            fig = None
            fp = os.path.join(figdir, f"{b}.{si}.{qi}.json")
            sp = os.path.join(figdir, f"{b}.{si}.{qi}.svg")  # hình vẽ lại từ nét vector của PDF (scripts/pdf_figs.py)
            if os.path.exists(sp): fig = {"svg": open(sp, encoding="utf-8").read()}
            elif os.path.exists(fp): fig = json.load(open(fp, encoding="utf-8"))
            solp = os.path.join(figdir, f"{b}.{si}.{qi}.sol.svg")  # hình minh hoạ cho lời giải (chỉ hiện khi xem lời giải)
            solfig = {"svg": open(solp, encoding="utf-8").read()} if os.path.exists(solp) else None
            tips = METHODS.get(b, {})
            parts = [{"label": p["label"].strip(").").strip(), "text": p["text"], "points": float(p.get("points") or 0) or None,
                      "answer": p.get("answer", ""), "solution": p.get("solution", "")} for p in q.get("parts") or []]
            for p in parts:
                if tips.get(f'{q["num"]}{p["label"]}'): p["method"] = tips[f'{q["num"]}{p["label"]}']
            if parts and sum(p["points"] or 0 for p in parts) and abs(sum(p["points"] or 0 for p in parts) - q["points"]) > 0.01:
                for p in parts: p["points"] = None  # điểm từng ý không khớp tổng → chia đều
            qs.append({"num": q["num"], "points": float(q["points"]), "type": q["type"], "stem": q.get("stem", ""),
                       "choices": [re.sub(r"^\s*[A-D][\.\)]\s*", "", c) for c in q.get("choices") or []] if q["type"] == "trac_nghiem" else [],
                       "answer": q.get("answer", ""), "solution": q.get("solution", ""), "parts": parts, "figure": fig, "solFigure": solfig,
                       "figureNote": q.get("solutionFigure") or None, **({"method": tips[str(q["num"])]} if not parts and tips.get(str(q["num"])) else {})})
        secs.append({"title": s["title"], "questions": qs})
    total = round(sum(q["points"] for s in secs for q in s["questions"]), 2)
    exams.append({"id": b, "grade": int(meta.get("grade") or 9), "title": title, "group": meta.get("group") or GROUPS[g][0], "source": meta.get("source") or GROUPS[g][1], "url": meta.get("url"), "duration": int(e.get("duration") or 90), "totalPoints": total, "sections": secs})
    print(b, title, total, "điểm,", sum(len(s["questions"]) for s in secs), "câu,", sum(1 for s in secs for q in s["questions"] if q["figure"]), "hình")
with open("functions/_data/exams.js", "w", encoding="utf-8") as fo:
    fo.write("// Các đề thi gõ lại từ PDF (tự sinh bởi scripts/build_exams.py)\nexport default ")
    def fixc(o):  # 141,76 trong công thức -> 141{,}76 để KaTeX không chèn khoảng trắng
        if isinstance(o, str): return re.sub(r"\$[^$]+\$", lambda m: re.sub(r"(\d),(\d)", r"\1{,}\2", m.group(0)), o)
        if isinstance(o, list): return [fixc(x) for x in o]
        if isinstance(o, dict): return {k: (v if k in ("figure", "solFigure") else fixc(v)) for k, v in o.items()}
        return o
    exams = fixc(exams)
    json.dump(exams, fo, ensure_ascii=False, separators=(",", ":")); fo.write(";\n")
