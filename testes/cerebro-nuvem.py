# Cérebro HR com a nuvem imitada: contagem dos bancos sem abrir documento, parte sem permissão, API com erro, API fora e sem internet.
import asyncio, json, sys, time
from playwright.async_api import async_playwright
ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok ' if c else 'ERRO', n, x if not c else '')
FS = """
const D={hrsm:{config:{admins:['h@x.com'],diasAviso:5}},hrsm_clientes:{c1:{empresa:'Loja <b>Um</b>',nome:'Rita Lima',whatsapp:'74999990001',status:'ativo',inicio:'2099-01',plano:{valor:50,dia:5},links:[{nome:'Site',url:'https://caiu.exemplo/'}]},c2:{empresa:'Loja Dois',status:'ativo',sistema:'Marmoraria',plano:{valor:0}}},hrsm_cobrancas:{},licencas:{},barbearias:{b1:{nome:'Barbearia Um'}},mercadinhos:{m1:{nome:'Mercado Um'}},estudios:{e1:{nome:'Studio Um'}},marmorarias:{},atelies:{},convites:{},envios:{},hrsm_pedidos:{}};
const F={}, sn=c=>{const d=Object.entries(D[c]||{}).map(([id,v])=>({id,data:()=>v}));return{docs:d,empty:!d.length,metadata:{fromCache:false},docChanges:()=>d}};window.__docs=[];window.__sets=[];window.__conta=[];
export const initializeFirestore=()=>F,getFirestore=()=>F,memoryLocalCache=()=>0,persistentLocalCache=()=>0,persistentMultipleTabManager=()=>0,terminate=async()=>{};
export const collection=(f,p)=>({p,w:[]}),query=(r,...w)=>({p:r.p,w}),where=(...a)=>a,doc=(f,c,i)=>({c,i});
export const onSnapshot=(q,o,cb)=>{setTimeout(()=>cb(sn(q.p)),20);return()=>{}},getDocs=async q=>{__docs.push(q.p);return sn(q.p)},getDocsFromServer=async q=>sn(q.p);
export const getDoc=async r=>{const v=(D[r.c]||{})[r.i];return{id:r.i,exists:()=>!!v,data:()=>v,metadata:{fromCache:false}}},setDoc=async(r,d)=>{__sets.push([r.i,d])},deleteDoc=async()=>{},writeBatch=()=>({set(){},delete(){},commit:async()=>{}}),increment=n=>n;
export const getCountFromServer=async q=>{__conta.push([q.p,q.w]);if(q.p.endsWith('/estoque_movs'))throw Object.assign(new Error('x'),{code:'permission-denied'});return{data:()=>({count:q.w.length?3:100})}};
"""
AU = "export const getAuth=()=>({currentUser:{getIdToken:async()=>'t'}}),getRedirectResult=async()=>{},onAuthStateChanged=(a,cb)=>setTimeout(()=>cb({uid:'u',email:'h@x.com',displayName:'Hangel'}),20),signOut=async()=>{};export class GoogleAuthProvider{}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 390, 'height': 844}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:300]))
        uso = {'falta': 1}; perg = []; ia = {'cai': 0}
        async def rota(r):
            u = r.request.url; js = lambda t: r.fulfill(status=200, content_type='text/javascript', headers={'access-control-allow-origin': '*'}, body=t)
            if 'localhost' in u: return await r.continue_()
            if 'firebase-firestore' in u: return await js(FS)
            if 'firebase-auth' in u: return await js(AU)
            if 'firebase-app' in u: return await js('export const initializeApp=()=>({}),getApp=()=>({})')
            if 'caiu.exemplo' in u: return await r.abort()
            if 'carteira' in u: return await r.fulfill(status=500, headers={'access-control-allow-origin': '*'}, body='{}')
            if '/admin/painel' in u: return await r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps({'lojas': [{'loja': 'bar-um', 'nome': 'Loja <b>Um</b>', 'pausada': False, 'd': [4] * 7 + [0] * 7, 'total': {'vendas': 28, 'pedidos': 9}}, {'loja': 'bar-dois', 'nome': 'Bar Dois', 'pausada': True, 'd': [9] * 7 + [0] * 7, 'total': {'vendas': 63}}]}))
            if '/hr/pergunta' in u:
                if r.request.method == 'POST': perg.append(json.loads(r.request.post_data))
                if ia['cai']: return await r.fulfill(status=502, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body='{"erro":"x"}')
                return await r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps({'texto': 'Chame a <i>Loja</i> primeiro.', 'lente': 'lojas', 'ids': ['c:c1', 'c:inventado'], 'sugestoes': ['E a segunda?']}))
            if '/hr/uso' in u: return await r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps(uso))
            await r.fulfill(status=200, headers={'access-control-allow-origin': '*'}, content_type='application/json', body='{}')
        await c.route('**/*', rota); await g.goto('http://localhost:8765/painel/index.html'); await g.wait_for_selector('.cb-en'); await g.wait_for_timeout(1500)
        await g.evaluate('__docs.length=0'); await g.locator('.cb-en').click(); await g.wait_for_timeout(2500); t = await g.inner_text('#cerebro')
        ok('leu os bancos', 'Bancos lidos agora' in t, t[:200]); ok('avisa que faltou uma parte', 'uma parte não carregou' in t)
        docs = await g.evaluate('__docs'); ok('não abriu documento de cliente', not [d for d in docs if '/' in d], docs)
        n = await g.evaluate('__conta'); w = [x for x in n if x[1]]; ok('14 dias por loja', len(w) == 42, len(w)); ok('filtro do dia', w[0][1][0][1] == '>=' and w[0][1][1][1] == '<', w[0])
        ok('soma por semana', '21 agendamentos em 7 dias' in t and '21 vendas em 7 dias' in t, t); ok('Pedido Certo na conta', 'Bar Dois' in t and '0 vendas em 7 dias' in t and '291' in t, t[-1500:]); ok('loja pausada não vira alerta', 'Bar Dois parou' not in t); x = await g.inner_text('#cbHud'); ok('hoje somado', '9' in x.split(), x)
        ok('endereço fora', 'Loja <b>Um</b>: Site não respondeu' in t); ok('API com erro 500 aparece fora', 'Carteira do Google não respondeu' in t); await g.locator('[data-k=conexoes]').click(); await g.wait_for_timeout(300); x = await g.inner_text('#cbHud'); ok('conexões: 4 no ar, 2 fora', x.split()[2] == '4' and x.split()[4] == '2', x); await g.locator('[data-k=lojas]').click()
        ok('de graça numa linha só', 'De graça: 1 cliente' in t and 'Marmoraria' not in t.split('MENSALIDADE POR SISTEMA')[1].split('BANCOS')[0]); w = await g.evaluate("[...document.querySelectorAll('#cbBanco .cb-b u')].map(u=>parseFloat(u.style.width))"); ok('barra é parte do total', w and max(w) < 60 and sum(w) <= 101 and '% dos registros' in t, w)
        ok('sem chave ensina a ligar', 'Falta ligar a leitura' in t); await g.locator('[data-act=cbLigaUso]').click(); await g.wait_for_timeout(400); ok('passo a passo', 'USO_CONTA' in await g.inner_text('#sheet')); await g.locator('#sheet .ib').first.click(); await g.wait_for_timeout(400)
        uso.clear(); H = int(time.time() * 1000); uso.update({'em': H, 'zero': H - 5e7, 'volta': H + 3e7, 'lim': {'l': 50000, 'g': 20000, 'x': 20000, 'b': 1073741824}, 'hoje': {'l': 41500, 'g': 20100, 'x': 0, 'b': 5e7}, 'dias': [{'d': '2026-12-25', 'l': 900, 'g': 10, 'x': 1}]})
        await g.locator('[data-act=cbLer]').click(); await g.wait_for_timeout(1500); t = await g.inner_text('#cerebro'); ok('mostra 83% e 100%', '83%' in t and '100%' in t and '0%' in t and 'Passou' in t, t[-900:]); ok('vira aviso no topo', 'Leituras do banco em 83%' in t and 'Gravações do banco em 100%' in t); await g.fill('#cbP', 'quem eu chamo primeiro?'); await g.press('#cbP', 'Enter'); await g.wait_for_timeout(1500); t = await g.locator('#cbTh .ce').last.inner_text(); ok('IA responde, sem HTML', 'Chame a <i>Loja</i> primeiro.' in t, t)
        ok('voa até a loja e ignora id inventado', await g.inner_text('.cb-fi header b') == 'Loja <b>Um</b>' and await g.locator('.cb-li button').count() == 1); ok('sugestão da IA', 'E a segunda?' in await g.inner_text('#cbSu')); D = perg[-1]['dados']; ok('vai só loja e número', 'Loja <b>Um</b>' in D and 'uso 7 dias 0' in D and not any(x in D for x in ('Rita', 'Lima', '99990001', 'h@x.com')), D[:600]); ok('cabe', len(D) < 13600)
        ia['cai'] = 1; await g.fill('#cbP', 'quanto do banco estamos usando?'); await g.press('#cbP', 'Enter'); await g.wait_for_timeout(1500); ok('IA fora: responde pelas regras', 'leituras em 83%' in await g.locator('#cbTh .ce').last.inner_text()); await g.evaluate("document.querySelector('.cb-pl.com .cb-fi [aria-label=Fechar]')?.click()")
        await g.evaluate("location.hash='#cerebro'"); await g.wait_for_timeout(300); ok('o aviso abre no Cérebro', await g.locator('#cerebro').count() == 1)
        await g.evaluate("window.__z=[];window.open=u=>{u&&__z.push(u)}"); ln = g.locator('.cb-av:has-text("Loja <b>Um</b> parou de usar")'); ok('avisa quem parou', await ln.count() == 1); await ln.locator('button').click(); await g.wait_for_timeout(400); x = await g.input_value('#cbM'); ok('mensagem pronta', 'Oi, Rita!' in x and 'ficou parado' in x, x)
        await g.locator('[data-act=cbManda]').click(); await g.wait_for_timeout(500); z = await g.evaluate('__z'); ok('abre o WhatsApp certo', len(z) == 1 and '5574999990001' in z[0], z); ok('anota que chamou', any(a[0] == 'c1' and 'esfriou' in a[1] for a in await g.evaluate('__sets')), await g.evaluate('__sets'))
        m = await g.evaluate('__conta.length'); await g.evaluate("[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v==='inicio').click()"); await g.wait_for_timeout(300); await g.locator('.cb-en').click(); await g.wait_for_timeout(800); ok('não lê de novo antes de 10 min', await g.evaluate('__conta.length') == m)
        await c.set_offline(True); await g.wait_for_timeout(300); await g.locator('[data-act=cbLer]').click(); await g.wait_for_timeout(500); ok('sem internet guarda o último', '21 agendamentos' in await g.inner_text('#cerebro')); ok('sem erro', not er, er); await b.close()
asyncio.run(main()); print('problemas:', ruim); sys.exit(bool(ruim))
