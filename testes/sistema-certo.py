# "Coloca isso no sistema dele": vale o sistema da ficha do cliente, nunca o palpite da IA. Uso: servidor na 8765 e python3 testes/sistema-certo.py
import re
from playwright.sync_api import sync_playwright
ruim = 0
def ok(n, c, x=''):
    global ruim; ruim += not c; print('ok  ' if c else 'ERRO', n, '' if c else x)
V = re.search(r'obra\.js\?v=(\d+)', open('sexta/js/sexta.js', encoding='utf8').read())[1]
JS = '''async v => { const { obras } = await import('/sexta/js/obra.js?v=' + v);
 const cs = [{ id: 'a', empresa: 'Loja Exemplo', nome: 'Hugo', sistema: 'Loja / vitrine' }, { id: 'b', empresa: 'Barbearia Modelo', nome: 'Paulo', sistema: 'Barbearia' }, { id: 'c', empresa: 'Cílios Exemplo', nome: 'Ana', sistema: 'Estúdio completo' }], S = { clientes: cs, msgs: [] };
 const o = obras({ S, DB: {}, demo: () => true, sem: t => String(t).normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase(), addMsg() {}, pedir: t => ({ fala: 'PEDE ' + t }), responder() {}, toast() {}, render() {}, I: {}, achaCli: n => cs.find(c => c.nome === n) || null }).FERR.pedir_mudanca.f;
 const r = (dito, foco, a) => { S.dito = dito; S.foco = foco ? { id: foco, em: Date.now() - (foco === 'velho' ? 9e6 : 0) } : null; return o({ mudanca: 'Colocar a assistente no sistema', ...a }).fala; };
 return { dele: r('Sobre colocar a assistente ia no sistema dele', 'a', { sistema: 'barbearia' }), nome: r('no sistema do Hugo', '', { sistema: 'barbearia', cliente: 'Hugo' }), certo: r('no do Paulo', '', { sistema: 'padaria', cliente: 'Paulo' }), olhar: r('no da Ana', '', { sistema: 'olhar', cliente: 'Ana' }), semNome: r('no sistema da padaria', 'a', { sistema: 'padaria' }), ninguem: r('no do Zé', '', { sistema: 'barbearia', cliente: 'Zé' }) }; }'''
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.goto('http://localhost:8765/sexta/manifest.json'); r = g.evaluate(JS, V)
    ok('"dele" usa o cliente que acabou de aparecer', 'outra conversa' in r['dele'], r['dele']); ok('nome do dono manda mais que o palpite', 'outra conversa' in r['nome'], r['nome'])
    ok('cliente da barbearia vai para a barbearia', r['certo'] == 'PEDE Mudar o sistema: Barbearia', r['certo']); ok('estúdio completo aceita sobrancelhas', 'Sobrancelhas' in r['olhar'], r['olhar'])
    ok('sem falar de cliente, segue como antes', r['semNome'].endswith('Padaria'), r['semNome']); ok('nome desconhecido pergunta', 'Não achei' in r['ninguem'], r['ninguem']); b.close()
print('problemas:', ruim)
