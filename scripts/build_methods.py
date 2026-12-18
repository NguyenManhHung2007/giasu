"""Sinh dữ liệu "Công thức làm bài" cho Luyện đề từ data/exams/methods/*.py:
  - data/exams/methods/tips.json : gợi ý từng câu/ý của từng đề (build_exams.py gắn vào exams.js, trường "method")
  - public/js/dangbai.js         : thư viện dạng bài + danh sách câu thuộc mỗi dạng (trang #/dangbai)
Cách dùng: python3 scripts/build_methods.py  (rồi chạy lại scripts/build_exams.py)"""
import json, os, re, sys, importlib.util
sys.dont_write_bytecode = True

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MD = os.path.join(ROOT, "data", "exams", "methods")
EX = os.path.join(ROOT, "data", "exams", "json")


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(MD, name + ".py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def fixc(o):  # 141,76 trong công thức -> 141{,}76 (giống build_exams.py)
    if isinstance(o, str): return re.sub(r"\$[^$]+\$", lambda m: re.sub(r"(\d),(\d)", r"\1{,}\2", m.group(0)), o)
    if isinstance(o, list): return [fixc(x) for x in o]
    if isinstance(o, dict): return {k: fixc(v) for k, v in o.items()}
    return o


db = load("dang_bai")
tips = {}
for mod in ("tips_hcm", "tips_dp"):
    tips.update(load(mod).T)

GROUP_OF = {k: g["id"] for g in db.GROUPS for k in g["kt"]}
missing_kt = sorted(set(db.KT) - set(GROUP_OF)) + sorted(set(GROUP_OF) - set(db.KT))
if missing_kt: sys.exit(f"Kỹ thuật không khớp giữa GROUPS và KT: {missing_kt}")


def exam_keys(eid):
    e = json.load(open(os.path.join(EX, eid + ".json"), encoding="utf-8"))
    keys = []
    for s in e["sections"]:
        for q in s["questions"]:
            if q.get("parts"): keys += [f'{q["num"]}{p["label"].strip(").").strip()}' for p in q["parts"]]
            else: keys.append(str(q["num"]))
    return keys


out, uses, errors, count = {}, {k: [] for k in db.KT}, [], 0
order = sorted(tips, key=lambda x: (x[:2] != "hc", int(re.sub(r"\D", "", x))))
for eid in order:
    keys = exam_keys(eid)
    extra = [k for k in tips[eid] if k not in keys]
    if extra: errors.append(f"{eid}: không có câu/ý {extra}")
    lacking = [k for k in keys if k not in tips[eid]]
    if lacking: print(f"  ! {eid}: chưa có gợi ý cho {lacking}")
    out[eid] = {}
    for k in keys:
        if k not in tips[eid]: continue
        t = tips[eid][k]
        d, ct, b = t[0], t[1], t[2]
        bad = [x for x in d if x not in db.KT]
        if bad: errors.append(f"{eid} {k}: kỹ thuật lạ {bad}")
        item = {"d": d, "ct": ct, "b": b}
        if len(t) > 3 and t[3]: item["l"] = t[3]
        out[eid][k] = item; count += 1
        for x in d:
            if x in uses: uses[x].append([eid, k])
if errors: sys.exit("\n".join(errors))

with open(os.path.join(MD, "tips.json"), "w", encoding="utf-8") as f:
    json.dump(fixc(out), f, ensure_ascii=False, indent=0)

lib = {"groups": db.GROUPS, "kt": db.KT, "uses": uses,
       "sets": [{"prefix": "hcm", "title": "Bộ 15 đề ôn tập cuối kì 1 (ma trận Sở GD&ĐT TP.HCM)", "short": "Đề"},
                {"prefix": "dp", "title": "Bộ 6 đề ôn thi cuối học kì 1 (Đăng Phong)", "short": "Đề ĐP"}]}
with open(os.path.join(ROOT, "public", "js", "dangbai.js"), "w", encoding="utf-8") as f:
    f.write("// Thư viện dạng bài & công thức làm bài cho Luyện đề Toán 9 (tự sinh bởi scripts/build_methods.py, sửa ở data/exams/methods/)\n")
    f.write("window.DANG_BAI = "); json.dump(fixc(lib), f, ensure_ascii=False, separators=(",", ":")); f.write(";\n")
unused = [k for k, v in uses.items() if not v]
print(f"{len(out)} đề, {count} câu/ý có gợi ý, {len(db.KT)} kỹ thuật" + (f"; kỹ thuật chưa dùng: {unused}" if unused else ""))
