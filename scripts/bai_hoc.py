"""Cách viết phần kiến thức của một bài học, dùng chung cho Toán (build_toan.py) và KHTN (build_khtn.py).

  - ý cần nhớ                     * Tên công thức :: $...$
  ~ ví dụ ngắn                    ! chỗ hay nhầm
  % mẹo làm bài                   ^ id mô phỏng, id khác
  [ tên hình | chú thích          (hình vẽ ở scripts/toan_figs.py)
  & Tên dạng bài                  > một bước làm (nhiều dòng)
  : đề của ví dụ                  = lời giải ví dụ, viết được nhiều dòng
  =? biểu thức Python/sympy phải đúng, để máy tính lại đáp số ví dụ (không hiện trên web)
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Dòng mở đầu một mục mới: lời giải nhiều dòng dừng lại khi gặp các dòng này
STOP = r"^(@|\?\d |#\d |[-*~!&>:%^\[] |=\? )"


def die(where, msg):
    sys.exit(f"{where}: {msg}")


class Reader:
    """Đọc từng dòng, bỏ dòng trống; lời giải nhiều dòng đọc bằng block()."""

    def __init__(self, path):
        self.path = path
        self.lines = open(path, encoding="utf-8").read().split("\n")
        self.i = 0

    def where(self):
        return f"{os.path.relpath(self.path, ROOT)}:{self.i}"

    def peek(self):
        while self.i < len(self.lines) and not self.lines[self.i].strip():
            self.i += 1
        return self.lines[self.i].rstrip() if self.i < len(self.lines) else None

    def next(self):
        s = self.peek()
        self.i += 1
        return s

    def block(self, first, stop):
        out = [first]
        while self.i < len(self.lines) and not re.match(stop, self.lines[self.i]):
            out.append(self.lines[self.i].rstrip())
            self.i += 1
        return "\n".join(out).strip()


def new_lesson(n, title):
    return {"n": int(n), "t": title.strip(), "k": [], "f": [], "e": [], "w": []}


def knowledge(r, s, le, checks):
    """Đọc một dòng kiến thức s vào bài le. Trả về False nếu dòng này không phải dòng kiến thức."""
    kind, body = s[:2], s[2:].strip()
    if s.startswith("=? "):
        checks.append((r.where(), s[3:].strip()))
    elif kind == "- ":
        le["k"].append(body)
    elif kind == "* ":
        if "::" not in body:
            die(r.where(), "công thức thiếu '::'")
        name, tex = body.split("::", 1)
        le["f"].append([name.strip(), tex.strip()])
    elif kind == "~ ":
        le["e"].append(body)
    elif kind == "! ":
        le["w"].append(body)
    elif kind == "% ":
        le.setdefault("m", []).append(body)
    elif kind == "^ ":
        le["s"] = [x.strip() for x in body.split(",")]
    elif kind == "[ ":
        name, _, cap = body.partition("|")
        le.setdefault("g", []).append([name.strip(), cap.strip()])
    elif kind == "& ":
        le.setdefault("d", []).append({"t": body, "b": [], "v": []})
    elif kind == "> ":
        if not le.get("d"):
            die(r.where(), "bước làm đứng trước tên dạng bài (dòng &)")
        le["d"][-1]["b"].append(body)
    elif kind == ": ":
        if not le.get("d"):
            die(r.where(), "ví dụ đứng trước tên dạng bài (dòng &)")
        de = r.block(body, r"^= ")
        first = r.next()
        if not first:
            die(r.where(), "ví dụ thiếu lời giải")
        le["d"][-1]["v"].append([de, r.block(first[2:], STOP)])
    else:
        return False
    return True


def check_lesson(where, le):
    for d in le.get("d", []):
        if not d["b"] and not d["v"]:
            die(where, f"dạng '{d['t']}' chưa có bước làm hay ví dụ")


def run_checks(checks):
    """Tính lại đáp số các ví dụ bằng sympy. Máy chưa cài sympy thì bỏ qua (GitHub Actions luôn chạy)."""
    try:
        import sympy as sp
    except ImportError:
        print("Chưa cài sympy nên chưa kiểm tra lại đáp số ví dụ (pip install sympy).")
        return
    import math
    ns = {k: getattr(sp, k) for k in dir(sp) if not k.startswith("_")}
    ns.update({s: sp.Symbol(s, real=True) for s in "x y z t a b c m n k r h u v p q".split()})
    R = sp.Rational
    num = lambda e: float(sp.N(e))

    def eq(p, q):  # hai biểu thức hoặc hai số bằng nhau
        d = sp.sympify(p) - sp.sympify(q)
        return abs(num(d)) < 1e-9 if d.is_number else sp.simplify(d) == 0

    def nghiem(e, vals, var=None, dom=sp.S.Reals):  # tập nghiệm thực của e = 0 (hoặc của bất phương trình) đúng bằng vals
        var = var or ns["x"]
        got = sp.solveset(e, var, dom)
        want = vals if isinstance(vals, sp.Set) else sp.FiniteSet(*[sp.sympify(v) for v in vals])
        if got == want:
            return True
        return isinstance(got, sp.FiniteSet) and isinstance(want, sp.FiniteSet) and len(got) == len(want) and all(any(eq(g, w) for w in want) for g in got)

    def he(eqs, vals, vs=None):  # hệ phương trình có đúng một nghiệm vals
        vs = vs or [ns["x"], ns["y"], ns["z"]][: len(vals)]
        sol = sp.solve(eqs, vs, dict=True)
        return len(sol) == 1 and all(eq(sol[0][v], w) for v, w in zip(vs, vals))

    ns.update(R=R, eq=eq, nghiem=nghiem, he=he, near=lambda p, q, e=0.01: abs(num(p) - num(q)) <= e, tich_phan=lambda f, p, q, var=None: sp.integrate(f, (var or ns["x"], p, q)),
              do=lambda d: sp.pi * R(str(d)) / 180, arcdo=lambda v: v * 180 / math.pi, C=lambda n, k: sp.binomial(n, k), A=lambda n, k: sp.ff(n, k), V=lambda *p: sp.Matrix(p), all=all, abs=abs, set=set, sorted=sorted, range=range, sum=sum, len=len, min=min, max=max, round=round, float=float, int=int, str=str)
    bad = 0
    for where, e in checks:
        try:
            ok = bool(eval(e, ns))
        except Exception as x:
            ok, e = False, f"{e}   ({type(x).__name__}: {x})"
        if not ok:
            bad += 1
            print(f"SAI {where}: {e}")
    if bad:
        sys.exit(f"{bad} trên {len(checks)} phép kiểm tra không đúng.")
    print(f"Đã tính lại {len(checks)} đáp số, đều đúng.")
