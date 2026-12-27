# Monta /home/claude/bv com o sistema da Armazém transformado em Olimpo Store (só para filmar) e os scripts do vídeo.
# uso: prepara.py <print do Instagram>
import sys,os,shutil,re,subprocess,numpy as np,cv2
R='/home/claude/hrsmart';B='/home/claude/bv';H=B+'/hr';AQ=os.path.dirname(os.path.abspath(__file__))
for d in('armazem','kit'):
    shutil.rmtree(f'{H}/{d}',ignore_errors=True);shutil.copytree(f'{R}/{d}',f'{H}/{d}')
os.makedirs(H+'/site/img',exist_ok=True);shutil.copy(R+'/site/img/icon-192.png',H+'/site/img/');os.makedirs(H+'/midia',exist_ok=True);shutil.copy(R+'/midia/roteiro-olimpo-1.json',H+'/midia/')
IMG=H+'/armazem/img/'
# logo: tira o fundo preto do arquivo do link da bio
g=cv2.imread(AQ+'/logo-bio.jpg').astype(np.float32);yy,xx=np.mgrid[:400,:400];g[(xx-200)**2+(yy-200)**2>195**2]=0
g=cv2.resize(g[136:284,10:390],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC).clip(0,255);mx=g.max(2)
# base de cor sem o escurecido da borda
al=np.clip((mx-60)/75,0,1);solid=(mx>150).astype(np.float32)[...,None];w=cv2.GaussianBlur(solid,(0,0),5)[...,None]+1e-3;cor=cv2.GaussianBlur(g*solid,(0,0),5)/w
cor=np.where(solid>0,g*.5+cor*.5,cor)
rgba=np.dstack([cor.clip(0,255),al*255]).astype(np.uint8);cv2.imwrite(IMG+'logo.png',rgba);col=rgba[:,:520];cv2.imwrite(IMG+'coluna.png',col)
def icone(n,fr=.62):
    c=np.zeros((n,n,3),np.float32);h=int(n*fr);k=cv2.resize(col,(int(col.shape[1]*h/col.shape[0]),h),interpolation=cv2.INTER_AREA).astype(np.float32);y=(n-h)//2;x=(n-k.shape[1])//2;a=k[...,3:]/255;c[:]=(12,11,11);c[y:y+h,x:x+k.shape[1]]=c[y:y+h,x:x+k.shape[1]]*(1-a)+k[...,:3]*a;return c.astype(np.uint8)
for r,_,fs in os.walk(H+'/armazem'):
    for f in fs:
        if f in('icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'):cv2.imwrite(f'{r}/{f}',icone(512 if '512' in f else 192))
# fotos deles, tiradas do print (sem o ícone do Instagram por cima)
pr=cv2.imread(sys.argv[1]);assert pr.shape[1]==1189
def foto(x,ic):
    t=pr[2117:2527,x:x+392].copy();m=np.zeros(t.shape[:2],np.uint8);m[14:82,ic:ic+66]=255;return cv2.inpaint(t,m,9,cv2.INPAINT_TELEA)
A=foto(0,310);C=foto(797,310)
def sv(n,im):
    h,w=im.shape[:2];tw=min(w,int(h*776/880));x=(w-tw)//2;im=im[:,x:x+tw];im=cv2.resize(im,(776,880),interpolation=cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(im,(0,0),2.2);cv2.imwrite(f'{IMG}{n}.jpg',cv2.addWeighted(im,1.5,b,-.5,0),[1,92])
sv('look1',A[:, 20:]);sv('look2',C[:,10:380]);sv('camiseta',A[95:362,110:360]);sv('polo',C[140:395,0:222]);sv('bermuda',C[165:410,140:368])
for f in os.listdir(IMG):
    if f.startswith('polo-'):os.remove(IMG+f)
# fundo do palco
y,x=np.mgrid[:960,:540].astype(np.float32);l=np.exp(-(((x-270)/330)**2+((y-330)/360)**2));f=np.dstack([12+l*18,14+l*62,16+l*92]);f=f+np.random.default_rng(1).normal(0,1.2,f.shape[:2])[...,None]
cv2.imwrite(B+'/fundo.jpg',cv2.resize(f.clip(0,255).astype(np.uint8),(1080,1920)),[1,92])
# textos e marca
def troca(p,*x):
    s=open(p).read()
    for a,b in x:
        assert a in s,(p,a[:80]);s=s.replace(a,b)
    open(p,'w').write(s)
