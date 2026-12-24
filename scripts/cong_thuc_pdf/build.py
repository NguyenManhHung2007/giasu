"""Sinh file PDF "Công thức làm bài – 21 đề Luyện đề Toán 9" từ cùng nguồn với web (data/exams/methods).
Cách dùng:
  python3 scripts/build_methods.py                      # cập nhật tips.json
  python3 scripts/cong_thuc_pdf/build.py /tmp/ctpdf     # sinh /tmp/ctpdf/congthuc.html
  cd /tmp/ctpdf && npm i katex playwright && node <repo>/scripts/cong_thuc_pdf/pdf.js /tmp/ctpdf/congthuc.html out.pdf
"""
import html, json, os, re, sys, importlib.util

sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MD = os.path.join(ROOT, "data", "exams", "methods")
OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/ctpdf"
os.makedirs(OUT, exist_ok=True)

spec = importlib.util.spec_from_file_location("dang_bai", os.path.join(MD, "dang_bai.py"))
db = importlib.util.module_from_spec(spec); spec.loader.exec_module(db)
TIPS = json.load(open(os.path.join(MD, "tips.json"), encoding="utf-8"))


def md(s):
    """Markdown tối giản: **đậm**, *nghiêng*, xuống dòng; giữ nguyên $...$ cho KaTeX."""
    s = re.sub(r"\$[^$]+\$", lambda m: re.sub(r"(\d),(\d)", r"\1{,}\2", m.group(0)), s)  # 141,76 -> 141{,}76
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![\\*$])\*([^*$\n]+?)\*(?!\*)", r"<i>\1</i>", s)
    return s.replace("\\\\\n", "<br>").replace("\n", "<br>")


def ul(xs, tag="ul"):
    return f"<{tag}>" + "".join(f"<li>{md(x)}</li>" for x in xs) + f"</{tag}>"


def name(e):
    n = re.sub(r"\D", "", e)
    return f"Đề {n}" if e.startswith("hcm") else f"Đề ĐP {int(n):02d}"


# Câu nào thuộc kỹ thuật nào (để ghi "Gặp ở")
USES = {k: [] for k in db.KT}
for e, qs in TIPS.items():
    for key, t in qs.items():
        for k in t["d"]: USES[k].append((e, key))


def uses_line(k):
    out = []
    for pre, label in (("hcm", "Bộ đề Sở"), ("dp", "Bộ ĐP")):
        xs = [f'{re.sub(r"[^0-9]", "", e)}·{key}' for e, key in USES[k] if e.startswith(pre)]
        if xs: out.append(f"<b>{label}:</b> " + ", ".join(xs))
    return f'<div class="uses">📝 Gặp ở (đề·câu): {"; ".join(out)}</div>' if out else ""


# ---------- Bìa ----------
rows = "".join(f'<tr><td class="cn">{g["cau"].replace("Câu ", "")}</td><td><b>{html.escape(g["title"])}</b><div class="small">{", ".join(html.escape(db.KT[k]["name"]) for k in g["kt"])}</div></td><td class="nw">{html.escape(g["diem"])}</td></tr>' for g in db.GROUPS)
cover = f"""<section class="cover">
<div class="brand">DẠY TỐT HỌC TỐT · TOÁN 9 · LUYỆN ĐỀ CUỐI HỌC KÌ 1</div>
<h1>Công thức làm bài<br><span>các dạng bài trong 21 đề</span></h1>
<p class="lead">Rút ra từ <b>15 đề ôn tập cuối kì 1 theo ma trận Sở GD&amp;ĐT TP.HCM</b> và <b>6 đề ôn thi Đăng Phong</b> (từ Trung bình đến Vận dụng cao) trong mục Luyện đề của web. Cả 21 đề cùng khuôn 6 câu, nên nắm chắc các dạng dưới đây là làm được hầu hết các câu.</p>
<table class="t"><tr><th>Câu</th><th>Dạng bài và các dạng con</th><th>Điểm</th></tr>{rows}</table>
<div class="box mo"><div class="bt">💡 Cách dùng tài liệu</div>
<p><b>Phần 1</b> (trang tiếp theo): mỗi dạng có <span class="tag ct">Công thức</span>, <span class="tag pp">Cách làm</span>, <span class="tag bay">Bẫy hay gặp</span> và danh sách câu trong đề thuộc dạng đó.
<b>Phần 2</b>: đi lần lượt 21 đề, mỗi câu/ý ghi rõ <i>dạng bài</i>, <i>công thức cần dùng</i>, <i>các bước làm</i> (không ghi đáp số, để học sinh tự làm). Đáp án và lời giải chi tiết xem trên web ở mục Luyện đề.</p></div>
</section>"""

