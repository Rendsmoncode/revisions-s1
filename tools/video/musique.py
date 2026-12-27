import numpy as np,wave
R=44100;D=34;N=R*D;rng=np.random.default_rng(5);o=np.zeros((N+R*5,2))
def T(d): return np.arange(int(d*R))/R
def add(t,x,v=1,pan=0):
    i=int(t*R);n=min(len(x),len(o)-i)
    if n>0:o[i:i+n,0]+=x[:n]*v*(1-max(0,pan));o[i:i+n,1]+=x[:n]*v*(1+min(0,pan))
def filt(x,h):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X*h(f),len(x))
lp=lambda x,fc:filt(x,lambda f:1/(1+(f/fc)**4))
bp=lambda x,a,b:filt(x,lambda f:(f>a)*np.exp(-(f/b)**2))
b=60/100;ch=[[110,220,261.6,329.6,493.9],[87.3,174.6,261.6,329.6,440],[130.8,196,261.6,329.6,392],[98,196,246.9,293.7,440]]
for k in range(int(33/(4*b))+1):
    t=T(4*b+1.2);env=np.minimum(1,t/.8)*np.minimum(1,(t[-1]-t)/1.2)
    for f in ch[k%4]:
        for det,p in((.997,-.5),(1.003,.5)): add(k*4*b,lp(2*((f*det*t+rng.random())%1)-1,700 if k<3 else 1100)*env,.045,p)
    add(k*4*b,np.sin(2*np.pi*ch[k%4][0]/2*t)*env,.16)
for i in range(int(32.5/(b/2))):
    t0=i*b/2;c=ch[int(t0/(4*b)+1e-6)%4]
    if t0>4.7:
        t=T(.5);f=c[1+[0,2,3,1,3,2,1,2][i%8]]*2;x=(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t*11)*np.minimum(1,t*400)
        for e in range(4): add(t0+e*b*.75,x,.075*.45**e,(-1)**e*.6)
    if t0>7.9 and i%2==0: t=T(.3);add(t0,np.sin(2*np.pi*(46*t+6*(1-np.exp(-t*35))))*np.exp(-t*12),.42)
    if t0>7.9 and i%2: t=T(.06);add(t0,bp(rng.standard_normal(len(t)),6000,14000)*np.exp(-t*70),.09,.3)
def sw(d):
    n=rng.standard_normal(int(d*R));y=np.zeros(len(n));t=np.linspace(0,1,len(n))
    for q in range(8): c=250*2**(q*.75);y+=bp(n,c*.7,c*1.5)*np.exp(-(t*8-q-.5)**2*.6)
    return y*np.sin(np.pi*t)**1.2
def boom(): t=T(1.6);return np.sin(2*np.pi*(38*t+7*(1-np.exp(-t*14))))*np.exp(-t*2.8)
def bell(f): t=T(1.2);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*5)
for t,d in((.1,1.2),(2,1.5),(4.9,1.5),(7.7,1.4),(10.4,1.4),(15.1,1.4),(21.6,1),(26.1,1.4),(29.4,1.1),(30.3,1.5)): add(t,sw(d),.5)
for t in(.15,2.7,8.7,16.9,19.2,26.95,31.3): add(t,boom(),.5)
add(12.7,bell(659),.13)
for j in range(4): add(13.8+j*.42,bell([880,988,1175,1319][j]),.09,-.3)
for a,z in((16.9,1.3),(19.2,1.4)):
    t=T(z);f=np.linspace(180,420,len(t));f=f if a<19 else f[::-1]
    for ff,p in((f,-.5),(f[::-1],.5)): add(a,np.sin(2*np.pi*np.cumsum(ff)/R)*np.sin(np.pi*t/z)**2,.09,p)
add(25.4,bell(523),.1);add(25.65,bell(784),.12)
o=o[:N];o[-int(1.2*R):]*=np.linspace(1,0,int(1.2*R))[:,None];o=np.tanh(o*1.2);o*=.86/abs(o).max()
w=wave.open('n.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes());w.close();print('son ok',np.sqrt((o**2).mean()))
