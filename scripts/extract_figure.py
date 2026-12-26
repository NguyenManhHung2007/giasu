import sys, json, base64, urllib.request, time, subprocess, os
pdf, page, desc, out, qnum = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
import os; key = os.environ['GEMINI_API_KEY']
png = out + ".page.png"
subprocess.run(["pdftoppm","-r","110","-png","-singlefile","-f",str(page),"-l",str(page),pdf,png[:-4]],check=True)
DSL = open(os.path.join(os.path.dirname(__file__), '..', 'public', 'js', 'figure.js')).read().split('*/')[0]
prompt = f"""Trong ảnh trang đề thi này, CÂU {qnum} có một hình vẽ: "{desc}". CHỈ vẽ lại đúng hình của Câu {qnum}, không vẽ các hình khác trên trang.
Hãy VẼ LẠI hình đó thật chuẩn, gọn, đúng tỉ lệ hợp lý, bằng ngôn ngữ mô tả hình sau (JSON):
{DSL}
Yêu cầu:
- Trả về JSON {{"w":..., "h":..., "items":[...]}}; toạ độ pixel, gốc trên-trái, y hướng xuống. Kích thước khoảng 360-520 x 220-360.
- Mọi mũi tên kích thước ("dim") phải có chữ nhãn như hình gốc. Không để chữ đè lên nét vẽ.
- Giữ đủ mọi nhãn điểm, số đo, góc, chữ trong hình gốc (vd "30 m", "70°", "Hồ", "x (m)"). Không thêm thông tin đáp án.
- Hình thực tế (nhà, cột, cây, thang...) thì vẽ đơn giản bằng hình chữ nhật/đoạn thẳng nhưng vẫn rõ ý. Đường nằm ngang/thẳng đứng phải thẳng tuyệt đối. Điểm nằm trên đường tròn phải đúng là nằm trên đường tròn (tính bằng cos/sin).
- Dùng "fill" màu nhạt (vd "#dbeafe", "#dcfce7") cho vùng tô nếu hình gốc có tô.
- Chỉ trả JSON."""
body = {"contents":[{"parts":[{"inline_data":{"mime_type":"image/png","data":base64.b64encode(open(png,'rb').read()).decode()}},{"text":prompt}]}],
 "generationConfig":{"responseMimeType":"application/json","temperature":0.2,"maxOutputTokens":16000}}
data = json.dumps(body).encode()
for model in ["gemini-3.5-flash-lite","gemini-3.1-flash-lite","gemini-3.5-flash-lite"]:
  try:
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=data, headers={"Content-Type":"application/json","x-goog-api-key":key})
    r = json.load(urllib.request.urlopen(req, timeout=300))
    txt = "".join(p.get("text","") for p in r["candidates"][0]["content"]["parts"])
    fig = json.loads(txt)
    assert "items" in fig
    json.dump(fig, open(out,'w'), ensure_ascii=False); print(out, model, len(fig["items"])); sys.exit(0)
  except Exception as e:
    print("retry", out, model, e, file=sys.stderr); time.sleep(5)
print("FAIL", out)
