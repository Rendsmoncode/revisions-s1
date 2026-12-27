import json,subprocess,base64
S=["En 1648, une digue emprunte mille florins.","Cette dette verse encore des intérêts aujourd'hui.","Acheter une obligation, c'est prêter.","Tu avances l'argent. Et chaque année, on te verse un coupon.","Quand les taux montent, le prix baisse.","Quand les taux baissent, le prix monte.","Sa valeur ? Tout ce qu'il te reste à toucher…","ramené à aujourd'hui.","Les obligations."]
txt="\n\n".join(S);json.dump(S,open('s.json','w'))
body={"text":txt,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":.7,"similarity_boost":.75}}
r=subprocess.run(['curl','-sS','-m','90','-D','h.txt','-X','POST','https://api.elevenlabs.io/v1/text-to-speech/cjVigY5qzO86Huf0OWal/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-d',json.dumps(body)],capture_output=True,text=True)
d=json.loads(r.stdout)
if 'audio_base64' not in d: print(str(d)[:600]);raise SystemExit
open('voix3.mp3','wb').write(base64.b64decode(d['audio_base64']));al=d['alignment'];json.dump(al,open('al3.json','w'))
c=''.join(al['characters']);p=0
for s in S:
    i=c.find(s,p);p=i+len(s)
    print(round(al['character_start_times_seconds'][i],2),round(al['character_end_times_seconds'][p-1],2),s) if i>=0 else print('?',s)
print(len(txt),'caracteres')
