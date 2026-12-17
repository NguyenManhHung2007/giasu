import json, math
r = math.radians
def SH(dx, items):
    import copy; out = copy.deepcopy(items)
    for it in out:
        k = it[0]
        if k == "poly": it[1] = [[p[0] + dx, p[1]] for p in it[1]]; continue
        n = {"seg": 4, "rect": 2, "circle": 2, "pt": 2, "label": 2, "angle": 6, "right": 6, "dim": 4, "ellipse": 2}[k]
        for i in range(1, 1 + n, 2): it[i] += dx
    return out
def W(n, w, h, items): json.dump({"w": w, "h": h, "items": items}, open(f"/tmp/dp/fig/{n}.json", "w"), ensure_ascii=False)
def circ(cx, cy, R, a0=0, a1=360, n=72):  # điểm trên cung, góc độ ngược chiều kim đồng hồ (y hướng xuống nên đổi dấu)
    return [[round(cx + R * math.cos(r(a0 + (a1 - a0) * i / n)), 1), round(cy - R * math.sin(r(a0 + (a1 - a0) * i / n)), 1)] for i in range(n + 1)]
G = {"width": 2.5}
# Đề 01 – Câu 3: flycam
H = (60, 230); C = (60, 50); A = (60 + 180 / math.tan(r(52)), 230); B = (60 + 180 / math.tan(r(34)), 230)
W("dp1.0.2", 400, 270, SH(30, [["seg", 30, 230, 380, 230, G], ["seg", *C, *H, {"dash": True}], ["seg", *C, 370, 50, {"dash": True, "width": 1.2}],
  ["seg", *C, *A, {"color": "#2563eb"}], ["seg", *C, *B, {"color": "#2563eb"}], ["right", *H, *C, *A],
  ["angle", *C, 370, 50, *A, "52°", {"r": 52}], ["angle", *C, 370, 50, *B, "34°", {"r": 90}],
  ["label", C[0], C[1] - 14, "🚁", {"size": 22, "anchor": "middle"}], ["dim", 30, 50, 30, 230, "45 m", -14],
  ["pt", *C, "C", "w"], ["pt", *H, "H", "s"], ["pt", *A, "A", "s"], ["pt", *B, "B", "s"], ["rect", A[0], 224, B[0] - A[0], 6, {"fill": "#fde68a", "width": 1}]]))
# Đề 01 – Câu 4: đồng hồ
W("dp1.0.3", 360, 230, [["rect", 60, 50, 240, 120, {"fill": "#fde7c8", "color": "#92400e"}], ["circle", 180, 110, 60, {"fill": "#fff"}],
  ["seg", 180, 110, 180, 72], ["seg", 180, 110, 210, 110], ["pt", 180, 110, "", ""],
  ["dim", 60, 30, 300, 30, "2x (cm)", -16], ["dim", 40, 50, 40, 170, "x", -14]])
# Đề 02 – Câu 3: diều
A = (60, 210); Hh = (60 + 220 * math.cos(r(42)), 210); Cc = (Hh[0], 210 - 220 * math.sin(r(42)))
W("dp2.0.2", 360, 260, SH(30, [["seg", 20, 240, 320, 240, G], ["seg", 60, 240, *A, {"width": 3, "color": "#6b7280"}], ["seg", *A, *Cc, {"color": "#dc2626"}],
  ["seg", *A, Hh[0] + 30, 210, {"dash": True}], ["seg", *Cc, Hh[0], 240, {"dash": True}], ["right", *Hh, *A, *Cc],
  ["poly", [[Cc[0], Cc[1] - 16], [Cc[0] + 12, Cc[1]], [Cc[0], Cc[1] + 16], [Cc[0] - 12, Cc[1]]], {"fill": "#fde68a"}],
  ["angle", *A, Hh[0], 210, *Cc, "42°", {"r": 34}], ["label", (A[0] + Cc[0]) / 2 - 18, (A[1] + Cc[1]) / 2 - 4, "60 m", {"anchor": "end"}],
  ["dim", 36, 210, 36, 240, "1,2 m", -10], ["pt", *A, "A", "nw"], ["pt", *Hh, "H", "se"], ["pt", *Cc, "C", "ne"]]))
