# Conversa de voz da demonstração do Armazém Roberto: cliente (Antonio) e atendente (Francisca).
import asyncio, json, os, edge_tts
async def main():
    os.makedirs('voz', exist_ok=True)
    for k, t, q in json.load(open('midia/roteiro-belosite.json')):
        await edge_tts.Communicate(t, 'pt-BR-FranciscaNeural' if q == 'at' else 'pt-BR-AntonioNeural', rate='-4%' if q == 'at' else '-6%', pitch='+2Hz' if q == 'at' else '-12Hz').save(f'voz/{k}.mp3'); print(k)
asyncio.run(main())
