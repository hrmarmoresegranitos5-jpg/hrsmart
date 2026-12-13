#!/usr/bin/env python3
"""Gera o link de cadastro pronto de uma barbearia para o painel da HR Smart.
Link curto (preferido): salve painel/novos/<codigo>.json, faça push e mande hrmarmoresegranitos5-jpg.github.io/hrsmart/painel/#novo=<codigo>
  (só dados públicos do Instagram/bio; nada de Gmail). Apague o arquivo depois que o link do cliente for gerado.
Link longo (dados no próprio link, nada no repositório): python3 ferramentas/link-cadastro.py cliente.json
O Hangel abre o link (logado no painel), confere e toca em "Gerar link pronto".
Campos do JSON (todos opcionais menos nome):
  nome, zap, cidade, email, codigo, insta, end, dono, atendente, intervalo, dias,
  barbeiros: [["Nome", comissao%]], servicos: [["Corte", 30, 30]]  (nome, preço R$, minutos)
  horarios: {"0": null, "1": "09:00-20:00", ... "6": "09:00-20:00"}  (0 = domingo; null = fechado)
Não coloque Gmail/dados pessoais em arquivos do repositório (ele é público): gere o link e mande no chat.
"""
import base64, json, sys
d = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else json.load(sys.stdin)
b = base64.urlsafe_b64encode(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode()).decode().rstrip('=')
print('https://hrmarmoresegranitos5-jpg.github.io/hrsmart/painel/#novo=' + b)