# Đề 02 – Câu 4: sân chạy
pts = circ(100, 100, 50, 90, 270, 36) + circ(260, 100, 50, -90, 90, 36)
W("dp2.0.3", 360, 200, [["poly", pts, {"fill": "#dcfce7"}], ["seg", 100, 50, 100, 150, {"dash": True, "width": 1.2}], ["seg", 260, 50, 260, 150, {"dash": True, "width": 1.2}],
  ["dim", 100, 28, 260, 28, "2x (m)", -14], ["dim", 180, 50, 180, 150, "x", 14]])
# Đề 03 – Câu 3: cần cẩu
A = (70, 150); Bb = (70 + 180 * math.cos(r(38)), 150 - 180 * math.sin(r(38))); Cb = (Bb[0], Bb[1] + 77)
W("dp3.0.2", 360, 270, SH(30, [["seg", 20, 246, 320, 246, G], ["rect", 52, 150, 18, 96, {"fill": "#fde68a"}], ["seg", *A, *Bb, {"width": 3.5, "color": "#d97706"}],
  ["seg", *A, Bb[0] + 20, 150, {"dash": True}], ["seg", *Bb, *Cb, {"width": 1.4}], ["rect", Cb[0] - 12, Cb[1], 24, 16, {"fill": "#9ca3af"}],
  ["angle", *A, Bb[0], 150, *Bb, "38°", {"r": 36}], ["label", (A[0] + Bb[0]) / 2 - 10, (A[1] + Bb[1]) / 2 - 8, "28 m", {"anchor": "end"}],
  ["label", Bb[0] + 8, (Bb[1] + Cb[1]) / 2, "12 m"], ["dim", 34, 150, 34, 246, "15 m", -10], ["pt", *A, "A", "nw"], ["pt", *Bb, "B", "ne"], ["label", Cb[0] + 16, Cb[1] + 13, "C", {"italic": True, "size": 16}], ["pt", Bb[0], 150, "H", "sw"]]))
# Đề 03 – Câu 4: biển quảng cáo
q = [[300, 170]] + circ(300, 170, 120, 90, 180, 30)
W("dp3.0.3", 360, 220, [["rect", 60, 50, 240, 120, {"fill": "#bfdbfe"}], ["poly", q, {"fill": "#fff"}], ["right", 300, 170, 300, 50, 180, 170],
  ["label", 130, 115, "Sơn xanh", {"anchor": "middle", "size": 15}], ["label", 270, 150, "90°", {"anchor": "middle"}],
  ["dim", 60, 30, 300, 30, "2x (m)", -14], ["dim", 40, 50, 40, 170, "x", -14]])
# Đề 04 – Câu 3: tàu ngầm
Hs = (70, 60); As = (70, 60 + 300 * math.tan(r(22))); Bs = (370, 60)
W("dp4.0.2", 420, 210, [["rect", 20, 60, 380, 140, {"fill": "#e0f2fe", "width": 0}], ["seg", 20, 60, 400, 60, {"color": "#0369a1", "width": 2.5}],
  ["seg", *Hs, *As, {"dash": True}], ["seg", *As, *Bs, {"color": "#111827"}], ["right", *Hs, *Bs, *As], ["angle", *Bs, *Hs, *As, "22°", {"r": 50}],
  ["ellipse", As[0] + 14, As[1] - 4, 22, 7, {"fill": "#374151"}], ["label", 230, 118, "400 m", {"anchor": "middle"}],
  ["pt", *Hs, "H", "n"], ["pt", *Bs, "B", "n"], ["pt", *As, "A", "s"]])
