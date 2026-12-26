import json, math, re, html
R='/home/user/giasu/data/exams/json/'
E={n:json.load(open(f'{R}dp{n}.json'))['sections'][0]['questions'] for n in range(1,7)}
def q(n,num): return next(x for x in E[n] if x['num']==num)
def md(s):
    s=html.escape(s,quote=False)
    s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s)
    s=re.sub(r'(?<![\\*])\*([^*\n]+?)\*',r'<i>\1</i>',s)
    out=[]
    for para in s.split('\n\n'):
        lines=[l for l in para.split('\n') if l.strip()]
        txt=[];ul=[]
        def flush():
            if txt: out.append('<p>'+'<br>'.join(txt)+'</p>'); txt.clear()
            if ul: out.append('<ul>'+''.join(f'<li>{l}</li>' for l in ul)+'</ul>'); ul.clear()
        for l in lines:
            if l.startswith('- '):
                if txt: flush()
                ul.append(l[2:])
            else:
                if ul: flush()
                txt.append(l)
        flush()
    return ''.join(out)

# ---------- figures ----------
def fig6():
    d=2.3; S=95; ox,oy=150,135
    P=lambda x,y:(ox+S*x, oy-S*y)
    bx=1/d; by=math.sqrt(1-bx*bx)
    A=(d,0);B=(bx,by);C=(bx,-by);H=(bx,0);O=(0,0);D=(-bx,-by)
    # second intersection of line A->D with unit circle
    dx,dy=D[0]-A[0],D[1]-A[1]
    a=dx*dx+dy*dy;b=2*(A[0]*dx+A[1]*dy);c=A[0]**2+A[1]**2-1
    t1=(-b-math.sqrt(b*b-4*a*c))/(2*a); Ep=(A[0]+t1*dx,A[1]+t1*dy)
    def L(p,q,extra=''): 
        x1,y1=P(*p);x2,y2=P(*q);return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" {extra}/>'
    def lab(p,t,dx_,dy_):
        x,y=P(*p);return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.6" fill="#111"/><text x="{x+dx_:.1f}" y="{y+dy_:.1f}">{t}</text>'
    def right(v,u1,u2,s=0.09):
        # small square at v along unit dirs to u1,u2
        def un(p,q):
            l=math.hypot(q[0]-p[0],q[1]-p[1]);return ((q[0]-p[0])/l,(q[1]-p[1])/l)
        e1=un(v,u1);e2=un(v,u2)
        p1=(v[0]+s*e1[0],v[1]+s*e1[1]);p3=(v[0]+s*e2[0],v[1]+s*e2[1]);p2=(p1[0]+s*e2[0],p1[1]+s*e2[1])
        pts=' '.join(f'{P(*p)[0]:.1f},{P(*p)[1]:.1f}' for p in (p1,p2,p3))
        return f'<polyline points="{pts}" fill="none" stroke="#c2410c" stroke-width="1.2"/>'
    cx,cy=P(0,0)
    s=f'<svg viewBox="0 0 400 270" width="400" height="270" class="fig"><g stroke="#111" stroke-width="1.5" fill="none">'
    s+=f'<circle cx="{cx}" cy="{cy}" r="{S}"/>'
    s+=L(A,B)+L(A,C)+L(O,A)+L(B,C)+L(B,D,'stroke="#2563eb"')+L(A,D,'stroke="#2563eb"')+L(B,Ep,'stroke="#16a34a" stroke-dasharray="5 3"')+L(O,B,'stroke-dasharray="4 3"')+L(O,C,'stroke-dasharray="4 3"')
    s+='</g>'+right(B,A,O)+right(C,A,O)+right(H,A,B)+right(Ep,A,B)
    s+='<g font-family="Inter" font-style="italic" font-size="15" fill="#111">'
    s+=lab(A,'A',6,5)+lab(B,'B',-4,-8)+lab(C,'C',-4,19)+lab(O,'O',-16,4)+lab(H,'H',4,16)+lab(D,'D',-16,14)+lab(Ep,'E',4,16)
    s+='</g></svg>'
    return s
