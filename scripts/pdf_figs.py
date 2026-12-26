"""Vẽ lại hình trong đề PDF (vector) thành SVG sạch: lấy nét vẽ + chữ của hình, bỏ hình mờ.
Dùng: python3 pdf_figs.py figjobs.txt pdfdir outdir   (figjobs: ex\tpage\tkey\tqnum\tdesc)"""
import sys, re, fitz, html

def hexc(c):
    return "none" if not c else "#%02x%02x%02x" % tuple(int(round(v * 255)) for v in c[:3])

def qpos(page, qnum):
    ws = page.get_text("words"); ys = []; mine = None
    for i, w in enumerate(ws[:-1]):
        if w[4] == "Câu" and re.match(r"^\d+\.?$", ws[i + 1][4]):
            n = int(ws[i + 1][4].rstrip(".")); ys.append(w[1])
            if n == qnum: mine = w[1]
    return mine, sorted(ys)

def figure(page, qnum, idx=0):
    H = page.rect.height
    y0, ys = qpos(page, qnum)
    if y0 is None: y0 = 55; y1 = min([y for y in ys] + [H - 55])
    else: y1 = min([y for y in ys if y > y0 + 1] + [H - 55])
    dr = [d for d in page.get_drawings() if len(d["items"]) < 120 and d["rect"].y0 > 55 and d["rect"].y1 < H - 50]
    band = [d for d in dr if d["rect"].y0 >= y0 - 2 and d["rect"].y1 <= y1 + 2]
    band.sort(key=lambda d: d["rect"].y0)
    groups = []
    for d in band:
        if groups and d["rect"].y0 <= groups[-1][1].y1 + 12: groups[-1][0].append(d); groups[-1][1] |= d["rect"]
        else: groups.append([[d], fitz.Rect(d["rect"])])
    groups = [g for g in groups if (g[1].height > 25 and g[1].width > 25) or (g[1].width > 120 and len(g[0]) > 2)]
    if not groups: return None
    g = groups[min(idx, len(groups) - 1)]
    R = fitz.Rect(g[1])
    spans = []
    E = fitz.Rect(R.x0 - 40, R.y0 - 16, R.x1 + 40, R.y1 + 18)
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            ls = [s for s in l["spans"] if s["text"].strip() and not (s["size"] > 16 and s["text"].strip() in ("Iris", "Math", "Iris Math"))]
            if not ls or not all(E.contains(fitz.Rect(s["bbox"])) for s in ls): continue
            if any(fitz.Rect(s["bbox"]).y0 <= y0 + 8 for s in ls): continue
            spans += ls
    for s in spans: R |= fitz.Rect(s["bbox"])
    R = fitz.Rect(R.x0 - 6, R.y0 - 6, R.x1 + 6, R.y1 + 6)
    k = min(2.2, max(1.6, 300 / max(R.width, 1)))
    def P(p): return f"{(p.x - R.x0) * k:.1f},{(p.y - R.y0) * k:.1f}"
    out = []
    for d in g[0]:
        path = []
        cur = None
        for it in d["items"]:
            t = it[0]
            if t == "l":
                if cur is None or abs(cur.x - it[1].x) > .01 or abs(cur.y - it[1].y) > .01: path.append("M" + P(it[1]))
                path.append("L" + P(it[2])); cur = it[2]
            elif t == "c":
                if cur is None or abs(cur.x - it[1].x) > .01 or abs(cur.y - it[1].y) > .01: path.append("M" + P(it[1]))
                path.append("C" + " ".join(P(q) for q in it[2:5])); cur = it[4]
            elif t == "re":
                r = it[1]; path.append(f"M{P(r.tl)}L{P(r.tr)}L{P(r.br)}L{P(r.bl)}Z"); cur = None
            elif t == "qu":
                q = it[1]; path.append(f"M{P(q.ul)}L{P(q.ur)}L{P(q.lr)}L{P(q.ll)}Z"); cur = None
        if d.get("closePath"): path.append("Z")
        typ = d.get("type", "s")
        fill = hexc(d.get("fill")) if "f" in typ else "none"
        stroke = hexc(d.get("color")) if "s" in typ else "none"
        w = (d.get("width") or 0.5) * k
        dash = d.get("dashes") or ""
        m = re.match(r"\[\s*([\d.\s]+)\]", dash or "")
        da = f' stroke-dasharray="{" ".join(f"{float(x) * k:.1f}" for x in m.group(1).split())}"' if m and m.group(1).strip() else ""
        fo = f' fill-opacity="{d["fill_opacity"]:.2f}"' if d.get("fill_opacity") not in (None, 1, 1.0) and fill != "none" else ""
        out.append(f'<path d="{"".join(path)}" fill="{fill}"{fo} stroke="{stroke}" stroke-width="{w:.2f}"{da} stroke-linecap="round" stroke-linejoin="round"/>')
    for s in spans:
        x, y = s["origin"]; it = bool(s["flags"] & 2) or "Italic" in s["font"] or s["font"].startswith("CMMI")
        bold = bool(s["flags"] & 16) or "Bold" in s["font"]
        out.append(f'<text x="{(x - R.x0) * k:.1f}" y="{(y - R.y0) * k:.1f}" font-size="{s["size"] * k:.1f}" fill="{hexc(fitz.sRGB_to_pdf(s["color"]))}"'
                   f'{" font-style=\"italic\"" if it else ""}{" font-weight=\"bold\"" if bold else ""}>{html.escape(s["text"])}</text>')
    W, Hh = R.width * k, R.height * k
    return f'<svg class="fig" viewBox="0 0 {W:.0f} {Hh:.0f}" width="{W:.0f}" style="max-width:100%;height:auto" xmlns="http://www.w3.org/2000/svg" font-family="\'Times New Roman\',Times,serif">{"".join(out)}</svg>'

if __name__ == "__main__":
    jobs, pdfdir, outdir = sys.argv[1:4]
    seen = {}
    for line in open(jobs):
        ex, page, key, qnum, *_ = line.rstrip("\n").split("\t")
        doc = fitz.open(f"{pdfdir}/{ex}.pdf"); pg = doc[int(page) - 1]
        n = seen.get((ex, page, qnum), 0); seen[(ex, page, qnum)] = n + 1
        try: svg = figure(pg, int(qnum), n)
        except Exception as e: print("ERR", ex, key, e); continue
        if not svg: print("NOFIG", ex, key); continue
        open(f"{outdir}/{ex}.{key}.svg", "w").write(svg); print("ok", ex, key, len(svg))