# ---------- Phần 1: dạng bài ----------
p1 = ['<div class="pb"></div><div class="part">PHẦN 1 · CÁC DẠNG BÀI VÀ CÔNG THỨC</div>']
colors = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#db2777", "#7c3aed"]
for gi, g in enumerate(db.GROUPS):
    kts = []
    for k in g["kt"]:
        t = db.KT[k]
        kts.append(f"""<div class="kt"><h3>{html.escape(t["name"])}</h3>
<div class="when"><b>Khi nào dùng:</b> {md(t["nhan"])}</div>
<div class="box ct"><div class="bt">📐 Công thức</div>{ul(t["ct"])}</div>
<div class="box pp"><div class="bt">🪜 Cách làm</div>{ul(t["cach"], "ol")}</div>
{f'<div class="box bay"><div class="bt">⚠️ Bẫy hay gặp</div>{ul(t["bay"])}</div>' if t["bay"] else ""}
{uses_line(k)}</div>""")
    p1.append(f"""{'<div class="pb"></div>' if gi else ''}<section class="grp" style="--cc:{colors[gi]}">
<div class="chead"><div class="cnum">{g["cau"]} · {html.escape(g["diem"])}</div><div class="ctitle">{html.escape(g["title"])}</div></div>
<div class="box kn"><div class="bt">🔎 Nhận dạng</div><p>{md(g["nhan"])}</p></div>
<div class="box pp"><div class="bt">🪜 Các bước chung</div>{ul(g["buoc"], "ol")}</div>
<div class="box mo"><div class="bt">💡 Mẹo</div><p>{md(g["meo"])}</p></div>
{''.join(kts)}</section>""")

# ---------- Phần 2: từng đề ----------
EXJ = os.path.join(ROOT, "data", "exams", "json")
order = [f"hcm{i}" for i in range(1, 16)] + [f"dp{i}" for i in range(1, 7)]


def hint(t):
    tags = "".join(f'<span class="tg">{html.escape(db.KT[k]["name"])}</span>' for k in t["d"])
    ct = f'<div class="h-ct"><b>📐 Công thức:</b>{ul(t["ct"])}</div>' if t["ct"] else ""
    return f'<div class="hint"><div class="h-d">{tags}</div>{ct}<div class="h-b"><b>🪜 Cách làm:</b>{ul(t["b"], "ol")}</div></div>'


p2 = ['<div class="pb"></div><div class="part">PHẦN 2 · CÔNG THỨC LÀM BÀI TỪNG ĐỀ</div>']
for i, eid in enumerate(order):
    e = json.load(open(os.path.join(EXJ, eid + ".json"), encoding="utf-8"))
    T = TIPS.get(eid, {})
    sub = "Bộ 15 đề ôn tập cuối kì 1 (ma trận Sở GD&amp;ĐT TP.HCM)" if eid.startswith("hcm") else f"Bộ 6 đề Đăng Phong · {html.escape(e.get('level', ''))}"
    qs = []
    for s in e["sections"]:
        for q in s["questions"]:
            pts = f'{float(q["points"]):g}'.replace(".", ",")
            block = f'<div class="q"><div class="qs"><b class="qn">Câu {q["num"]}</b> <i class="muted">({pts} điểm)</i> {md(q.get("stem", ""))}</div>'
            if q.get("parts"):
                for p in q["parts"]:
                    lab = p["label"].strip(").").strip()
                    t = T.get(f'{q["num"]}{lab}')
                    block += f'<div class="pt"><div class="qs"><b>{lab})</b> {md(p["text"])}</div>{hint(t) if t else ""}</div>'
            elif T.get(str(q["num"])):
                block += hint(T[str(q["num"])])
            qs.append(block + "</div>")
    p2.append(f"""{'<div class="pb"></div>' if i else ''}<section class="exam"><div class="ehead"><div class="cnum">{sub}</div><div class="ctitle">{name(eid)}</div></div>{''.join(qs)}</section>""")

css = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "style.css"), encoding="utf-8").read()
doc = f"""<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Công thức làm bài – 21 đề Luyện đề Toán 9</title>
<link rel="stylesheet" href="node_modules/katex/dist/katex.min.css"><style>{css}</style>
<script src="node_modules/katex/dist/katex.min.js"></script><script src="node_modules/katex/dist/contrib/auto-render.min.js"></script>
</head><body>{cover}{''.join(p1)}{''.join(p2)}
<script>renderMathInElement(document.body,{{delimiters:[{{left:'$$',right:'$$',display:true}},{{left:'$',right:'$',display:false}}],throwOnError:false}});
document.body.setAttribute('data-ready','1');</script></body></html>"""
open(os.path.join(OUT, "congthuc.html"), "w", encoding="utf-8").write(doc)
print(os.path.join(OUT, "congthuc.html"), len(doc))
