"""Khung soạn câu Toán cấp 3. Mỗi câu kèm check=... để máy tính lại đáp số (sympy); sai thì build dừng.
  tn(chủ đề, mức, đề, đúng, [sai, sai, sai], lời giải)   trắc nghiệm, thứ tự phương án do máy xáo (keep=True: giữ nguyên, đúng ở vị trí đầu)
  ds(chủ đề, mức, đề, [(ý, True/False) x4], lời giải)     đúng/sai
  tln(chủ đề, mức, đề, "đáp số", lời giải)                trả lời ngắn
Mức 1–4: nhận biết, thông hiểu, vận dụng, vận dụng cao (tiêu chí ở README.md). Mức ghi trong các đề (de12, debo, deso) là thang cũ 1–3, không dùng đến."""
import random, re, hashlib
from fractions import Fraction
import sympy as sp

Q, _ctx = [], {"grade": 12, "exam": None}
def grade(g): _ctx["grade"] = g
def num(s):
    s = str(s).replace("{,}", ".").replace(",", ".").replace("−", "-")
    return sp.Rational(s)
def vn(x, nd=None):
    """Số viết kiểu Việt Nam: 2,5"""
    x = sp.nsimplify(x) if not isinstance(x, (int, float, Fraction, sp.Basic)) else x
    if nd is not None: return f"{float(x):.{nd}f}".replace(".", ",")
    f = float(x); s = f"{f:.6f}".rstrip("0").rstrip("."); return s.replace(".", ",")
def rnd(x, nd=0):
    """Làm tròn như trong đề thi (0,5 lên)"""
    k = sp.Integer(10) ** nd; v = sp.N(x, 40) * k; s = 1 if v >= 0 else -1
    return s * sp.floor(abs(v) + sp.Rational(1, 2)) / k
def ok(c, where):
    if c is None: return False
    r = c() if callable(c) else c
    if r is not True and r != True: raise SystemExit(f"SAI ĐÁP SỐ: {where}\n  máy tính ra: {r}")
    return True
def fixc(s):  # 1,5 trong công thức -> 1{,}5
    return re.sub(r"\$[^$]+\$", lambda m: re.sub(r"(\d),(\d)", r"\1{,}\2", m.group(0)), s)
def _add(kind, topic, diff, q, choices, answer, sol, check, fig=None, figNote="", pts=None):
    n = len(Q); w = f"lớp {_ctx['grade']}, {topic}: {q[:90]}"
    assert ok(check, w), "thiếu check: " + w
    assert diff in (1, 2, 3, 4), "mức phải từ 1 đến 4: " + w
    it = {"type": kind, "topic": topic, "level": diff, "question": fixc(q.strip()), "choices": [fixc(c) for c in choices], "answer": answer, "solution": fixc(sol.strip()), "grade": _ctx["grade"]}
    if _ctx.get("tpl"): it["tpl"] = _ctx["tpl"]
    if fig: it["figure"] = {"svg": fig}; it["figureNote"] = figNote; assert figNote, "thiếu mô tả hình: " + w
    if _ctx["exam"] is not None: _ctx["exam"].append(it)
    else: Q.append(it)
def tn(topic, diff, q, right, wrong, sol, check=None, fig=None, note="", keep=False):
    assert len(wrong) == 3 and len({right, *wrong}) == 4, "phương án trùng: " + q[:80]
    ch = [right] + list(wrong)
    if not keep: random.Random(int(hashlib.md5(q.encode()).hexdigest()[:8], 16)).shuffle(ch)
    _add("trac_nghiem", topic, diff, q, ch, "ABCD"[ch.index(right)], sol, check, fig, note)
def ds(topic, diff, q, items, sol, check=None, fig=None, note=""):
    """check: danh sách 4 giá trị đúng/sai do máy tính"""
    assert len(items) == 4, q[:80]
    key = [bool(t) for _, t in items]
    def c():
        r = check() if callable(check) else check
        r = [bool(v) for v in r]
        return True if r == key else f"{r} khác {key}"
    _add("dung_sai", topic, diff, q, [s for s, _ in items], "".join("D" if t else "S" for t in key), sol, c if check else None, fig, note)
def tln(topic, diff, q, ans, sol, check=None, fig=None, note=""):
    """check: giá trị máy tính ra (so với đáp số đã ghi)"""
    assert re.fullmatch(r"-?\d+(,\d+)?", ans), "đáp số không phải một số: " + ans
    if len(ans) > 4: print("  chú ý: đáp số dài quá 4 ký tự:", ans, q[:60])
    def c():
        r = check() if callable(check) else check
        return True if abs(sp.N(r - num(ans), 30)) < sp.Rational(1, 10**9) else f"{r} = {sp.N(r, 8)} khác {ans}"
    _add("tra_loi_ngan", topic, diff, q, [], ans, sol, c if check is not None else None, fig, note)
def tna(topic, diff, q, choices, key, sol, check=None, fig=None, note=""):
    """Trắc nghiệm giữ nguyên thứ tự phương án (đề thi thật)"""
    assert len(set(choices)) == 4 and key in "ABCD", q[:80]
    _add("trac_nghiem", topic, diff, q, choices, key, sol, check, fig, note)