for r,_,fs in os.walk(H+'/armazem'):
    for f in fs:
        if f.endswith(('.js','.html','.css','.json')):
            p=f'{r}/{f}';s=open(p).read();n=s.replace('da Armazém da Grife','da Olimpo Store').replace('Armazém da Grife','Olimpo Store').replace('ARMAZÉM DA GRIFE','OLIMPO STORE').replace('armazemdagrife.demo','olimpostore.demo').replace('armazemdagrife01','olimpostore_srn').replace('5574999951676','5589900000000')
            n=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',n).replace('#8a8a8a','#c8930f')
            if n!=s:open(p,'w').write(n)
D=H+'/armazem/'
for q in('loja','painel'):troca(D+q+'/config.js',("brandTop: 'ARMAZÉM', brandBottom: 'da Grife', monogram: 'AG'","brandTop: 'OLIMPO', brandBottom: 'Store', monogram: 'OS'"),("'Roupas, calçados e acessórios'","'Camisas, bermudas e calçados'"),("heroLine1: 'O melhor da', heroLine2: 'moda masculina'","heroLine1: 'Seu próximo look', heroLine2: 'está aqui'"),(' Peça pelo WhatsApp e receba em qualquer lugar do Brasil.',' Peça pelo WhatsApp e retire na loja, em São Raimundo Nonato.'),("'Enviamos para todo o Brasil'","'São Raimundo Nonato, PI'"))
s=open(D+'loja/identidade.js').read();s=re.sub(r'const HATG=`.*?`;','const HATG=`<image class="hat-g" href="../img/coluna.png" x="412" y="195" width="356" height="340"/>`;',s,flags=re.S);s=s.replace('[6,3,1].map(n=>`<img src="../img/polo-${n}.jpg"','["bermuda","camiseta","look2"].map(n=>`<img src="../img/${n}.jpg"');open(D+'loja/identidade.js','w').write(s)
s=open(D+'loja/index.html').read();s=re.sub(r'<svg class="ag-full".*?</svg>','<img class="ag-full" src="../img/logo.png" alt="">',s,flags=re.S);open(D+'loja/index.html','w').write(s)
CAM="M150 62 178 52Q200 70 222 52L250 62 330 135 292 178 266 156V440H134V156L108 178 70 135Z"
s=open(D+'demo/seed.js').read()
def t(a,b):
    global s
    assert a in s,a[:80];s=s.replace(a,b)
t('`../img/polo-${n}.jpg`','`../img/${n}.jpg`')
t("  if (t === 'cinto')","""  if (t === 'polo' || t === 'listra') g = `<path d="%s" fill="${c}" stroke="#0003" stroke-width="3" stroke-linejoin="round"/>` + (t === 'listra' ? '<path d="M135 215H265M135 255H265M135 295H265M135 335H265M135 375H265M135 412H265" stroke="#f3efe6" stroke-width="9"/>' : '') + '<path d="M178 52 152 64 186 112 200 84 214 112 248 64 222 52Q200 70 178 52Z" fill="#0002" stroke="#0004" stroke-width="3" stroke-linejoin="round"/><path d="M200 84V150" stroke="#0005" stroke-width="3"/><circle cx="200" cy="112" r="3.5" fill="#fff9"/><circle cx="200" cy="134" r="3.5" fill="#fff9"/><path d="M84 122 118 168M316 122 282 168" stroke="#0003" stroke-width="3"/>';
  if (t === 'cinto')"""%CAM)
