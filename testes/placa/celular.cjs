const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const home='https://bittencourtt.hrsmart.app.br/';
const logo='data:image/jpeg;base64,'+fs.readFileSync(process.env.LOGO || 'barbearia/img/logo.png').toString('base64');
const bar={nome:'Bittencourtt Barbershop',endereco:'Av. Rodolfo de Queiroz filho',cidade:'Pilão Arcado',logo,online:{ativo:true}};
const card={nome:'Teste',meta:10,selos:0,premio:'Corte grátis'};
(async()=>{
const w=(await import('../../dominio-worker/worker.js')).default;
global.fetch=async url=>new Response(new URL(url).pathname);
for(const [suffix,file] of [['','entrada.html'],['agendar','agendar.html'],['agendar.html','agendar.html'],['?b=bittencourtt','agendar.html']]){
 assert.equal(await (await w.fetch(new Request(home+suffix),{})).text(),'/hrsmart/barbearia/'+file);
}
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{
for(const [width,theme] of [[390,'dark'],[360,'light']]){
const p=await b.newPage({viewport:{width,height:800},colorScheme:theme,isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
p.setDefaultTimeout(4000);
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
await p.route('**/*',r=>{
 const u=new URL(r.request().url());
 if(u.hostname==='hrsmart-carteira.giliardhangel18.workers.dev'&&u.pathname==='/status')return r.fulfill({json:{ok:true}});
 if(u.origin!==new URL(home).origin)return r.abort();
 if(u.pathname==='/api/fidelidade'){
  if(r.request().method()==='GET')return r.fulfill({json:{...bar,liberado:true,endereco:bar.endereco+' · '+bar.cidade,meta:10,premio:card.premio}});
  if(r.request().postDataJSON().tel.endsWith('1'))return r.fulfill({status:409,json:{}});
  return r.fulfill({status:201,json:{k:'abcdefghijklmnopqr'}});
 }
 if(u.pathname==='/firebase-config.js')return r.fulfill({contentType:'application/javascript',body:''});
 if(u.pathname==='/js/db.js')return r.fulfill({contentType:'application/javascript',body:'export const DB={modo:"firebase",init:async()=>{},getBar:async()=>('+JSON.stringify(bar)+'),get:async()=>('+JSON.stringify(card)+'),query:async c=>c==="servicos"?[{id:"s1",nome:"Corte",duracao:25}]:[]}'});
 let path='barbearia'+({'/':'/entrada.html','/agendar':'/agendar.html'}[u.pathname]||u.pathname);
 return fs.existsSync(path)?r.fulfill({path}):r.abort();
});
const print=async name=>{await p.waitForTimeout(1100);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const low=await p.evaluate(fs.readFileSync('kit/contraste.js','utf8'));if(low)console.log(name,low);await p.screenshot({path:'../shared/downloads/'+name+width+'.png',fullPage:true})};
await p.route(home+'api/fidelidade',r=>r.fulfill({json:{...bar,meta:10,premio:card.premio,liberado:false,whatsapp:'74999990000'}}),{times:1});
await p.goto(home);await p.tap('#abrir');await p.waitForSelector('#pedir');
assert(await p.isHidden('#criar'));await print('Balcao');
await p.goto(home);await print('Entrada');
await p.tap('#abrir');await print('Fidelidade');await p.tap('#criar');await p.fill('[name=nome]','Teste');await p.fill('[name=tel]','74999990001');await p.check('[name=aceito]');await p.tap('form button');await p.waitForSelector('[role=status]:has-text("peça seu cartão")');
await p.fill('[name=tel]','74999990000');await p.tap('form button');await p.waitForSelector('#btCarteira');await print('Cartao');
assert.equal(await p.locator('.selo').count(),10);assert.equal(await p.locator('.qr svg').count(),1);
assert((await p.getAttribute('#btCarteira','href')).includes('/salvar?b=bittencourtt&k='));
await p.tap('a.pri');await p.waitForURL(home+'agendar');await p.waitForTimeout(600);assert((await p.locator('body').innerText()).includes('Corte'));
await p.tap('a[href="/entrada.html#cartao"]');await p.tap('#voltar');await p.waitForSelector('#cartao');assert.deepEqual(errors,[]);console.log('OK',theme,width);
await p.close();
}
}finally{await b.close()}
})()
