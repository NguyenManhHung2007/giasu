"""Viết lại lời giải Câu 6 (hình học) của 6 đề Đăng Phong cho dễ hiểu:
mỗi ý có "Hướng suy nghĩ", từng bước ngắn kèm lý do, và "Ghi nhớ".
Chạy: python3 scripts/de_dang_phong/c6.py data/exams/json"""
import json, sys, os

SRC = sys.argv[1] if len(sys.argv) > 1 else "data/exams/json"


def S(think, steps, note=None):
    out = [f"💡 **Hướng suy nghĩ.** {think}"]
    for i, st in enumerate(steps, 1):
        claim, why = st if isinstance(st, tuple) else (st, None)
        out.append(f"**Bước {i}.** {claim}" + (f"\n*→ Vì* {why}" if why else ""))
    if note: out.append(f"📌 **Ghi nhớ:** {note}")
    return "\n\n".join(out)


TT = "tính chất hai tiếp tuyến cắt nhau tại một điểm"
TV = "tiếp tuyến vuông góc với bán kính tại tiếp điểm"
NUA = "góc nội tiếp chắn nửa đường tròn bằng $90^\\circ$"
HTL = "hệ thức lượng trong tam giác vuông: (cạnh góc vuông)$^2$ = (hình chiếu của nó trên cạnh huyền) × (cạnh huyền)"

C6 = {}

# ================= Đề 01 =================
C6[1] = {
"a": S("Muốn có $OM\\perp AB$, ta chứng minh $OM$ là **đường trung trực** của $AB$: chỉ cần hai điểm $O$ và $M$ cùng cách đều $A$ và $B$. "
       "Đẳng thức $OH\\cdot OM=R^2=OA^2$ có dạng \"cạnh góc vuông$^2$ = hình chiếu × cạnh huyền\", nên ta tìm tam giác vuông có cạnh huyền $OM$: đó là $\\triangle OAM$ vuông tại $A$, đường cao $AH$.",
  [("$MA=MB$.", TT + "."),
   ("$OA=OB=R$.", "cùng là bán kính."),
   ("$M$ và $O$ cùng cách đều $A$, $B$ nên $OM$ là đường trung trực của $AB$. Do đó $OM\\perp AB$ tại $H$, và $H$ là trung điểm của $AB$.", "đường trung trực là tập hợp các điểm cách đều hai đầu đoạn thẳng."),
   ("$\\triangle OAM$ vuông tại $A$.", TV + " ($MA\\perp OA$)."),
   ("Trong $\\triangle OAM$ vuông tại $A$ có đường cao $AH$ (bước 3): $OA^2=OH\\cdot OM$. Mà $OA=R$ nên $OH\\cdot OM=R^2$.", HTL + ".")],
  "Hai tiếp tuyến cắt nhau ⇒ đoạn nối tâm với giao điểm là trung trực của dây nối hai tiếp điểm."),
"b": S("Hai đường thẳng **cùng vuông góc** với một đường thì song song. Ta đã có $OM\\perp AB$ (câu a), chỉ cần $BC\\perp AB$, và điều này có ngay vì $AC$ là đường kính. "
       "Còn $BC=2OH$ gợi ý **đường trung bình**: $O$ là trung điểm $AC$, $H$ là trung điểm $AB$.",
  [("$\\widehat{ABC}=90^\\circ$, tức $BC\\perp AB$.", NUA + " ($AC$ là đường kính)."),
   ("$OM\\perp AB$ (câu a) và $BC\\perp AB$ nên $BC\\parallel OM$.", "hai đường thẳng cùng vuông góc với đường thẳng thứ ba thì song song."),
   ("Trong $\\triangle ABC$: $O$ là trung điểm $AC$, $H$ là trung điểm $AB$ (câu a), nên $OH$ là đường trung bình. Suy ra $OH=\\dfrac12BC$, tức $BC=2OH$.", "đường trung bình của tam giác bằng nửa cạnh đáy tương ứng.")],
  "Thấy đường kính ⇒ nghĩ ngay đến góc $90^\\circ$ (góc nội tiếp chắn nửa đường tròn)."),
"c": S("Vì $BC\\parallel OM$, đỉnh $M$ có thể \"trượt\" trên đường thẳng $OM$ về $O$ mà diện tích không đổi: $S_{MBC}=S_{OBC}$. "
       "Còn $S_{OBC}$ bằng nửa $S_{ABC}$ (vì $BO$ là trung tuyến). Vậy chỉ cần tính hai cạnh góc vuông $AB$, $BC$ của $\\triangle ABC$.",
  [("$OH=\\dfrac{R^2}{OM}=\\dfrac{R^2}{2R}=\\dfrac R2$, suy ra $BC=2OH=R$.", "$OH\\cdot OM=R^2$ (câu a) và $BC=2OH$ (câu b)."),
   ("$AH=\\sqrt{OA^2-OH^2}=\\sqrt{R^2-\\dfrac{R^2}{4}}=\\dfrac{R\\sqrt3}{2}$, nên $AB=2AH=R\\sqrt3$.", "định lí Pythagore trong $\\triangle OHA$ vuông tại $H$; $H$ là trung điểm $AB$."),
   ("$S_{ABC}=\\dfrac12AB\\cdot BC=\\dfrac12\\cdot R\\sqrt3\\cdot R=\\dfrac{R^2\\sqrt3}{2}$.", "$\\triangle ABC$ vuông tại $B$ (câu b)."),
   ("$S_{OBC}=\\dfrac12S_{ABC}=\\dfrac{R^2\\sqrt3}{4}$.", "$BO$ là trung tuyến ($O$ là trung điểm $AC$); hai tam giác $OAB$, $OBC$ có chung chiều cao từ $B$ và hai đáy $OA=OC$."),
   ("$S_{MBC}=S_{OBC}=\\dfrac{R^2\\sqrt3}{4}$.", "$OM\\parallel BC$ nên $M$ và $O$ cách đường thẳng $BC$ một khoảng bằng nhau: hai tam giác chung đáy $BC$, cùng chiều cao.")],
  "Hai tam giác chung đáy, có đỉnh nằm trên một đường thẳng song song với đáy thì có diện tích bằng nhau."),
}

