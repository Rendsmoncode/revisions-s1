import json,subprocess,base64,re,os
from concurrent.futures import ThreadPoolExecutor
ch=[[l for l in b.split('\n')[1:] if l] for b in open('texte-voix.txt').read().split('# ')[1:]]
T=['\n\n'.join(c) for c in ch]
def go(i):
    if os.path.exists(f'vx/{i}.mp3'): return i,'deja'
    b={"text":T[i],"model_id":"eleven_multilingual_v2","voice_settings":{"stability":.7,"similarity_boost":.75}}
    if i: b["previous_text"]=T[i-1][-300:]
    if i<len(T)-1: b["next_text"]=T[i+1][:300]
    json.dump(b,open(f'vx/{i}.req','w'))
    r=subprocess.run(['curl','-sS','-m','100','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/cjVigY5qzO86Huf0OWal/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-d',f'@vx/{i}.req'],capture_output=True,text=True)
    try:d=json.loads(r.stdout)
    except Exception:return i,r.stdout[:200]+r.stderr[:200]
    if 'audio_base64' not in d:return i,str(d)[:300]
    open(f'vx/{i}.mp3','wb').write(base64.b64decode(d['audio_base64']));json.dump(d['alignment'],open(f'vx/{i}.json','w'));return i,'ok %d car.'%len(T[i])
with ThreadPoolExecutor(2) as p:
    for x in p.map(go,range(len(T))): print(*x)
for i,t in enumerate(T):
    if not os.path.exists(f'vx/{i}.json'):continue
    a=json.load(open(f'vx/{i}.json'));c=''.join(a['characters']);p=0;print('##',i,'fin',a['character_end_times_seconds'][-1],'aligne',c==t)
    for s in re.split(r'(?<=[.?!])\s+',t):
        k=c.find(s,p);p=k+len(s);print(' ',round(a['character_start_times_seconds'][k],2),round(a['character_end_times_seconds'][p-1],2),s[:70])