def fig4():
    return '''<svg viewBox="0 0 330 200" width="330" height="200" class="fig"><rect x="45" y="30" width="240" height="120" fill="#fde7c8" stroke="#92400e" stroke-width="1.6"/>
<circle cx="165" cy="90" r="60" fill="#fff" stroke="#111" stroke-width="1.6"/><line x1="165" y1="90" x2="225" y2="90" stroke="#111" stroke-dasharray="4 3"/><circle cx="165" cy="90" r="2.6"/>
<g font-family="Inter" font-size="14" fill="#111"><text x="180" y="84" font-style="italic">r = x/2</text>
<line x1="45" y1="170" x2="285" y2="170" stroke="#555"/><text x="140" y="190" font-style="italic">2x (cm)</text>
<line x1="25" y1="30" x2="25" y2="150" stroke="#555"/><text x="6" y="95" font-style="italic">x</text>
<text x="52" y="48" fill="#92400e" font-size="12">hoa văn</text></g></svg>'''
def tri(kind):
    # kind 1: one triangle; 2: same side (subtract); 3: opposite sides (add)
    g='<g font-family="Inter" font-style="italic" font-size="14" fill="#111">'
    if kind==1:
        body='<polygon points="30,150 210,150 210,40" fill="#e0f2fe" stroke="#111" stroke-width="1.5"/><polyline points="200,150 200,140 210,140" fill="none" stroke="#c2410c"/><path d="M62,150 A32,32 0 0 0 58,133" fill="none" stroke="#c2410c"/>'
        body+=g+'<text x="14" y="166">A</text><text x="214" y="166">H</text><text x="214" y="38">C</text><text x="68" y="146">α</text><text x="96" y="88">cạnh huyền</text><text x="216" y="100">đối</text><text x="110" y="168">kề</text></g>'
        t='Một tam giác vuông'
    elif kind==2:
        body='<polygon points="30,150 230,150 230,40" fill="#e0f2fe" stroke="#111" stroke-width="1.5"/><line x1="140" y1="150" x2="230" y2="40" stroke="#111" stroke-width="1.5"/><polyline points="220,150 220,140 230,140" fill="none" stroke="#c2410c"/>'
        body+=g+'<text x="14" y="166">B</text><text x="134" y="166">A</text><text x="234" y="166">H</text><text x="234" y="38">C</text><text x="80" y="184" font-style="normal" font-size="12">AB = BH − AH</text></g>'
        t='Hai tam giác cùng phía: trừ'
    else:
        body='<polygon points="20,150 240,150 150,40" fill="#e0f2fe" stroke="#111" stroke-width="1.5"/><line x1="150" y1="40" x2="150" y2="150" stroke="#111" stroke-dasharray="4 3"/><polyline points="150,140 160,140 160,150" fill="none" stroke="#c2410c"/>'
        body+=g+'<text x="6" y="166">A</text><text x="146" y="166">H</text><text x="244" y="166">B</text><text x="146" y="34">C</text><text x="80" y="184" font-style="normal" font-size="12">AB = AH + HB</text></g>'
        t='Hai tam giác khác phía: cộng'
    return f'<figure><svg viewBox="0 0 260 190" width="215" height="157">{body}</svg><figcaption>{t}</figcaption></figure>'

def ex_q(n,num,parts=None,title=None):
    x=q(n,num); h=f'<div class="ex"><div class="exh">{title or f"Ví dụ mẫu (Đề 0{n}, Câu {num})"}</div><p class="stem">{md(x["stem"])}</p>'
    if x['parts']:
        for p in x['parts']:
            if parts and p['label'] not in parts: continue
            h+=f'<p class="pt"><b>{p["label"]})</b> {md(p["text"])[3:-4]}</p><div class="sol">{md(p["solution"])}</div>'
    else: h+=f'<div class="sol">{md(x["solution"])}</div>'
    return h+'</div>'
def ex_part(n,num,lab,title):
    x=q(n,num); p=next(p for p in x['parts'] if p['label']==lab)
    return f'<div class="ex"><div class="exh">{title}</div><p class="stem">{md(p["text"])[3:-4]}</p><div class="sol">{md(p["solution"])}</div></div>'
def practice(items):
    h='<div class="prac"><div class="prh">✏️ Tự luyện (lấy từ các đề còn lại)</div><ol>'
    for t,a in items: h+=f'<li>{t}'+(f' <span class="ans">Đáp số: {a}</span>' if a else '')+'</li>'
    return h+'</ol></div>'
def strip(s): return md(s)[3:-4]
def box(cls,title,body): return f'<div class="box {cls}"><div class="bh">{title}</div>{md(body)}</div>'

H=open('/tmp/guide/content.py').read()
exec(H)