def A_TT(P, X, Y):
    """Ý a quen thuộc: từ điểm P ngoài (O) kẻ hai tiếp tuyến PX, PY. Chứng minh OP ⊥ XY và P, X, O, Y cùng thuộc một đường tròn."""
    return S(f"Muốn có vuông góc: ${'O'+P}$ là **trung trực** của ${X+Y}$ vì $O$, ${P}$ cùng cách đều ${X}$, ${Y}$. "
             f"Để chứng minh bốn điểm cùng thuộc một đường tròn, tìm **hai góc vuông cùng nhìn một đoạn**: ${X}$ và ${Y}$ cùng nhìn ${'O'+P}$ dưới góc $90^\\circ$.",
      [(f"${P+X}={P+Y}$ và ${'O'+X}={'O'+Y}=R$.", TT + f"; ${'O'+X}$, ${'O'+Y}$ là bán kính."),
       (f"${'O'+P}$ là đường trung trực của ${X+Y}$, nên ${'O'+P}\\perp {X+Y}$ tại $H$ (và $H$ là trung điểm ${X+Y}$).", f"$O$ và ${P}$ cùng cách đều ${X}$, ${Y}$."),
       (f"$\\widehat{{{P+X}O}}=\\widehat{{{P+Y}O}}=90^\\circ$.", TV + "."),
       (f"${X}$, ${Y}$ cùng nhìn đoạn ${'O'+P}$ dưới góc vuông, nên ${X}$, ${Y}$ thuộc đường tròn đường kính ${'O'+P}$. Vậy ${P}, {X}, O, {Y}$ cùng thuộc đường tròn đường kính ${'O'+P}$.", "điểm nhìn một đoạn thẳng dưới góc vuông thì nằm trên đường tròn có đường kính là đoạn đó.")],
      "Bốn điểm cùng thuộc một đường tròn ⇒ tìm hai góc vuông cùng nhìn một đoạn thẳng.")


