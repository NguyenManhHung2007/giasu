#!/usr/bin/env python3
"""Dựng dữ liệu môn Khoa học tự nhiên từ data/khtn.

  data/khtn/<lớp><a|b>.txt  kiến thức từng bài + câu hỏi  ->  public/kt/khtn/<lớp>.json, functions/_data/bank_khtn.js
  data/khtn/cach-lam/<lớp>.txt  các dạng bài và cách làm, mẹo từng bài  ->  ghép vào public/kt/khtn/<lớp>.json
  data/khtn/de/<lớp>.txt    đề giữa kì, cuối kì           ->  functions/_data/exams_khtn.js

Chạy: python3 scripts/build_khtn.py   (cách viết file nguồn: xem data/khtn/README.md)
"""
import glob, hashlib, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bai_hoc import ROOT, Reader, check_lesson, die, knowledge, new_lesson, run_checks

SRC = os.path.join(ROOT, "data", "khtn")
L = "ABCD"


def shuffle(seed, right, wrong):
    """Xếp thứ tự phương án cố định theo nội dung, để build lại không đổi đáp án."""
    opts = [right] + wrong
    order = sorted(range(len(opts)), key=lambda i: hashlib.md5(f"{seed}|{opts[i]}".encode()).hexdigest())
    return [opts[i] for i in order], L[order.index(0)]


class KReader(Reader):
    """Thêm cách đọc câu trắc nghiệm và câu tự luận của KHTN."""

    def mcq(self, stem):
        at, right, wrong, sol = self.where(), None, [], ""
        while True:
            s = self.peek()
            if s is None:
                break
            if s.startswith("+ "):
                right = s[2:].strip()
            elif s.startswith("- ") and not sol:
                wrong.append(s[2:].strip())
            elif s.startswith("= "):
                sol = s[2:].strip()
                self.i += 1
                break
            else:
                break
            self.i += 1
        if not right or len(wrong) != 3 or not sol:
            die(at, f"câu trắc nghiệm thiếu phương án hoặc lời giải: {stem[:60]}")
        if len({right, *wrong}) != 4:
            die(at, f"phương án trùng nhau: {stem[:60]}")
        choices, ans = shuffle(stem, right, wrong)
        return {"question": stem, "type": "trac_nghiem", "choices": choices, "answer": ans, "solution": sol}

    def answer(self, stop):
        ans = sol = ""
        s = self.peek()
        if s and s.startswith("= "):
            ans = self.next()[2:].strip()
            s = self.peek()
        if s and s.startswith("== "):
            first = self.next()[3:]
            sol = self.block(first, stop)
        return ans, sol


def lessons(g, checks):
    chapters, bank = [], []
    for path in sorted(glob.glob(os.path.join(SRC, f"{g}[a-z].txt"))):
        r = KReader(path)
        ch = le = None
        while (s := r.next()) is not None:
            if s.startswith("@@ "):
                ch = {"t": s[3:].strip(), "ls": []}
                chapters.append(ch)
            elif s.startswith("@ "):
                n, t = s[2:].split("|", 1)
                le = {**new_lesson(n, t), "q": 0}
                ch["ls"].append(le)
            elif knowledge(r, s, le, checks):
                pass
            elif s[0] in "?#":
                m = re.match(r"([?#])([123])\s+(.*)", s)
                if not m:
                    die(r.where(), f"thiếu độ khó: {s[:60]}")
                if m[1] == "?":
                    q = r.mcq(m[3])
                else:
                    ans, sol = r.answer(r"^(@|\?\d |#\d |~ |\* )")
                    if not ans or not sol:
                        die(r.where(), f"câu tự luận thiếu đáp án: {s[:60]}")
                    q = {"question": m[3], "type": "tu_luan", "choices": [], "answer": ans, "solution": sol}
                le["q"] += 1
                bank.append({"id": f"k{g}-{le['n']}-{le['q']}", **q, "topic": ch["t"], "bai": le["n"], "difficulty": int(m[2]),
                             "hasFigure": False, "source": f"KHTN {g}, bài {le['n']}", "grade": g, "subj": "khtn"})
            else:
                die(r.where(), f"dòng không hiểu: {s[:80]}")
    nums = [l["n"] for c in chapters for l in c["ls"]]
    if nums != list(range(1, len(nums) + 1)):
        die(f"lớp {g}", f"số bài không liên tục: {nums}")
    # Số chương đúng như SGK (KHTN 7, 8, 9 có bài mở đầu đứng trước chương I) và trang bắt đầu của từng bài trong SGK
    pages = json.load(open(os.path.join(SRC, "sgk.json"), encoding="utf-8"))[str(g)]["trang"]
    if len(pages) != len(nums):
        die(f"lớp {g}", "sgk.json thiếu trang của bài")
    for i, c in enumerate(chapters):
        c["no"] = i if chapters[0]["t"] == "Mở đầu" else i + 1
        for l in c["ls"]:
            l["p"] = pages[l["n"] - 1]
    how(g, {l["n"]: l for c in chapters for l in c["ls"]}, checks)
    for c in chapters:
        for l in c["ls"]:
            if not l["k"] or not l["q"] or not l.get("d"):
                die(f"lớp {g} bài {l['n']}", "thiếu kiến thức, câu hỏi hoặc dạng bài")
            check_lesson(f"lớp {g} bài {l['n']}", l)
    return chapters, bank


