import asyncio,json,os,edge_tts
async def main():
    R=json.load(open('midia/roteiro.json'));os.makedirs('sai/voz',exist_ok=True);T={}
    for f in R['falas']:
        k,t=f[:2];v,r,p=f[2:] if len(f)>2 else (R['voz'],R['taxa'],R['tom'])
        c=edge_tts.Communicate(t,v,rate=r,pitch=p,boundary='WordBoundary');T[k]=[]
        with open(f'sai/voz/{k}.mp3','wb') as o:
            async for x in c.stream():
                if x['type']=='audio':o.write(x['data'])
                elif x['type']=='WordBoundary':T[k].append([x['offset']/1e7,(x['offset']+x['duration'])/1e7,x['text']])
        print(k,len(T[k]))
    json.dump(T,open('sai/voz/tempos.json','w'),ensure_ascii=False)
asyncio.run(main())