# ================= Đề 02 =================
C6[2] = {
"a": A_TT("A", "B", "C"),
"b": S("Hai tích $AE\\cdot AD$ và $AH\\cdot AO$ đều có dạng \"hình chiếu × cạnh huyền\" xuất phát từ $A$. Ta đoán **cả hai cùng bằng $AB^2$**. "
       "Cần hai tam giác vuông tại $B$ có cạnh góc vuông $AB$: $\\triangle ABO$ (đường cao $BH$, đã có) và $\\triangle ABD$ (cần đường cao $BE$, có được nhờ $BD$ là đường kính).",
  [("$\\widehat{BED}=90^\\circ$, tức $BE\\perp AD$.", NUA + " ($BD$ là đường kính)."),
   ("$\\triangle ABD$ vuông tại $B$.", "$AB\\perp OB$ (" + TV + ") và $D$ nằm trên đường thẳng $OB$."),
   ("Trong $\\triangle ABD$ vuông tại $B$, đường cao $BE$: $AB^2=AE\\cdot AD$.", HTL + "."),
   ("Trong $\\triangle ABO$ vuông tại $B$, đường cao $BH$: $AB^2=AH\\cdot AO$.", "$BH\\perp OA$ (câu a), cùng hệ thức lượng như bước 3."),
   ("Từ bước 3 và bước 4: $AE\\cdot AD=AH\\cdot AO$ $(=AB^2)$.", "cùng bằng $AB^2$.")],
  "Muốn chứng minh hai tích bằng nhau, thử tìm một đại lượng trung gian (thường là bình phương một tiếp tuyến) bằng cả hai tích."),
"c": S("Góc $\\widehat{AHE}$ nằm trong $\\triangle AHE$, góc $\\widehat{ADO}$ nằm trong $\\triangle ADO$ (hai tam giác tô màu trên hình). "
       "Hai tam giác này **chung góc $A$**, nên thử chứng minh chúng đồng dạng theo trường hợp **cạnh – góc – cạnh**; tỉ số cạnh lấy từ đẳng thức ở câu b.",
  [("Từ $AE\\cdot AD=AH\\cdot AO$ (câu b), chia hai vế cho $AO\\cdot AD$: $\\dfrac{AE}{AO}=\\dfrac{AH}{AD}$.", None),
   ("Xét $\\triangle AEH$ và $\\triangle AOD$: $\\widehat{EAH}=\\widehat{OAD}$ (góc chung) và $\\dfrac{AE}{AO}=\\dfrac{AH}{AD}$. Do đó $\\triangle AEH\\backsim\\triangle AOD$ (c.g.c).", "$E$ nằm trên $AD$, $H$ nằm trên $AO$ nên hai góc tại $A$ là một."),
   ("Các đỉnh tương ứng: $A\\leftrightarrow A$, $E\\leftrightarrow O$, $H\\leftrightarrow D$. Góc tại $H$ của tam giác thứ nhất bằng góc tại $D$ của tam giác thứ hai: $\\widehat{AHE}=\\widehat{ADO}$.", "hai tam giác đồng dạng thì các góc tương ứng bằng nhau.")],
  "Từ đẳng thức tích $a\\cdot b=c\\cdot d$ ⇒ lập tỉ số $\\dfrac ac=\\dfrac db$ ⇒ cộng thêm góc chung ⇒ hai tam giác đồng dạng c.g.c ⇒ góc bằng nhau."),
}

