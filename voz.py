import asyncio,edge_tts,os
F=[('a','Dois mil e vinte e seis...','-4%','-5Hz'),('b','O seu tempo acabou!','+0%','-4Hz'),('c','Que venha dois mil e vinte e sete!','+6%','-3Hz'),('d','Feliz ano novo!','+0%','-2Hz'),('e','Que nunca falte saúde, paz, e muito estilo!','+4%','-3Hz'),('f','Belo Cavalheiro!','+0%','-4Hz')]
os.makedirs('saida',exist_ok=True)
async def m():
    for k,t,r,p in F:
        for i in range(6):
            try:await edge_tts.Communicate(t,'pt-BR-AntonioNeural',rate=r,pitch=p).save(f'saida/antonio_{k}.mp3');break
            except Exception as e:
                if i==5:raise
                await asyncio.sleep(3*(i+1))
asyncio.run(m())