a=s.index("  ['adg01'");b=s.index("  ['adg07'")
s=s[:a]+"""  ['adg01', 'Camisa Polo Meio Zíper', [PH('polo')], 139.9, 129.9, 62, 'Camisas', PMG, 'Verde-escuro, Preto, Off-white, Vinho', { featured: true, badge: 'Novo', d: 'Camisa polo de malha encorpada com fechamento em meio zíper. Vai bem com bermuda ou jeans.' }],
  ['adg02', 'Camiseta Malha Premium', [PH('camiseta')], 119.9, 109.9, 52, 'Camisetas', PMG, 'Off-white, Preto, Branco, Marrom, Azul-royal', { featured: true, d: 'Camiseta de malha encorpada e caimento reto.' }],
  ['adg03', 'Conjunto Camiseta e Calça', [PH('look1')], 139.9, 129.9, 60, 'Conjuntos', PMG, 'Off-white, Preto, Marrom, Branco', { featured: true, d: 'Conjunto de camiseta e calça com cordão.' }],
  ['adg04', 'Bermuda Elástico e Cordão', [PH('bermuda')], 159.9, 149.9, 72, 'Bermudas', PMG, 'Azul-marinho, Grafite, Preto', { featured: true, badge: 'Novo', d: 'Bermuda com elástico na cintura e cordão de ajuste.' }],
  ['adg05', 'Camisa Polo Listrada', [desenho('listra', '#4e3527')], 159.9, 149.9, 74, 'Camisas', PMG, 'Marrom, Cinza, Azul-marinho', { sale: 139.9, d: 'Camisa polo listrada com gola encorpada.' }],
  ['adg06', 'Camisa Polo Lisa', [desenho('polo', '#5a3d2b')], 149.9, 139.9, 68, 'Camisas', PMG, 'Branco, Marrom, Verde-claro, Preto', { featured: true, d: 'Camisa polo lisa de dois botões.' }],
"""+s[b:]
t("it('adg04', 'M', 'Off-white')","it('adg04', 'M', 'Azul-marinho')");t("['Polos', 'Camisetas', 'Calças', 'Bermudas', 'Calçados', 'Acessórios']","['Camisas', 'Camisetas', 'Bermudas', 'Conjuntos', 'Calças', 'Calçados', 'Acessórios']");t('Polo Piquet Lisa','Camisa Polo Piquet');t("'Enviamos para todo o Brasil'","''")
t("['tenis'","['tenis'") if "['tenis'" in s else None
open(D+'demo/seed.js','w').write(s)
open(D+'demo/armazem.css','a').write('''
.ag-loja .bc-h-logo{width:40px!important;height:38px!important}.hat-g{transform-box:fill-box}
html body.ag-loja .lhero{background:radial-gradient(120% 90% at 80% 100%,#4a3608,#0e0d0b 62%)!important}.ag-leque img{border-color:#d4a017!important}html body.ag-loja .lhero h2 em{color:#e9b929!important;font-style:normal}
''')
# scripts do vídeo
V=R+'/midia/video-armazem/'
for f in('filma.py','som.py','partes.py','corta.py','palco.html'):shutil.copy(V+f,B+'/')
troca(B+'/corta.py',('roteiro-armazem-2','roteiro-olimpo-1'))
f=open(B+'/filma.py').read()
def r(a,b):
    global f
    assert a in f,a[:80];f=f.replace(a,b)