# ================= Đề 03 =================
C6[3] = {
"a": S("$E$, $F$ là chân đường cao nên $\\widehat{BEC}=\\widehat{BFC}=90^\\circ$: hai góc vuông **cùng nhìn $BC$**. "
       "Đẳng thức $AE\\cdot AC=AF\\cdot AB$ viết lại thành tỉ số $\\dfrac{AE}{AF}=\\dfrac{AB}{AC}$: tìm hai tam giác đồng dạng chứa các cạnh này, đó là $\\triangle AEB$ và $\\triangle AFC$.",
  [("$\\widehat{BEC}=90^\\circ$ và $\\widehat{BFC}=90^\\circ$.", "$BE\\perp AC$, $CF\\perp AB$ (đường cao)."),
   ("$E$, $F$ cùng nhìn $BC$ dưới góc vuông nên $B, C, E, F$ cùng thuộc đường tròn đường kính $BC$.", "điểm nhìn một đoạn dưới góc vuông thì nằm trên đường tròn có đường kính là đoạn đó."),
   ("Xét $\\triangle AEB$ và $\\triangle AFC$: $\\widehat{AEB}=\\widehat{AFC}=90^\\circ$, $\\widehat{BAC}$ chung. Do đó $\\triangle AEB\\backsim\\triangle AFC$ (g.g).", None),
   ("Suy ra $\\dfrac{AE}{AF}=\\dfrac{AB}{AC}$, nhân chéo được $AE\\cdot AC=AF\\cdot AB$.", "tỉ số các cạnh tương ứng bằng nhau ($E\\leftrightarrow F$, $B\\leftrightarrow C$).")],
  "Đẳng thức tích ⇔ tỉ số ⇔ tìm hai tam giác đồng dạng chứa bốn đoạn thẳng đó."),
"b": S("Muốn $H, I, K$ thẳng hàng với $I$ là trung điểm $BC$, hãy nghĩ đến **hình bình hành $BHCK$**: hai đường chéo $BC$, $HK$ cắt nhau tại trung điểm mỗi đường. "
       "Để có hình bình hành, chứng minh hai cặp cạnh đối song song (nhờ góc vuông từ đường kính $AK$). Cuối cùng $AH=2OI$ là **đường trung bình** trong $\\triangle AHK$.",
  [("$\\widehat{ABK}=90^\\circ$ nên $KB\\perp AB$. Mà $CH\\perp AB$. Suy ra $KB\\parallel CH$.", NUA + " ($AK$ là đường kính); $H$ nằm trên đường cao $CF$."),
   ("$\\widehat{ACK}=90^\\circ$ nên $KC\\perp AC$. Mà $BH\\perp AC$. Suy ra $KC\\parallel BH$.", "tương tự bước 1; $H$ nằm trên đường cao $BE$."),
   ("Tứ giác $BHCK$ có hai cặp cạnh đối song song nên là hình bình hành.", None),
   ("Hai đường chéo $BC$ và $HK$ cắt nhau tại trung điểm mỗi đường. $I$ là trung điểm $BC$ nên $I$ cũng là trung điểm $HK$. Vậy $H, I, K$ thẳng hàng.", "tính chất đường chéo hình bình hành."),
   ("Trong $\\triangle AHK$: $O$ là trung điểm $AK$, $I$ là trung điểm $HK$, nên $OI$ là đường trung bình: $OI=\\dfrac12AH$, tức $AH=2OI$.", "tính chất đường trung bình của tam giác.")],
  "Có trực tâm $H$ và đường kính $AK$ ⇒ $BHCK$ là hình bình hành (kết quả rất hay gặp)."),
"c": S("$OA$ là bán kính đi qua $A$. Đường vuông góc với bán kính tại $A$ chính là **tiếp tuyến tại $A$**. Vậy chỉ cần chứng minh $EF$ **song song với tiếp tuyến** $Ax$, bằng một cặp góc so le trong. "
       "Để tính $EF$: $\\triangle AEF\\backsim\\triangle ABC$ với tỉ số $\\cos A=\\cos60^\\circ=\\dfrac12$, nên $EF=\\dfrac12BC$; còn $BC$ tính được từ góc ở tâm $\\widehat{BOC}=120^\\circ$.",
  [("Vẽ tiếp tuyến $Ax$ của $(O)$ tại $A$ (tia $Ax$ nằm cùng phía với $B$ đối với $OA$). Ta có $Ax\\perp OA$.", TV + "."),
   ("$\\widehat{xAB}=\\widehat{ACB}$.", "góc tạo bởi tiếp tuyến và dây cung bằng góc nội tiếp cùng chắn cung $AB$."),
   ("Từ câu a: $AE\\cdot AC=AF\\cdot AB\\Rightarrow\\dfrac{AE}{AB}=\\dfrac{AF}{AC}$; lại có $\\widehat{A}$ chung, nên $\\triangle AEF\\backsim\\triangle ABC$ (c.g.c), với $E\\leftrightarrow B$, $F\\leftrightarrow C$. Suy ra $\\widehat{AFE}=\\widehat{ACB}$.", "hai tam giác đồng dạng có góc tương ứng bằng nhau."),
   ("Từ bước 2 và 3: $\\widehat{xAB}=\\widehat{AFE}$. Hai góc này ở vị trí so le trong (đường thẳng $AB$ cắt $Ax$ và $EF$) nên $Ax\\parallel EF$.", "dấu hiệu nhận biết hai đường thẳng song song."),
   ("$OA\\perp Ax$ và $Ax\\parallel EF$ nên $OA\\perp EF$.", None),
   ("**Tính $BC$.** $\\widehat{BOC}=2\\widehat{BAC}=120^\\circ$. $\\triangle OBC$ cân tại $O$ có $OI$ là trung tuyến nên cũng là đường cao và phân giác: $\\widehat{BOI}=60^\\circ$, $BI=OB\\cdot\\sin60^\\circ=\\dfrac{R\\sqrt3}{2}$. Vậy $BC=2BI=R\\sqrt3$.", "góc ở tâm bằng hai lần góc nội tiếp cùng chắn một cung."),
   ("**Tính $EF$.** $\\triangle ABE$ vuông tại $E$ có $\\widehat{BAE}=60^\\circ$ nên $\\dfrac{AE}{AB}=\\cos60^\\circ=\\dfrac12$. Vì $\\triangle AEF\\backsim\\triangle ABC$ với tỉ số $\\dfrac{AE}{AB}=\\dfrac12$: $EF=\\dfrac12BC=\\dfrac{R\\sqrt3}{2}$.", "tỉ số đồng dạng bằng tỉ số hai cạnh tương ứng $EF$ và $BC$.")],
  "Chứng minh một đường vuông góc với bán kính $OA$ ⇒ chứng minh nó song song với tiếp tuyến tại $A$."),
}

