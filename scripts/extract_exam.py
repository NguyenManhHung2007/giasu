import sys, json, base64, urllib.request, time
pdf, out, title = sys.argv[1], sys.argv[2], sys.argv[3]
import os; key = os.environ['GEMINI_API_KEY']
prompt = f"""Đây là một đề kiểm tra Toán lớp 9 ("{title}"), có thể kèm hướng dẫn chấm/đáp án ở các trang sau.
Hãy GÕ LẠI ĐỀ THẬT CHÍNH XÁC (không thêm bớt, không đổi số liệu) thành JSON, kèm đáp án và lời giải.
Quy tắc:
- Mọi công thức viết LaTeX trong $...$ (hoặc $$...$$ cho công thức lớn). Hệ phương trình: $\\begin{{cases}} ... \\\\ ... \\end{{cases}}$. Phân số dùng \\dfrac. Góc dùng \\widehat{{ABC}}. Độ dùng ^\\circ.
- sections: theo phần của đề (vd "Phần I. Trắc nghiệm", "Phần II. Tự luận"); nếu đề không chia phần thì 1 section tiêu đề "Tự luận".
- Mỗi câu: num (số câu), points (điểm của câu, số thực), type "trac_nghiem" (có phương án A-D) hoặc "tu_luan".
- stem: phần đề chung của câu (Markdown + LaTeX). parts: các ý a), b), c)... mỗi ý có label ("a"), text, points (nếu đề/hướng dẫn chấm ghi), answer (đáp số ngắn gọn), solution (lời giải đầy đủ, trình bày từng bước như hướng dẫn chấm). Nếu câu không có ý con thì parts rỗng và dùng answer/solution của câu.
- Trắc nghiệm: choices = 4 phương án (không có "A."), answer = chữ cái đúng theo đáp án.
- Lấy đáp án/lời giải từ hướng dẫn chấm nếu có; nếu không có thì tự giải cẩn thận và kiểm tra lại.
- figure: nếu câu có hình vẽ trong đề thì has=true, page = số trang (tính từ 1 trong file này) chứa hình CỦA ĐỀ (không phải hình trong hướng dẫn chấm), description = mô tả hình thật chi tiết (các điểm, đoạn, góc, số đo, nhãn, vị trí tương đối) để vẽ lại. Nếu đề yêu cầu học sinh tự vẽ hình (hình học) thì has=false nhưng ghi solutionFigure = mô tả hình cần vẽ.
- duration: số phút làm bài."""
S = {"type":"STRING"}
part = {"type":"OBJECT","properties":{"label":S,"text":S,"points":{"type":"NUMBER"},"answer":S,"solution":S},"required":["label","text","answer","solution"]}
q = {"type":"OBJECT","properties":{"num":{"type":"INTEGER"},"points":{"type":"NUMBER"},"type":{"type":"STRING","enum":["tu_luan","trac_nghiem"]},
 "stem":S,"choices":{"type":"ARRAY","items":S},"answer":S,"solution":S,"parts":{"type":"ARRAY","items":part},
 "figure":{"type":"OBJECT","properties":{"has":{"type":"BOOLEAN"},"page":{"type":"INTEGER"},"description":S},"required":["has"]},"solutionFigure":S},
 "required":["num","points","type","stem","choices","answer","solution","parts","figure"]}
schema = {"type":"OBJECT","properties":{"title":S,"duration":{"type":"INTEGER"},"sections":{"type":"ARRAY","items":{"type":"OBJECT","properties":{"title":S,"questions":{"type":"ARRAY","items":q}},"required":["title","questions"]}}},"required":["title","duration","sections"]}
body = {"contents":[{"parts":[{"inline_data":{"mime_type":"application/pdf","data":base64.b64encode(open(pdf,'rb').read()).decode()}},{"text":prompt}]}],
 "generationConfig":{"responseMimeType":"application/json","responseSchema":schema,"temperature":0.1,"maxOutputTokens":32000}}
data = json.dumps(body).encode()
for attempt, model in enumerate(["gemini-3-flash-preview","gemini-3-flash-preview","gemini-3.5-flash-lite","gemini-3-flash-preview","gemini-3.5-flash-lite"]):
  try:
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=data, headers={"Content-Type":"application/json","x-goog-api-key":key})
    r = json.load(urllib.request.urlopen(req, timeout=400))
    txt = "".join(p.get("text","") for p in r["candidates"][0]["content"]["parts"])
    ex = json.loads(txt); ex["model"]=model
    json.dump(ex, open(out,'w'), ensure_ascii=False, indent=1)
    print(out, model, sum(len(s["questions"]) for s in ex["sections"])); sys.exit(0)
  except Exception as e:
    print("retry", out, model, e, getattr(e,'read',lambda:b'')()[:200], file=sys.stderr); time.sleep(8)
print("FAIL", out)
