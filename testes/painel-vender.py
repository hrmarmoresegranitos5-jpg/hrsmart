# Painel da HR Smart (?demo): vender de ponta a ponta, licença preservada, implantação, volta de pausado e lista de Apps.
# Uso: python3 -m http.server 8765 (na raiz) e python3 testes/painel-vender.py [pasta dos prints]
import asyncio, sys
from playwright.async_api import async_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '/tmp/s'
ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += (not c); print('ok ' if c else 'ERRO', n, x if not c else '')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for W, H, T in ((390, 844, 'dark'), (1366, 768, 'light')):
            c = await b.new_context(viewport={'width': W, 'height': H}, color_scheme=T, locale='pt-BR', timezone_id='America/Bahia', service_workers='block', accept_downloads=True)
            await c.add_init_script("localStorage.setItem('hr_cv_flut','[\"a\"]');window.__z=[];window.open=u=>{__z.push(String(u));return null}")
            g = await c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)[:200])); g.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
            await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_selector('#nav [data-v=apps], #lado [data-v=apps]', state='attached'); await g.wait_for_timeout(2500)
            foto = lambda n, cheia=False: g.screenshot(path=f'{P}/pv-{n}-{W}.png', full_page=cheia)
            ler = lambda col: g.evaluate("k=>{const s=Object.keys(localStorage).find(x=>x.endsWith('root_'+k));return JSON.parse(localStorage.getItem(s)||'{}')}", col)
            ir = lambda v: g.evaluate("v=>[...document.querySelectorAll('[data-act=ir]')].find(x=>x.dataset.v===v).click()", v)
            async def toca(sel): await g.locator(sel).first.click(); await g.wait_for_timeout(450)
            larg = lambda: g.evaluate('document.documentElement.scrollWidth-innerWidth')
            await ir('vendas'); await g.wait_for_timeout(300); ok('sem lojas mostra vazio', 'lista está vazia' in await g.inner_text('#view'))
            await toca('[data-act=vColar]'); await g.fill('#vcT', 'Barbearia Exemplo; barbearia; 74 99999-0001; perto da praça\nStudio Modelo; salão de beleza; 74 99999-0002\nMercadinho Teste; mercadinho\nFarmácia Teste; farmacia; 74 99999-0003\nbarbearia exemplo; barbearia'); await toca('[data-act=vColarOk]'); await g.wait_for_timeout(500)
            t = await g.inner_text('#view'); ok('lista colada sem repetir', len((await ler('hrsm'))['config']['prospects']) == 4); ok('fila só com ramo pronto', await g.locator('.vf').count() == 3)
            ok('largura', await larg() <= 0); await foto('vender', W < 900)
            await toca('.vf-i:has-text("Barbearia Exemplo")'); await foto('ficha'); await toca('.vp [data-act=vChamar]'); await g.wait_for_timeout(400)
            z = await g.evaluate('__z'); ok('abre o WhatsApp certo', z and '5574999990001' in z[-1], z); pr = [x for x in (await ler('hrsm'))['config']['prospects'] if x['nome'] == 'Barbearia Exemplo'][0]
            ok('anotou e marcou a volta', pr['etapa'] == 'contato' and pr['prox'] and len(pr['contatos']) == 1); ok('saiu da fila', await g.locator('.vf').count() == 2)
            await toca('.v-r:has-text("Barbearia Exemplo")'); await toca('#sheet [data-act=vComoFoi]'); await toca('[data-k=caro]'); await foto('comofoi'); await toca('[data-act=vRespOk]'); await g.wait_for_timeout(400)
            await toca('.v-r:has-text("Barbearia Exemplo")'); await toca('#sheet [data-act=vProposta]'); await g.select_option('#vpP', '2'); await toca('[data-act=vPropVer]'); await foto('proposta'); ok('proposta soma certo', '2x de R$\xa099,50' in (await g.inner_text('#sheet')) or '2x de R$ 99,50' in (await g.inner_text('#sheet')))
            await toca('[data-act=vPropZap]'); await g.wait_for_timeout(400); await toca('.v-r:has-text("Barbearia Exemplo")'); await toca('#sheet [data-act=vFechar]'); await foto('fechou'); await toca('[data-act=vFecharOk]'); await g.wait_for_timeout(700); await foto('cliente-novo')
            cob = await ler('hrsm_cobrancas'); av = [x for x in cob.values() if x.get('avulsa')]; ok('implantação em 2 parcelas', len(av) == 2 and round(sum(x['valor'] for x in av), 2) == 199, av)
            cl = await ler('hrsm_clientes'); nv = [k for k, x in cl.items() if x['empresa'] == 'Barbearia Exemplo']; ok('virou um cliente só', len(nv) == 1)
            await toca('#sheet [data-act=novoLink]'); ok('acesso já vem com o nome', 'Barbearia Exemplo' in await g.evaluate("[...document.querySelectorAll('#sheet input')].map(i=>i.value).join('|')")); await toca('#sheet .ib[data-act=fechar]')
            # licença: o que o cliente avisou e o bloqueio continuam depois de o painel abrir de novo
            k = 'studio-ana'; mes = [x['mes'] for x in (await ler('hrsm_cobrancas')).values() if x['cliente'] == 'studio' and not x.get('pagoEm')][0]
            await g.evaluate("([k,o])=>{const s=Object.keys(localStorage).find(x=>x.endsWith('root_licencas'));const l=JSON.parse(localStorage.getItem(s));l[k]=Object.assign(l[k]||{},o);localStorage.setItem(s,JSON.stringify(l))}", [k, {'mes': mes, 'informado': True, 'informadoEm': 'x', 'bloqueado': True, 'motivoTeste': True, 'motivo': 'm', 'plano': 'mensal', 'valorMes': 89}])
            await ir('cobrancas'); await g.wait_for_timeout(300); await foto('cobrancas', W < 900); await toca('.lc-i:has-text("Studio Ana")')
            await toca('[data-act=mudarCob]'); await g.fill('#mcV', '80'); await toca('[data-act=mudarCobOk]'); await g.wait_for_timeout(700)
            l = (await ler('licencas'))[k]; ok('licença guarda aviso, bloqueio e plano', l.get('informado') and l.get('bloqueado') and l.get('motivoTeste') and l.get('plano') == 'mensal' and l['valor'] == 80 and l['mes'] == mes, l); await toca('#sheet .ib[data-act=fechar]')
            # pagou só uma parte: entra no mês em que caiu
            await ir('inicio'); await g.wait_for_timeout(300); await foto('inicio', W < 900); ok('largura início', await larg() <= 0)
            await ir('apps'); await g.wait_for_timeout(500); t = await g.inner_text('#view'); ok('apps numa lista', await g.locator('.app-l .app-s').count() == 3, t[:200]); ok('largura apps', await larg() <= 0); await foto('apps', W < 900)
            await toca('[data-act=maisApp]'); await foto('mais'); ok('mais ações', await g.locator('#sheet [data-act=suspender],#sheet [data-act=reativar]').count() == 1); await toca('#sheet .ib[data-act=fechar]')
            await toca('[data-act=filtroApp][data-f=susp]'); ok('filtro suspensos', await g.locator('.app-s').count() == 2)
            await ir('ajustes'); await g.wait_for_timeout(300)
            async with g.expect_download() as d: await g.locator('[data-act=backup]').click()
            ok('cópia baixa', (await d.value).suggested_filename.startswith('copia-hr-smart'))
            await ir('cobrancas'); await g.wait_for_timeout(300)
            async with g.expect_download() as d: await g.locator('[data-act=baixarCobs]').click()
            txt = open(await (await d.value).path(), encoding='utf-8').read(); ok('planilha com implantação', 'Implantação (1 de 2)' in txt)
            ok('sem erro na página', not er, er); await c.close()
        # cliente pausado que volta 3 meses depois não deve os meses parados
        import datetime as D
        c = await b.new_context(viewport={'width': 390, 'height': 844}, locale='pt-BR', timezone_id='America/Bahia', service_workers='block'); await c.add_init_script("localStorage.setItem('hr_cv_flut','[\"a\"]')"); g = await c.new_page(); await g.clock.install(time=D.datetime.now())
        await g.goto('http://localhost:8765/painel/index.html?demo'); await g.wait_for_timeout(4000)
        async def situacao(st):
            for sel in ("[data-act=ir][data-v=clientes]", ".ccard:has-text('Moda Alinhada')", '#sheet [data-act=editCli]'): await g.locator(sel).locator('visible=true').first.click(); await g.wait_for_timeout(500)
            await g.select_option('#fSt', st); await g.locator('[data-act=salvarCli]').click(); await g.wait_for_timeout(900); await g.locator('#sheet .ib[data-act=fechar]').click(); await g.wait_for_timeout(500)
        meses = lambda: g.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x=>x.endsWith('root_hrsm_cobrancas'))))).filter(k=>k.startsWith('belo_')).length")
        await situacao('pausado'); n = await meses(); await g.clock.set_system_time(D.datetime.now() + D.timedelta(days=100)); await situacao('ativo'); m = await meses(); ok('voltou de pausado sem dívida dos meses parados', m - n in (1, 2), (n, m)); await c.close()
        await b.close()
asyncio.run(main()); print('problemas:', ruim); sys.exit(bool(ruim))
