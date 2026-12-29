# A página da cliente na demonstração da Ellen não mostra preço; a de outra loja (?loja=) mostra. Servidor na porta 8765, na raiz.
import asyncio,os,re
from playwright.async_api import async_playwright
B='http://localhost:8765/unhas/agendar.html?demo'; O=os.environ.get('FOTOS','')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); bad=0
    for W,H in ((390,844),(1366,768)):
      for nome,q,quer in (('ellen','',False),('outra','&loja=Studio%20Teste',True)):
        c=await b.new_context(viewport={'width':W,'height':H},color_scheme='dark',timezone_id='America/Bahia',locale='pt-BR',service_workers='block'); er=[]
        await c.route('https://images.pexels.com/**',lambda r:r.fulfill(path='unhas/exemplo/trab1.jpg'))
        g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); await g.goto(B+q); await g.wait_for_selector('.cl-md',timeout=20000); await g.wait_for_timeout(3500)
        tx=[await g.evaluate('document.body.textContent')]
        if O and nome=='ellen': await g.screenshot(path=f'{O}/{W}-1.png')
        await g.evaluate("document.querySelectorAll('.cl-md')[1].click()"); await g.wait_for_timeout(700); tx.append(await g.evaluate('document.body.textContent'))
        if O and nome=='ellen': await g.screenshot(path=f'{O}/{W}-2.png')
        await g.evaluate("[...document.querySelectorAll('button')].find(e=>/^Quero esta/.test(e.innerText)).click()"); await g.wait_for_timeout(600)
        await g.evaluate("document.querySelector('.cl-barra .pri')?.click()"); await g.wait_for_timeout(1500); tx.append(await g.evaluate('document.body.textContent'))
        if O and nome=='ellen': await g.screenshot(path=f'{O}/{W}-3.png')
        t=' '.join(tx); tem=bool(re.search(r'R\$\s*\d',t)); ok=tem==quer and not er and 'Quando fica bom' in t; bad+=not ok
        print('ok ' if ok else 'FALHOU',W,nome,'mostra preço' if tem else 'sem preço',er or '',re.findall(r'.{25}R\$.{10}',t)[:3] if tem!=quer else ''); await c.close()
    print('problemas:',bad); await b.close()
asyncio.run(main())
