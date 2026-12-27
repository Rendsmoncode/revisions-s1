import wave,json,numpy as np
def rd(f):
    w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768;return a.reshape(-1,w.getnchannels())
R=44100;v=rd('voix3.wav')[:,0];m=rd('n.wav').copy();o=np.zeros(len(m));al=json.load(open('al3.json'));c=''.join(al['characters']);st,en=al['character_start_times_seconds'],al['character_end_times_seconds']
W=int(.01*R);e=np.sqrt(np.convolve(v**2,np.ones(W)/W,'same'));th=e.max()*.025
P=[("En 1648, une digue emprunte mille florins.",1.0,5.2),("Cette dette verse encore des intérêts aujourd'hui.",5.3,8.2),("Acheter une obligation, c'est prêter.",8.3,11.2),("Tu avances l'argent.",11.5,12.95),("Et chaque année, on te verse un coupon.",13.0,16.3),("Quand les taux montent, le prix baisse.",16.6,19.15),("Quand les taux baissent, le prix monte.",19.25,22.2),("Sa valeur ?",22.5,23.7),("Tout ce qu'il te reste à toucher…",23.8,25.75),("ramené à aujourd'hui.",25.8,28.5),("Les obligations.",31.0,33.6)]
p=0;sp=[]
for s,t,lim in P:
    i=c.find(s,p);assert i>=0,s;p=i+len(s);a,b=int(st[i]*R),int(en[p-1]*R);lo=max(0,a-int(.08*R));hi=min(len(v),b+int(.12*R));q=np.where(e[lo:hi]>th)[0];a,b=max(0,lo+q[0]-int(.03*R)),min(len(v),lo+q[-1]+int(.07*R))
    x=v[a:b].copy();n=int(.02*R);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);t0=max(t,sp[-1][1]+.12) if sp else t;j=int(t0*R);o[j:j+len(x)]+=x;end=t0+len(x)/R;sp.append((t0,end));print(round(t0,2),round(end,2),'DEPASSE' if end>lim else 'ok',s)
g=np.ones(len(m))
for a,b in sp: g[int((a-.25)*R):int((b+.3)*R)]=.27
k=int(.3*R);g=(lambda C:(C[k:]-C[:-k])/k)(np.concatenate([[0],np.cumsum(np.pad(g,(k//2,k-1-k//2),'edge'))]));o*=.8/abs(o).max();mix=m*(g*.5)[:,None]+o[:,None];mix*=.93/max(.93,abs(mix).max())
w=wave.open('mix3.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype('<i2').tobytes())