# Đề 04 – Câu 4: bàn bầu dục
pts = circ(130, 110, 70, 90, 270, 36) + circ(200, 110, 70, -90, 90, 36)
W("dp4.0.3", 330, 220, [["poly", pts, {"fill": "#fde7c8"}], ["seg", 130, 40, 130, 180, {"dash": True, "width": 1.2}], ["seg", 200, 40, 200, 180, {"dash": True, "width": 1.2}],
  ["dim", 130, 22, 200, 22, "x", -10], ["dim", 165, 40, 165, 180, "2x", 14], ["seg", 130, 110, 60, 110, {"width": 1.2}], ["label", 95, 104, "x", {"anchor": "middle", "italic": True}]])
# Đề 05 – Câu 3: cầu dây văng
D = (330, 220); Cc = (330, 220 - 140); Aa = (330 - 140 / math.tan(r(35)), 220); Bb = (330 - 140 / math.tan(r(55)), 220)
W("dp5.0.2", 380, 275, [["seg", 20, 220, 370, 220, {"width": 4, "color": "#6b7280"}], ["seg", *D, *Cc, {"width": 6}], ["seg", *Cc, *Aa, {"color": "#2563eb"}], ["seg", *Cc, *Bb, {"color": "#2563eb"}],
  ["angle", *Aa, *D, *Cc, "35°", {"r": 40}], ["angle", *Bb, *D, *Cc, "55°", {"r": 30}], ["dim", Aa[0], 242, Bb[0], 242, "25 m", 14],
  ["pt", *Aa, "A", "sw"], ["pt", *Bb, "B", "s"], ["pt", *D, "D", "se"], ["pt", *Cc, "C", "ne"]])
# Đề 05 – Câu 4: công viên
W("dp5.0.3", 300, 280, [["rect", 40, 40, 220, 220, {"fill": "#bbf7d0"}], ["circle", 150, 150, 90, {"fill": "#e5e7eb"}], ["circle", 150, 150, 60, {"fill": "#bae6fd"}],
  ["seg", 150, 150, 150 + 60 * math.cos(r(40)), 150 - 60 * math.sin(r(40)), {"width": 1.4}], ["label", 168, 140, "x", {"italic": True}],
  ["dim", 210, 150, 240, 150, "2", 14], ["pt", 150, 150, "", ""], ["dim", 40, 22, 260, 22, "2x + 4 (m)", -14]])
# Đề 06 – Câu 3: thuyền
Aa = (40, 220); Cc = (40 + 240 * math.cos(r(32)), 220 - 240 * math.sin(r(32))); Hh = (Cc[0], 220); Bb = (Cc[0] + (220 - Cc[1]) / math.tan(r(48)), 220)
W("dp6.0.2", 380, 260, [["seg", 20, 220, 370, 220, {"width": 3, "color": "#a16207"}], ["seg", *Aa, *Cc], ["seg", *Cc, *Bb], ["seg", *Cc, *Hh, {"dash": True}], ["right", *Hh, *Aa, *Cc],
  ["angle", *Aa, *Bb, *Cc, "32°", {"r": 40}], ["angle", *Bb, *Aa, *Cc, "48°", {"r": 30}], ["label", (Aa[0] + Cc[0]) / 2 - 8, (Aa[1] + Cc[1]) / 2 - 8, "12 km", {"anchor": "end"}],
  ["pt", *Aa, "A", "sw"], ["pt", *Bb, "B", "se"], ["pt", *Cc, "C", "n"], ["pt", *Hh, "H", "s"]])
# Đề 06 – Câu 4: huy chương
sq = [[150 + 50 * math.cos(r(45 + 90 * k)), 140 - 50 * math.sin(r(45 + 90 * k))] for k in range(4)]
W("dp6.0.3", 300, 280, [["circle", 150, 140, 100, {"fill": "#fde68a", "color": "#a16207"}], ["circle", 150, 140, 50, {"dash": True, "width": 1.2}], ["poly", sq, {"fill": "#fff"}],
  ["seg", 150, 140, 250, 140, {"width": 1.4}], ["label", 205, 132, "2x", {"italic": True, "anchor": "middle"}], ["pt", 150, 140, "", ""]])
print("ok")