# ================= Đề 04 =================
C6[4] = {
"a": A_TT("M", "A", "B"),
"b": S("$MA^2$ là bình phương cạnh góc vuông, nên tìm **hai tam giác vuông tại $A$** có cạnh $MA$: $\\triangle MAO$ (đường cao $AH$) và $\\triangle MAC$ (cần đường cao $AE$, có được nhờ $AC$ là đường kính). "
       "Phần góc: từ đẳng thức tích lập tỉ số, cùng với góc $M$ chung ⇒ hai tam giác đồng dạng c.g.c.",
  [("$\\triangle MAO$ vuông tại $A$, đường cao $AH$: $MA^2=MH\\cdot MO$.", TV + "; $AH\\perp MO$ (câu a); " + HTL + "."),
   ("$\\widehat{AEC}=90^\\circ$, tức $AE\\perp MC$.", NUA + " ($AC$ là đường kính)."),
   ("$\\triangle MAC$ vuông tại $A$, đường cao $AE$: $MA^2=ME\\cdot MC$.", "$MA\\perp OA$ và $C$ nằm trên đường thẳng $OA$; hệ thức lượng như bước 1."),
   ("Vậy $MA^2=MH\\cdot MO=ME\\cdot MC$.", None),
   ("Từ $MH\\cdot MO=ME\\cdot MC$ suy ra $\\dfrac{MH}{MC}=\\dfrac{ME}{MO}$. Xét $\\triangle MHE$ và $\\triangle MCO$: $\\widehat{HME}=\\widehat{CMO}$ (góc chung) nên $\\triangle MHE\\backsim\\triangle MCO$ (c.g.c), với $H\\leftrightarrow C$, $E\\leftrightarrow O$.", "$H$ nằm trên $MO$, $E$ nằm trên $MC$ nên hai góc tại $M$ là một."),
   ("Suy ra $\\widehat{MHE}=\\widehat{MCO}$ (góc tại $H$ tương ứng với góc tại $C$).", "góc tương ứng của hai tam giác đồng dạng.")],
  "Tiếp tuyến $MA$ + đường kính $AC$ ⇒ $MA^2=ME\\cdot MC$ (rất hay gặp)."),
"c": S("Vẽ hình ra sẽ thấy miền cần tính (tô xanh lá) gồm **hình quạt $OAB$** (giới hạn bởi $OA$, $OB$ và cung nhỏ $AB$) ghép với **tứ giác $OBIC$**. "
       "Cần biết góc $\\widehat{AOB}$ (tính từ $MA=R\\sqrt3$) và độ dài $IC$.",
  [("$\\tan\\widehat{AOM}=\\dfrac{MA}{OA}=\\dfrac{R\\sqrt3}{R}=\\sqrt3$ nên $\\widehat{AOM}=60^\\circ$.", "tỉ số lượng giác trong $\\triangle MAO$ vuông tại $A$."),
   ("$\\widehat{AOB}=2\\widehat{AOM}=120^\\circ$, suy ra $\\widehat{BOC}=180^\\circ-120^\\circ=60^\\circ$.", "$OM$ là tia phân giác của $\\widehat{AOB}$ (" + TT + "); $\\widehat{AOB}$ và $\\widehat{BOC}$ kề bù ($A, O, C$ thẳng hàng)."),
   ("$S_{\\text{quạt }OAB}=\\dfrac{\\pi R^2\\cdot120}{360}=\\dfrac{\\pi R^2}{3}$.", "công thức diện tích hình quạt $S=\\dfrac{\\pi R^2n}{360}$."),
   ("$IB$, $IC$ là hai tiếp tuyến của $(O)$ cắt nhau tại $I$, nên $OI$ là phân giác của $\\widehat{BOC}$: $\\widehat{COI}=30^\\circ$.", TT + " ($I$ nằm trên tiếp tuyến $MB$ và tiếp tuyến tại $C$)."),
   ("$\\triangle OCI$ vuông tại $C$: $IC=OC\\cdot\\tan30^\\circ=\\dfrac{R\\sqrt3}{3}$, nên $S_{OCI}=\\dfrac12\\cdot R\\cdot\\dfrac{R\\sqrt3}{3}=\\dfrac{R^2\\sqrt3}{6}$.", None),
   ("$\\triangle OBI=\\triangle OCI$ nên $S_{OBIC}=2S_{OCI}=\\dfrac{R^2\\sqrt3}{3}$.", "hai tam giác vuông có cạnh huyền $OI$ chung và $OB=OC$."),
   ("$S=\\dfrac{\\pi R^2}{3}+\\dfrac{R^2\\sqrt3}{3}=\\dfrac{(\\pi+\\sqrt3)R^2}{3}$.", "cộng hai phần ở bước 3 và bước 6.")],
  "Miền có cung tròn ⇒ tách thành hình quạt (có công thức) và các đa giác (tính bằng tam giác)."),
}

