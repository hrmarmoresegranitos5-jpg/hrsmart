"""Demonstração Armazém da Grife: pedido do site chega no painel, venda baixa o estoque, carnê, apresentação e abrir sem internet.
Rodar na raiz: python3 -m http.server 8123 &  python3 testes/armazem.py"""
from playwright.sync_api import sync_playwright
U = 'http://localhost:8123/armazem/'
ok = lambda n, v: print('ok ' if v else 'FALHOU', n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for vp in ({'width': 390, 'height': 844}, {'width': 1366, 'height': 768}):
        c = b.new_context(viewport=vp); erros = []; c.on('weberror', lambda e: erros.append(str(e.error)[:200]))
        pn = c.new_page(); pn.goto(U + 'painel/?tab=pedidos'); pn.wait_for_timeout(3500)
        q = lambda k: pn.evaluate("k=>{const d=JSON.parse(localStorage['adg-demo']).d;return eval(k)}", k)
        lj = c.new_page(); lj.goto(U + 'loja/'); lj.wait_for_timeout(4500); lj.evaluate("document.querySelector('.aviso-dados button')?.click()")
        lj.evaluate("document.querySelector('#products .product[data-id=adg04]').click()"); lj.wait_for_timeout(900)
        lj.evaluate("""()=>{const t=x=>[...document.querySelectorAll('#productDetailContent button')].find(b=>b.textContent.trim()===x&&!b.disabled)?.click();t('Off-white');t('M')}"""); lj.wait_for_timeout(500)
        lj.evaluate("()=>{[...document.querySelectorAll('#productDetailContent button')].find(b=>/Adicionar|Sacola/i.test(b.textContent)&&b.offsetParent)?.click()}"); lj.wait_for_timeout(900)
        if not lj.evaluate("document.querySelector('#cartModal').classList.contains('open')"): lj.evaluate("document.querySelector('#openCart').click()")
        lj.wait_for_timeout(500); lj.evaluate("""()=>{const s=(i,v)=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};s('customerName','Teste Pedido');s('customerPhone','74900000099');document.querySelector('[name=payMethod][value=Pix]').click();const p=document.getElementById('privacyOk');p.checked=true;document.getElementById('checkout').requestSubmit()}""")
        lj.wait_for_timeout(1500); pn.wait_for_timeout(800)
        ok('pedido do site aparece no painel aberto', 'Teste Pedido' in pn.inner_text('#adminOrders'))
        e0 = q("d.products.adg02.variants['M|Preto']"); n0 = q("d.settings.contadores.venda")
        def vende(forma, cliente=False):
            pn.evaluate("document.querySelector('[data-tab=vender]').click()"); pn.wait_for_timeout(600)
            pn.fill('#vdScan', q("d.products.adg02.barcodes['M|Preto']")); pn.press('#vdScan', 'Enter'); pn.wait_for_timeout(900)
            if cliente: pn.evaluate("document.getElementById('vdCliBtn').click()"); pn.wait_for_timeout(700); pn.get_by_text('João Pedro').last.click(); pn.wait_for_timeout(900)
            pn.evaluate("""f=>{const o=document.getElementById('vdCupomOn');if(o?.checked)o.click();document.querySelector(`#vdFormas [data-f="${f}"]`).click()}""", forma); pn.wait_for_timeout(500)
            pn.evaluate("document.getElementById('vdFim').click()"); pn.wait_for_timeout(2000)
        vende('credito'); ok('venda no crédito baixa o estoque', q("d.products.adg02.variants['M|Preto']") == e0 - 1)
        ok('número da venda em sequência', q("d.settings.contadores.venda") == n0 + 1)
        k0 = q("Object.keys(d.carnes).length"); vende('carne', True); ok('venda no carnê cria as parcelas', q("Object.keys(d.carnes).length") == k0 + 1)
        pn.keyboard.press('Escape'); pn.reload(); pn.wait_for_timeout(3000)
        for pg, n in ((pn, 24), (lj, 6)):
            if pg is lj: lj.reload(); lj.wait_for_timeout(5000)
            pg.click('[data-ag-ap]'); vis = 0
            for i in range(n):
                pg.wait_for_timeout(1100); vis += pg.evaluate("(()=>{const h=document.getElementById('hrt'),a=document.querySelector('.hrt-alvo');if(!h)return 0;const r=h.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1?1:0})()")
                pg.evaluate("document.querySelector('#hrt [data-h=prox]').click()")
            ok(f'apresentação com {n} passos na tela', vis == n)
        pn.wait_for_timeout(2500); c.set_offline(True)
        for u in ('', 'loja/', 'cartao/', 'painel/'):
            r = pn.goto(U + u); pn.wait_for_timeout(3500); t = pn.inner_text('body'); ok('sem internet abre /' + u, 'Ver o painel' in t or 'Ver as peças' in t or 'GRIFE' in t.upper())
        ok('sem internet o painel lista as peças', pn.locator('#adminProducts .admin-item').count() == 13)
        ok('sem erro de código', not erros); print(erros[:4]) if erros else None
        c.close()
    b.close()