r("name:'Polo Tricot Canelada'","name:'Bermuda Elástico e Cordão'");r("size:'M',color:'Off-white'","size:'M',color:'Azul-marinho'");r("t('Off-white');t('M')","t('Azul-marinho');t('M')")
r("^\\\\s*Vinho\\\\s*$","^\\\\s*Off-white\\\\s*$");r("barcodes['M|Vinho']","barcodes['M|Off-white']");r("'abre site peca avise pede chega avalia vende divide cupom orca troca rede nota etiq preco estoque carne papel niver placa caixa lucro gente liga fim'","'abre site peca pede chega vende cupom troca rede nota estoque carne lucro fim'")
r("tit='A loja aberta o dia inteiro'","tit='O link da bio vira loja'");open(B+'/filma.py','w').write(f)
p=open(B+'/palco.html').read()
p=re.sub(r'<svg viewBox="412 195 356 340" style="([^"]*)">.*?</svg>',r'<svg viewBox="0 0 100 100" style="\1"><image href="hr/armazem/img/coluna.png" width="100" height="100"/></svg>',p,flags=re.S)
p=re.sub(r'<svg viewBox="20 195 1115 710" style="width:820px.*?</svg>','<img src="hr/armazem/img/logo.png" style="width:900px;display:block;margin:90px auto 0;filter:drop-shadow(0 14px 22px #000c)">',p,flags=re.S)
p=re.sub(r'<svg viewBox="20 195 1115 710" style="width:700px.*?</svg>','<img src="hr/armazem/img/logo.png" style="width:760px;display:block;margin:70px auto 0;filter:drop-shadow(0 14px 22px #000c)">',p,flags=re.S)
for a,b in(('polo-6','bermuda'),('polo-3','camiseta'),('polo-1','look2')):p=p.replace(f'img/{a}.jpg',f'img/{b}.jpg')
p=p.replace('hrsmart.app.br/armazem','hrsmart.app.br').replace('border:7px solid #f1f1f1','border:7px solid #e3b023').replace('#nav b.on{background:#f1f1f1','#nav b.on{background:#efbd2e').replace('#fff7,transparent','#efbd2e77,transparent').replace('height:8px;background:#fff','height:8px;background:#efbd2e').replace('border-radius:99px;background:#fff;color:#111','border-radius:99px;background:#efbd2e;color:#111').replace('#leg i{color:#fff}','#leg i{color:#ffd048}').replace('0 0 0 3px #6d6d70','0 0 0 3px #a37a14').replace('Dados de exemplo<','Demonstração: preços, clientes e vendas de exemplo<')
open(B+'/palco.html','w').write(p)
# cupom: símbolo da Olimpo em preto; telefones de exemplo com DDD do Piauí
import base64
a=col[...,3];h=128;k=cv2.resize(a,(int(a.shape[1]*h/a.shape[0]),h),interpolation=cv2.INTER_AREA);q=np.full((h,h),255,np.uint8);x=(h-k.shape[1])//2;q[:,x:x+k.shape[1]]=np.where(k>120,0,255) if x>=0 else q
b64=base64.b64encode(cv2.imencode('.png',q)[1]).decode();s=open(D+'painel/codigos.js').read();s,n=re.subn(r'(class="sm-logo" alt="" src="data:image/png;base64,)[^"]+',lambda m:m.group(1)+b64,s);assert n==1;open(D+'painel/codigos.js','w').write(s)
s=open(D+'demo/seed.js').read().replace("'7490000000'","'8990000000'").replace("'7490000000","'8990000000");open(D+'demo/seed.js','w').write(s)
f=open(B+'/filma.py').read().replace("'74900000099'","'89900000099'").replace("'74 90000","'89 90000");open(B+'/filma.py','w').write(f)
for p in('index.html','img/logo.svg','loja/icon.svg','painel/icon.svg'):os.remove(D+p)
# versão calma (até 1 min 29 s): mais cenas e respiro igual em todas para chegar em 88,6 s
f=open(B+'/filma.py').read()
r("'abre site peca pede chega vende cupom troca rede nota estoque carne lucro fim'","'abre site peca pede chega vende divide cupom orca troca rede nota etiq estoque carne niver placa caixa lucro gente mais fim'")
r("C.update(N)","C.update(N);C['mais']=dict(cap=None,tit='E ainda tem')")
r("'fim':197}","'fim':197,'mais':170}")
r("/Quadriculada/","/Meio Z/");r("('adg04','M|Off-white')","('adg04','M|Azul-marinho')")
r("    c['x']={'fim':1.1}.get(k,.1)","    c['x']=.1+(.8 if k=='fim' else 0)")
r("INI=.06;","INI=.06;TOT=88.6;sobra=TOT-sum(sf.info(f'vz/{k}.wav').duration+INI+C[k]['x'] for k in C);print('respiro por cena',round(sobra/len(C),2));assert sobra>0\nfor k in C:C[k]['x']+=min(.45,sobra/len(C))\n")
open(B+'/filma.py','w').write(f)
IT=['Avise-me quando chegar','Avaliações dos clientes','Preço pela margem','Promissória e boleto','Cartão digital no balcão','Ligue só o que usar']
troca(B+'/palco.html',("// legenda em pedaços curtos","if(0);window.MAIS="+repr(IT)+"""
const _m=window.monta;window.monta=async o=>{await _m(o);if(o.k==='mais')$('#mar').innerHTML='<div style="position:absolute;left:110px;right:110px;top:430px;display:grid;gap:30px">'+MAIS.map(x=>`<div class=it style="display:flex;align-items:center;gap:34px;padding:34px 40px;border-radius:36px;background:#201a10;border:3px solid #a37a14;font-size:52px;font-weight:700"><svg viewBox="0 0 24 24" style="width:64px;height:64px;flex:none"><circle cx="12" cy="12" r="12" fill="#efbd2e"/><path d="M6.5 12.5l3.6 3.6 7.4-7.8" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${x}</div>`).join('')+'</div>'};
// legenda em pedaços curtos"""),(" const q=window.toque;if(q){"," if(C.k==='mais'){$('#mar').style.opacity=1-sai;const v=PED.flat(),ws=[/^avise/i,/^avalia/i,/^pre/i,/^boleto/i,/^cart/i,/^liga/i].map(r=>(v.find(w=>r.test(w[2]))||[0])[0]);document.querySelectorAll('.it').forEach((e,i)=>{const k=E((t-ws[i]+.12)/.45);e.style.opacity=k;e.style.transform=`translateX(${(1-k)*(i%2?160:-160)}px)`})}\n const q=window.toque;if(q){"))
troca(B+'/partes.py',('MAX=58','MAX=90'));troca(B+'/corta.py',('MAX=.07','MAX=.1'))
troca(B+'/filma.py',('carne niver placa caixa','carne niver caixa'))
troca(B+'/palco.html',('T*(150+i*46)','T*(60+i*20)'),('ent=EL(t/.62)','ent=EL(t/.8)'));troca(B+'/som.py',('B=60/122','B=60/108'))