# ================= Đề 05 =================
C6[5] = {
"a": A_TT("E", "A", "B"),
"b": S("$OK^2=OD\\cdot OF$: tam giác $OKF$ **vuông tại $K$** (tiếp tuyến) và có đường cao $KD$. "
       "Để có $A, B, F$ thẳng hàng: ta biết $AB\\perp OE$ tại $H$; nếu chứng minh được **$FH\\perp OE$** thì $F$ phải nằm trên đường thẳng $AB$. "
       "Góc vuông $\\widehat{OHF}$ có được từ hai tam giác đồng dạng $OHF$ và $ODE$, mà tỉ số cạnh lấy từ $OH\\cdot OE=R^2=OD\\cdot OF$.",
  [("$\\triangle OKF$ vuông tại $K$, có $KD\\perp OF$. Do đó $OK^2=OD\\cdot OF$.", "$FK$ là tiếp tuyến tại $K$; $OD\\perp KC$ và $D$ nằm trên $OF$; " + HTL + "."),
   ("$\\triangle OAE$ vuông tại $A$, đường cao $AH$: $OA^2=OH\\cdot OE$.", TV + "; $AH\\perp OE$ (câu a)."),
   ("$OA=OK=R$ nên $OH\\cdot OE=OD\\cdot OF$, suy ra $\\dfrac{OH}{OD}=\\dfrac{OF}{OE}$.", None),
   ("Xét $\\triangle OHF$ và $\\triangle ODE$: $\\widehat{HOF}=\\widehat{DOE}$ (góc chung) và $\\dfrac{OH}{OD}=\\dfrac{OF}{OE}$, nên $\\triangle OHF\\backsim\\triangle ODE$ (c.g.c), với $H\\leftrightarrow D$, $F\\leftrightarrow E$.", "$H$ nằm trên $OE$, $F$ nằm trên $OD$ nên hai góc tại $O$ là một."),
   ("Suy ra $\\widehat{OHF}=\\widehat{ODE}=90^\\circ$, tức $FH\\perp OE$ tại $H$.", "$D$ nằm trên đường thẳng $EK$ và $OD\\perp EK$."),
   ("Cả $AB$ và $FH$ đều vuông góc với $OE$ tại $H$. Qua $H$ chỉ có một đường thẳng vuông góc với $OE$, nên $F$ nằm trên đường thẳng $AB$: $A, B, F$ thẳng hàng.", "tính duy nhất của đường vuông góc qua một điểm.")],
  "Chứng minh ba điểm thẳng hàng ⇒ chứng minh hai đường thẳng qua cùng một điểm và cùng vuông góc (hoặc cùng song song) với một đường."),
"c": S("**Tiếp tuyến $FC$:** chứng minh $\\widehat{OCF}=90^\\circ$ bằng hai tam giác bằng nhau $OKF$ và $OCF$. "
       "**Diện tích:** đường chéo $AF$ nằm trên đường thẳng $AB$, chia tứ giác $AEFK$ thành $\\triangle AEF$ và $\\triangle AKF$; chiều cao của chúng là $EH$ và $KB$ (đều vuông góc với $AB$).",
  [("$\\triangle OKC$ cân tại $O$ ($OK=OC=R$) có đường cao $OD$ nên $OD$ cũng là đường trung trực của $KC$. $F$ nằm trên $OD$ nên $FK=FC$.", "trong tam giác cân, đường cao từ đỉnh cũng là trung trực của đáy."),
   ("$\\triangle OKF=\\triangle OCF$ (c.c.c: $OK=OC$, $FK=FC$, $OF$ chung), nên $\\widehat{OCF}=\\widehat{OKF}=90^\\circ$. Vậy $FC\\perp OC$ tại $C$, $FC$ là tiếp tuyến của $(O)$.", "đường thẳng vuông góc với bán kính tại đầu mút nằm trên đường tròn là tiếp tuyến."),
   ("$AH=\\dfrac{AB}{2}=\\dfrac{R\\sqrt3}{2}$; $OH=\\sqrt{R^2-\\dfrac{3R^2}{4}}=\\dfrac R2$; $OE=\\dfrac{R^2}{OH}=2R$; vậy $EH=OE-OH=\\dfrac{3R}{2}$.", "$H$ là trung điểm $AB$; Pythagore trong $\\triangle OHA$; $OH\\cdot OE=R^2$ (câu b)."),
   ("$KB\\perp AB$ và $KB=\\sqrt{AK^2-AB^2}=\\sqrt{4R^2-3R^2}=R$.", NUA + " ($\\widehat{ABK}=90^\\circ$); Pythagore."),
   ("$\\sin\\widehat{KAB}=\\dfrac{KB}{AK}=\\dfrac R{2R}=\\dfrac12$ nên $\\widehat{KAF}=30^\\circ$. $\\triangle AKF$ vuông tại $K$ nên $AF=\\dfrac{AK}{\\cos30^\\circ}=\\dfrac{2R}{\\frac{\\sqrt3}{2}}=\\dfrac{4R\\sqrt3}{3}$.", "$FK$ là tiếp tuyến tại $K$ nên $FK\\perp AK$; $F$ nằm trên đường thẳng $AB$ (câu b)."),
   ("$S_{AEFK}=S_{AEF}+S_{AKF}=\\dfrac12AF\\cdot EH+\\dfrac12AF\\cdot KB=\\dfrac12\\cdot\\dfrac{4R\\sqrt3}{3}\\cdot\\left(\\dfrac{3R}{2}+R\\right)=\\dfrac{5\\sqrt3R^2}{3}$.", "$E$ và $K$ nằm ở hai phía của đường thẳng $AF$; $EH$, $KB$ là hai chiều cao hạ xuống $AF$.")],
  "Tứ giác có một đường chéo đã biết ⇒ diện tích = $\\dfrac12$ × đường chéo × (tổng hai khoảng cách từ hai đỉnh còn lại tới đường chéo)."),
}

