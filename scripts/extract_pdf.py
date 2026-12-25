"""Trích bài tập từ một file PDF (nên cắt ~6 trang/lần) bằng Gemini.
Cách dùng: GEMINI_API_KEY=... python3 scripts/extract_pdf.py input.pdf output.json "Tên nguồn"
"""
import sys, json, base64, urllib.request, time, os
pdf, out, src = sys.argv[1], sys.argv[2], sys.argv[3]
key = os.environ['GEMINI_API_KEY']  # đặt biến môi trường, không ghi key vào code
TOPICS = ["Phương trình và hệ phương trình bậc nhất hai ẩn","Phương trình và bất phương trình bậc nhất một ẩn","Căn bậc hai và căn bậc ba","Hệ thức lượng trong tam giác vuông","Đường tròn","Hàm số y = ax² và phương trình bậc hai","Tần số và tần số tương đối","Xác suất","Đường tròn ngoại tiếp và nội tiếp","Đa giác đều và phép quay","Hình trụ, hình nón, hình cầu","Khác"]
prompt = f"""Đây là một phần tài liệu ôn tập Toán lớp 9 (nguồn: {src}). Hãy trích TẤT CẢ bài tập/câu hỏi có trong các trang này thành JSON.
Quy tắc:
- Mỗi câu hỏi nhỏ độc lập (ví dụ Bài 1a, 1b) có thể gộp trong một bài nếu chung đề; giữ nguyên đề bài đầy đủ.
- question: đề bài tiếng Việt, công thức viết bằng LaTeX trong $...$ (inline) hoặc $$...$$. Hệ phương trình dùng \\begin{{cases}}...\\end{{cases}}.
- type: "trac_nghiem" nếu có các phương án A,B,C,D (đưa các phương án vào choices, không có chữ "A." ở đầu), ngược lại "tu_luan" với choices rỗng.
- answer: đáp án cuối cùng ngắn gọn (với trắc nghiệm là chữ cái A/B/C/D). Nếu tài liệu có đáp án thì dùng, nếu không thì tự giải. Nếu bài cần hình vẽ không thể giải, để chuỗi rỗng.
- solution: lời giải ngắn gọn từng bước bằng tiếng Việt + LaTeX.
- topic: chọn đúng một trong: {json.dumps(TOPICS, ensure_ascii=False)}
- level: mức độ so với một học sinh lớp 9 trung bình khá, lấy theo ý khó nhất của câu. 1 nhận biết (nhận ra, nhắc lại, đọc hình bảng, thay số một bước vào công thức), 2 thông hiểu (làm đúng cách làm mẫu trong SGK, kể cả bài thực tế dịch thẳng từng câu thành phép tính), 3 vận dụng (kết hợp từ hai kiến thức, nhiều bước, tự lập mô hình), 4 vận dụng cao (tình huống lạ, phải tự tìm ý tưởng giải). Phân vân giữa hai mức thì chọn mức thấp.
- hasFigure: true nếu đề bài dựa vào hình vẽ có trong tài liệu.
- Bỏ qua ma trận đề, tiêu đề, hướng dẫn chấm điểm (chỉ dùng chúng làm đáp án)."""
schema = {"type":"ARRAY","items":{"type":"OBJECT","properties":{
 "question":{"type":"STRING"},"type":{"type":"STRING","enum":["tu_luan","trac_nghiem"]},
 "choices":{"type":"ARRAY","items":{"type":"STRING"}},"answer":{"type":"STRING"},"solution":{"type":"STRING"},
 "topic":{"type":"STRING","enum":TOPICS},"level":{"type":"INTEGER"},"hasFigure":{"type":"BOOLEAN"}},
 "required":["question","type","choices","answer","solution","topic","level","hasFigure"]}}
body = {"contents":[{"parts":[{"inline_data":{"mime_type":"application/pdf","data":base64.b64encode(open(pdf,'rb').read()).decode()}},{"text":prompt}]}],
 "generationConfig":{"responseMimeType":"application/json","responseSchema":schema,"temperature":0.2}}
data = json.dumps(body).encode()
for attempt in range(8):
  model = ["gemini-3.5-flash","gemini-3.5-flash-lite"][attempt % 2]
  try:
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=data, headers={"Content-Type":"application/json","x-goog-api-key":key})
    r = json.load(urllib.request.urlopen(req, timeout=300))
    txt = r["candidates"][0]["content"]["parts"][0]["text"]
    items = json.loads(txt)
    for it in items: it["source"] = src; it["model"]=model
    json.dump(items, open(out,'w'), ensure_ascii=False)
    print(out, len(items), model); sys.exit(0)
  except Exception as e:
    msg = getattr(e,'read',lambda:b'')()[:200]
    print("retry", out, model, e, msg, file=sys.stderr); time.sleep(5+attempt*5)
print("FAIL", out); sys.exit(1)