def how(g, by, checks):
    """Ghép phần cách làm bài (data/khtn/cach-lam/<lớp>.txt) vào từng bài: mỗi mục mở đầu bằng "@ số bài"."""
    r = Reader(os.path.join(SRC, "cach-lam", f"{g}.txt"))
    le = None
    while (s := r.next()) is not None:
        if s.startswith("@ "):
            le = by.get(int(s[2:]))
            if not le:
                die(r.where(), f"không có bài {s[2:]}")
        elif not knowledge(r, s, le, checks):
            die(r.where(), f"dòng không hiểu: {s[:80]}")


def exams(g):
    out, stop = [], r"^(%|\? |#[\d.]+ |[a-e]\) .*\| *[\d.]+ *$)"
    r = KReader(os.path.join(SRC, "de", f"{g}.txt"))
    e = sec = None
    while (s := r.next()) is not None:
        if s.startswith("%% "):
            i, gr, title, mins = [x.strip() for x in s[3:].split("|")]
            e = {"id": i, "grade": int(gr), "subj": "khtn", "title": title,
                 "group": f"Đề học sinh giỏi KHTN {g}, tự soạn theo sách Kết nối tri thức" if "hsg" in i else f"Bộ đề ôn KHTN {g} theo học kì, sách Kết nối tri thức",
                 "source": "Dạy Tốt Học Tốt biên soạn", "url": None, "duration": int(mins), "totalPoints": 0, "sections": []}
            num = 0
            out.append(e)
        elif s.startswith("% "):
            t, *p = [x.strip() for x in s[2:].split("|")]
            sec = {"title": t, "questions": []}
            per = float(p[0]) if p else None
            e["sections"].append(sec)
        elif s.startswith("? "):
            q = r.mcq(s[2:].strip())
            num += 1
            sec["questions"].append({"num": num, "points": per, "type": "trac_nghiem", "stem": q["question"], "choices": q["choices"],
                                     "answer": q["answer"], "solution": q["solution"], "parts": [], "figure": None, "solFigure": None, "figureNote": None})
        elif s.startswith("#"):
            m = re.match(r"#([\d.]+)\s+(.*)", s)
            num += 1
            q = {"num": num, "points": float(m[1]), "type": "tu_luan", "stem": m[2], "choices": [], "answer": "", "solution": "", "parts": [],
                 "figure": None, "solFigure": None, "figureNote": None}
            sec["questions"].append(q)
            q["answer"], q["solution"] = r.answer(stop)
        elif (m := re.match(r"([a-e])\) (.*?)\s*\|\s*([\d.]+)\s*$", s)):
            ans, sol = r.answer(stop)
            if not ans or not sol:
                die(r.where(), "ý thiếu đáp án")
            sec["questions"][-1]["parts"].append({"label": m[1], "text": m[2], "points": float(m[3]), "answer": ans, "solution": sol})
        else:
            die(r.where(), f"dòng không hiểu: {s[:80]}")
    for e in out:
        for s in e["sections"]:
            for q in s["questions"]:
                if q["parts"] and abs(sum(p["points"] for p in q["parts"]) - q["points"]) > 1e-9:
                    die(e["id"], f"câu {q['num']}: điểm các ý không bằng điểm câu")
                if q["type"] == "tu_luan" and not q["parts"] and not q["solution"]:
                    die(e["id"], f"câu {q['num']} thiếu lời giải")
        e["totalPoints"] = sum(q["points"] for s in e["sections"] for q in s["questions"])
        if e["totalPoints"] != 10:
            die(e["id"], f"tổng điểm {e['totalPoints']}")
    return out


def main():
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    all_bank, all_exams, checks = [], [], []
    os.makedirs(os.path.join(ROOT, "public", "kt", "khtn"), exist_ok=True)
    for g in (6, 7, 8, 9):
        ch, bank = lessons(g, checks)
        with open(os.path.join(ROOT, "public", "kt", "khtn", f"{g}.json"), "w", encoding="utf-8") as f:
            f.write(dump(ch))
        ex = exams(g)
        all_bank += bank
        all_exams += ex
        print(f"Lớp {g}: {len(ch)} chương, {sum(len(c['ls']) for c in ch)} bài, {len(bank)} câu, {len(ex)} đề")
    for name, data, note in (("bank_khtn.js", all_bank, "Kho câu hỏi KHTN 6–9"), ("exams_khtn.js", all_exams, "Đề ôn KHTN 6–9")):
        with open(os.path.join(ROOT, "functions", "_data", name), "w", encoding="utf-8") as f:
            f.write(f"// {note} (tự sinh bởi scripts/build_khtn.py từ data/khtn)\nexport default {dump(data)};\n")
    run_checks(checks)


if __name__ == "__main__":
    main()