# ================= Đề 06 =================
C6[6] = {
"a": S("$OA\\perp BC$: $OA$ là **trung trực** của $BC$. $AH\\cdot AO=AB^2$: dạng \"cạnh góc vuông$^2$ = hình chiếu × cạnh huyền\" trong $\\triangle ABO$ vuông tại $B$, đường cao $BH$.",
  [("$AB=AC$ và $OB=OC=R$, nên $OA$ là đường trung trực của $BC$: $OA\\perp BC$ tại $H$.", TT + "; $O$, $A$ cùng cách đều $B$, $C$."),
   ("$\\triangle ABO$ vuông tại $B$.", TV + "."),
   ("Trong $\\triangle ABO$ vuông tại $B$, đường cao $BH$: $AB^2=AH\\cdot AO$.", HTL + ".")],
  "Từ điểm ngoài kẻ hai tiếp tuyến ⇒ luôn có $AB^2=AH\\cdot AO$ và $OB^2=OH\\cdot OA$."),
"b": S("$\\widehat{CFO}$ cũng chính là $\\widehat{AFO}$ (vì $C$ nằm giữa $A$ và $F$). Hai góc $\\widehat{AFO}$ và $\\widehat{AHE}$ nằm trong $\\triangle AFO$ và $\\triangle AHE$ (tô màu), có **chung góc $A$**. "
       "Tỉ số cạnh: $AB^2$ vừa bằng $AH\\cdot AO$ (câu a), vừa bằng $AE\\cdot AF$ (trong $\\triangle ABF$ vuông tại $B$, đường cao $BE$).",
  [("$\\triangle ABF$ vuông tại $B$, có đường cao $BE$. Do đó $AB^2=AE\\cdot AF$.", "$AB\\perp OB$ và $F$ nằm trên đường thẳng $BO$; $BE\\perp AC$ và $F$ nằm trên $AC$; " + HTL + "."),
   ("Kết hợp câu a: $AH\\cdot AO=AE\\cdot AF$, suy ra $\\dfrac{AH}{AF}=\\dfrac{AE}{AO}$.", "cùng bằng $AB^2$."),
   ("Xét $\\triangle AHE$ và $\\triangle AFO$: $\\widehat{HAE}=\\widehat{FAO}$ (góc chung) và $\\dfrac{AH}{AF}=\\dfrac{AE}{AO}$, nên $\\triangle AHE\\backsim\\triangle AFO$ (c.g.c), với $H\\leftrightarrow F$, $E\\leftrightarrow O$.", "$H$ nằm trên $AO$, $E$ nằm trên $AF$."),
   ("Suy ra $\\widehat{AHE}=\\widehat{AFO}$ (góc tại $H$ tương ứng góc tại $F$).", None),
   ("$C$ nằm giữa $A$ và $F$ nên $\\widehat{AFO}=\\widehat{CFO}$. Vậy $\\widehat{CFO}=\\widehat{AHE}$.", "tia $FA$ và tia $FC$ trùng nhau.")],
  "Cùng một tiếp tuyến $AB$ ⇒ có thể viết $AB^2$ theo nhiều cách, rồi suy ra tam giác đồng dạng."),
"c": S("$AO$ là **tia phân giác** của $\\widehat{BAC}$, nên trong $\\triangle ABE$, $AK$ là phân giác: dùng **tính chất đường phân giác** $\\dfrac{EK}{BK}=\\dfrac{AE}{AB}$. "
       "Mà $\\triangle ABE$ vuông tại $E$ nên $\\dfrac{AE}{AB}=\\cos\\widehat{BAE}$. "
       "Diện tích $S_{ABC}=\\dfrac12AC\\cdot BE$; cần tính $AB$ theo $R$ nhờ $\\triangle ABO$ vuông tại $B$.",
  [("$AK$ là phân giác của $\\widehat{BAE}$ trong $\\triangle ABE$, nên $\\dfrac{EK}{BK}=\\dfrac{AE}{AB}$. Mà $EK=a\\cdot BK$, nên $\\dfrac{AE}{AB}=a$.", "$AO$ là tia phân giác của $\\widehat{BAC}$ (" + TT + "); tính chất đường phân giác của tam giác."),
   ("$\\cos\\widehat{BAE}=\\dfrac{AE}{AB}=a$, suy ra $\\sin\\widehat{BAE}=\\sqrt{1-a^2}$.", "$\\triangle ABE$ vuông tại $E$; $\\sin^2\\alpha+\\cos^2\\alpha=1$ và $\\sin>0$."),
   ("Đặt $AB=x$. Khi đó $AE=ax$, $BE=x\\sqrt{1-a^2}$. Từ $EK=a\\cdot BK$ và $EK+BK=BE$: $EK=\\dfrac{a}{1+a}BE=\\dfrac{ax\\sqrt{1-a^2}}{1+a}$.", "Pythagore trong $\\triangle ABE$; $K$ nằm giữa $B$ và $E$."),
   ("Trong $\\triangle AEK$ vuông tại $E$: $\\tan\\widehat{EAK}=\\dfrac{EK}{AE}=\\dfrac{\\sqrt{1-a^2}}{1+a}=\\sqrt{\\dfrac{1-a}{1+a}}$.", "$\\sqrt{1-a^2}=\\sqrt{1-a}\\cdot\\sqrt{1+a}$."),
   ("$\\widehat{BAO}=\\widehat{EAK}$. Trong $\\triangle ABO$ vuông tại $B$: $\\tan\\widehat{BAO}=\\dfrac{OB}{AB}=\\dfrac Rx$, nên $x=AB=R\\sqrt{\\dfrac{1+a}{1-a}}$.", "$AO$ là phân giác nên hai góc này bằng nhau."),
   ("$S_{ABC}=\\dfrac12AC\\cdot BE=\\dfrac12x\\cdot x\\sqrt{1-a^2}=\\dfrac12R^2\\cdot\\dfrac{1+a}{1-a}\\cdot\\sqrt{1-a}\\sqrt{1+a}=\\dfrac{R^2(1+a)}{2}\\sqrt{\\dfrac{1+a}{1-a}}$.", "$BE$ là đường cao ứng với cạnh $AC$ và $AC=AB=x$.")],
  "Có tia phân giác ⇒ nhớ tính chất $\\dfrac{\\text{đoạn kề cạnh này}}{\\text{đoạn kề cạnh kia}}=\\dfrac{\\text{cạnh này}}{\\text{cạnh kia}}$."),
}

for n, sols in C6.items():
    p = os.path.join(SRC, f"dp{n}.json")
    d = json.load(open(p, encoding="utf-8"))
    q = d["sections"][0]["questions"][-1]
    assert q["num"] == 6
    for part in q["parts"]:
        part["solution"] = sols[part["label"]]
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("dp", n, "ok")
