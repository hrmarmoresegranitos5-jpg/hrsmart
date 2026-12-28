# Gera as gravações do teste do ouvido: vozes de verdade (edge-tts) chamando "Sexta-feira", frases parecidas e fala comum. Saída: raw 16 kHz mono.
import asyncio, edge_tts, os, subprocess, glob, random
V = {'antonio': 'pt-BR-AntonioNeural', 'francisca': 'pt-BR-FranciscaNeural', 'thalita': 'pt-BR-ThalitaMultilingualNeural', 'raquel': 'pt-PT-RaquelNeural', 'duarte': 'pt-PT-DuarteNeural', 'macerio': 'pt-BR-MacerioMultilingualNeural', 'andrew': 'en-US-AndrewMultilingualNeural', 'ava': 'en-US-AvaMultilingualNeural', 'brian': 'en-US-BrianMultilingualNeural', 'florian': 'de-DE-FlorianMultilingualNeural'}
SIM = ['Sexta-feira, quem está devendo?', 'Sexta-feira!', 'Ô Sexta-feira, liga a lanterna pra mim.', 'Sexta-feira, apresenta o sistema da barbearia.', 'Oi, Sexta-feira, me dá um resumo do dia.']
NAO = ['Na sexta eu pago o restante.', 'Vou na feira comprar verdura.', 'A reunião ficou para quinta-feira de manhã.', 'Segunda-feira a gente entrega a pedra.', 'Terça-feira tem medição na casa do cliente.', 'Quarta-feira não dá, só depois do almoço.', 'Deixa essa caixa perto da cadeira.', 'A cesta de frutas está inteira.', 'Esta maneira é mais fácil de fazer.', 'Bom dia, tudo bem? O granito já chegou na loja.']
CAD = 'Bom dia. Hoje eu preciso medir uma bancada na casa de um cliente, depois passar na loja para conferir o pagamento e mandar o orçamento da outra obra. Se der tempo, à tarde eu termino o corte do granito e deixo tudo separado para a entrega. À noite eu organizo as contas, respondo as mensagens e planejo o trabalho de amanhã com a equipe.'
D = 'som'; os.system(f'mkdir -p {D}/sim {D}/sim-ruido {D}/nao {D}/fala {D}/cadastro /tmp/m')
def raw(e, s, filtro='apad=pad_dur=1.2,adelay=600'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', e, '-af', filtro, '-ar', '16000', '-ac', '1', '-f', 's16le', s], check=True)
async def fala(v, t, s):
    for i in range(3):
        try: await edge_tts.Communicate(t, v).save(s); return os.path.getsize(s) > 800
        except Exception as e: erro = e; await asyncio.sleep(2)
    print('sem voz', v, str(erro)[:80]); return False
async def main():
    for n, v in V.items():
        if not await fala(v, CAD, f'/tmp/m/{n}.mp3'): continue
        raw(f'/tmp/m/{n}.mp3', f'{D}/cadastro/{n}.raw')
        for g, l in (('sim', SIM), ('nao', NAO)):
            for i, t in enumerate(l):
                a = f'/tmp/m/{n}_{g}{i}.mp3'
                if await fala(v, t, a):
                    raw(a, f'{D}/{g}/{n}_{i}.raw')
                    if g == 'sim':   # longe do celular e com barulho de fundo
                        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-filter_complex', f'[0]apad=pad_dur=1.2,adelay=600,volume=0.35,aresample=16000[a];anoisesrc=color=pink:amplitude=0.03:seed={i}:sample_rate=16000:duration=12[n];[a][n]amix=inputs=2:duration=shortest:normalize=0', '-ar', '16000', '-ac', '1', '-f', 's16le', f'{D}/sim-ruido/{n}_{i}.raw'], check=True)
    # fala comum: as narrações dos sistemas, que não dizem "sexta-feira"
    import json
    for k, t in json.load(open('midia/roteiro-apresentacao.json'))['falas']:
        f = f'kit/apresentacao/voz/{k}.mp3'
        if os.path.exists(f) and 'sexta' not in t.lower(): raw(f, f'{D}/fala/{k}.raw')
asyncio.run(main())
