import numpy as np,wave,subprocess
R=44100;S=[2.2,30.603,69.037,105.846,138.103,168.409,218.453,258.374];D=287.913;N=int(R*D);rng=np.random.default_rng(8);o=np.zeros((N+R*6,2));W=16
def T(d):return np.arange(int(d*R))/R
def add(t,x,v=1,pan=0):
    i=max(0,int(t*R));n=min(len(x),len(o)-i)
    if n>0:o[i:i+n,0]+=x[:n]*v*(1-max(0,pan));o[i:i+n,1]+=x[:n]*v*(1+min(0,pan))
def filt(x,h):
    n=1<<int(np.ceil(np.log2(len(x))));return np.fft.irfft(np.fft.rfft(x,n)*h(np.fft.rfftfreq(n,1/R)),n)[:len(x)]
bp=lambda x,a,b:filt(x,lambda f:(f>a)*np.exp(-(f/b)**2))
hz=lambda m:440*2**((m-69)/12)
Am=[[45,57,60,64,71],[41,57,60,65,69],[48,55,60,64,67],[43,55,59,62,69]];Cj=[[48,60,64,67,71],[45,60,64,67,69],[41,57,60,65,67],[43,59,62,67,69]];Dm=[[38,57,62,65,69],[46,58,62,65,70],[41,57,60,65,72],[45,57,61,64,69]];Em=[[40,55,59,64,66],[48,55,60,64,67],[45,57,60,64,71],[47,57,59,63,66]];Lo=[[38,50,53,57,62],[38,50,55,58,62],[36,51,55,60,63],[37,49,53,57,61]]
# accords, temps (s), brillance, arpege, pulsation
M=[(Am,.62,800,.5,0),(Cj,.56,1500,1,.5),(Am,.56,1100,.9,1),(Em,.5,1300,1,.8),(Dm,.6,1000,.7,.5),(Lo,.55,650,.25,1),(Dm,.66,900,.5,0),(Cj,.6,1400,1,.6)]
E=S[1:]+[D-1.5]
for c,(ch,b,br,ar,pu) in enumerate(M):
    a0=S[c]-1.8 if c else 0;a1=E[c]-1.8 if c<7 else D
    k=0
    while a0+k*4*b<a1-.5:
        q=ch[k%4];t0=a0+k*4*b;t=T(4*b+1);env=np.minimum(1,t/.7)*np.minimum(1,(t[-1]-t)/1)
        for m in q[1:]:
            for det,p in((.997,-.5),(1.003,.5)):
                x=sum(np.sin(2*np.pi*hz(m)*det*h*t+rng.random()*6)/h/(1+(hz(m)*h/br)**2) for h in range(1,7));add(t0,x*env,.03,p)
        add(t0,np.sin(2*np.pi*hz(q[0])*t)*env,.11)
        for i in range(8):
            tt=t0+i*b/2
            if tt>a1:break
            if ar>rng.random()*.6:
                t=T(.5);f=hz(q[1+[0,2,3,1,3,2,1,2][i]]+12);x=(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t))*np.exp(-t*10)*np.minimum(1,t*400)
                for e in range(3):add(tt+e*b*.75,x,.06*ar*.45**e,(-1)**e*.6)
            if pu and i%4==0 and k:t=T(.3);add(tt,np.sin(2*np.pi*(46*t+6*(1-np.exp(-t*35))))*np.exp(-t*12),.3*pu)
            if pu and i%4==2 and c!=5 and k:t=T(.06);add(tt,bp(rng.standard_normal(len(t)),6000,14000)*np.exp(-t*70),.05*pu,.3)
        k+=1
def sw(d):
    n=rng.standard_normal(int(d*R));y=np.zeros(len(n));t=np.linspace(0,1,len(n))
    for q in range(8):c=250*2**(q*.75);y+=bp(n,c*.7,c*1.5)*np.exp(-(t*8-q-.5)**2*.6)
    return y*np.sin(np.pi*t)**1.2
def boom():t=T(1.6);return np.sin(2*np.pi*(38*t+7*(1-np.exp(-t*14))))*np.exp(-t*2.8)
def bell(f):t=T(1.4);return(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*4.5)
sweep=sw(1.4)
for s in S[1:]:add(s-2.6,sweep,.5);add(s-1.5,boom(),.45)
FX={0:[('b',-.3),('s',5.4),('s',8.5),('s',13.9),('n',14.8),('s',17.7),('b',18.4)],1:[('n',2.4),('n',5),('n',11.2),('n',14.5),('n',20.8),('n',29.6),('n',34)],2:[('n',2.7),('n',5.7),('s',12.2),('b',14.7),('b',17.1),('s',23.6),('n',26.3),('b',29.2)],3:[('n',8),('n',8.8),('s',14),('s',15.9),('n',17.3),('n',20.4),('b',22.5)],4:[('n',1.5),('n',4),('s',15.2),('n',17.6),('n',22.6),('n',25.9)],5:[('b',3.2),('b',3.75),('b',4.3),('b',8.4),('b',18.7),('s',28.2),('s',32.3),('b',34.9),('b',36.9),('n',42),('b',44.4)],6:[('b',.1),('s',9.4),('n',17),('s',20.4),('n',31.8),('n',32.4),('n',33.2),('b',35.9)],7:[('n',2),('n',4.8),('n',7.3),('n',10),('n',12.3),('s',14.3),('s',18),('s',20.1),('b',23)]}
sc=[659,784,880,988,1175];z=0
for c,l in FX.items():
    for k,u in l:
        if k=='s':add(S[c]+u-.1,sweep,.32)
        elif k=='b':add(S[c]+u,boom(),.42)
        else:add(S[c]+u,bell(sc[z%5]),.075,(-1)**z*.3);z+=1
o=np.tanh(o[:N]*1.15);o/=abs(o).max()
# voix
v=np.zeros(N);act=np.zeros(N)
for i in range(8):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'vx/{i}.mp3','-ac','1','-ar','44100','-f','s16le','-'],capture_output=True).stdout,'<i2')/32768.
    a=int(S[i]*R);n=min(len(x),N-a);v[a:a+n]+=x[:n]*.8/abs(x).max();act[max(0,a-int(.4*R)):a+n+int(.3*R)]=1
k=int(.7*R);C=np.concatenate([[0],np.cumsum(np.pad(act,(k//2,k-1-k//2),'edge'))]);act=(C[k:]-C[:-k])/k
g=.42*(1-act)+.13*act;f=np.ones(N);f[:R]=np.linspace(0,1,R);f[-2*R:]=np.linspace(1,0,2*R)
m=(o*g[:,None]+v[:,None])*f[:,None];m*=.95/max(.95,abs(m).max())
w=wave.open('film.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((m*32767).astype('<i2').tobytes());w.close()
r=lambda x:round(20*np.log10(np.sqrt((x**2).mean())),1);print('voix dB',r(v[act>.9]),'musique sous voix dB',r((o*g[:,None])[act>.9]),'musique seule',r((o*g[:,None])[act<.1]))
