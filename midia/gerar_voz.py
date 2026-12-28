# Gera a narração (edge-tts, vozes neurais pt-BR) e o tempo de cada palavra pra legenda.
import asyncio, json, sys, os, edge_tts
async def main(arq):
    R = json.load(open(arq)); nome = os.path.splitext(os.path.basename(arq))[0]; out = f'midia/voz/{nome}'; os.makedirs(out, exist_ok=True)
    tempos = {}
    for k, t in R['falas']:
        com = edge_tts.Communicate(t, R.get('voz', 'pt-BR-FranciscaNeural'), rate=R.get('taxa', '+0%'), pitch=R.get('tom', '+0Hz'), boundary='WordBoundary')
        pal = []
        with open(f'{out}/{k}.mp3', 'wb') as f:
            async for c in com.stream():
                if c['type'] == 'audio': f.write(c['data'])
                elif c['type'] == 'WordBoundary': pal.append([c['offset'] / 1e7, (c['offset'] + c['duration']) / 1e7, c['text']])
        tempos[k] = pal; print(k, len(pal))
    json.dump(tempos, open(f'{out}/tempos.json', 'w'), ensure_ascii=False)
for n in range(5):   # o serviço de voz às vezes recusa: tenta de novo
    try: asyncio.run(main(sys.argv[1])); break
    except Exception as e:
        print('de novo', repr(e)[:200]); import time; time.sleep(15 * (n + 1))
else: sys.exit(1)
