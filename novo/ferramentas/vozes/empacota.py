# empacota.py [falas.json] [pasta das falas/] [seco] — limpa, trata e junta as falas em dados/voz1..3.mp3 + vozes.json, já com o desenho da boca.
# A pasta tem um <chave>.wav por fala e, em esf/, os esforços da Nara (pulo1.wav, golpe2.wav…). A boca vem do wav2vec2-lv-60-espeak-cv-ft: FONEMAS=<pasta do modelo>
import sys,json,os,re,subprocess,numpy as np,soundfile as sf,librosa,torch
from scipy.signal import butter,sosfilt,fftconvolve
A=[a for a in sys.argv[1:] if a!='seco']; PF=(A[1] if len(A)>1 else 'falas').rstrip('/')+'/'; FON=os.environ.get('FONEMAS','fonemas').rstrip('/')+'/'; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../dados/')
SR=24000; CA=PF+'pronto/'; os.makedirs(CA,exist_ok=True); torch.set_num_threads(int(os.environ.get('NT','2')))
def chave(q,t):
    x=2166136261; b=(q+'|'+t).encode('utf-16-le')
    for i in range(0,len(b),2): x=((x^(b[i]|b[i+1]<<8))*16777619)&0xffffffff
    s=''; n=x
    while n: n,r=divmod(n,36); s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return s or '0'
_m=None
def fonemas(y16):
    global _m,_v
    if _m is None:
        from transformers import Wav2Vec2ForCTC
        _v={i:s for s,i in json.load(open(FON+'vocab.json')).items()}; _m=Wav2Vec2ForCTC.from_pretrained(FON,use_safetensors=False).eval()
    x=(y16-y16.mean())/(y16.std()+1e-6)
    with torch.no_grad(): return torch.softmax(_m(torch.tensor(x.astype('float32'))[None]).logits[0],-1).numpy()
# cada som vira (abertura, largura): "a" abre, "i" estica, "u" faz bico, "m b p" fecham
def forma(s):
    b=s[0]
    if b in 'aɑæ': return 1,.15
    if b in 'ɐʌə': return .72,.1
    if b in 'ɛ': return .75,.55
    if b in 'eɜ': return .55,.65
    if b in 'iɪɨy': return .34,.95
    if b in 'ɔɒ': return .8,-.6
    if b in 'o': return .58,-.85
    if b in 'uʊʉɯ': return .3,-1
    if b in 'mbpβ': return 0,0
    if b in 'fv': return .12,.25
    if b in 'wʋ': return .22,-1
    if b in 'ʃʒ' or s[:2] in('tʃ','dʒ'): return .3,-.35
    if b in 'jɲʎ': return .28,.7
    if b in 'szθð': return .2,.5
    if b in 'tdnlɾɹr': return .28,.25
    return .36,0
def boca(y):
    y16=librosa.resample(y,orig_sr=SR,target_sr=16000); P=fonemas(y16); n=len(P); dur=len(y)/SR; fora=[i for i,s in _v.items() if s in('<pad>','<s>','</s>','<unk>','|')]; P=P.copy(); P[:,fora]=0
    F=np.array([forma(_v[i]) if i not in fora else (0,0) for i in range(P.shape[1])]); peso=P.sum(1)
    ab=(P@F[:,0])/np.maximum(peso,1e-4); la=(P@F[:,1])/np.maximum(peso,1e-4); fecha=P[:,[i for i,s in _v.items() if s[0] in 'mbp']].sum(1)
    t=np.arange(n)/n*dur; T=np.arange(int(np.ceil(dur*30))+1)/30; q=np.maximum(peso,.02)
    r=librosa.feature.rms(y=y,frame_length=960,hop_length=240)[0]; tr=np.arange(len(r))*240/SR; ref=np.percentile(r[r>r.max()*.08],75); out=[]
    for x in T:
        w=np.exp(-((t-x)/.034)**2)*q; a=(w*ab).sum()/w.sum(); l=(w*la).sum()/w.sum(); e=np.interp(x+.012,tr,r)/ref; e=np.clip(e*1.25-.06,0,1.15)**.6
        k=fecha[np.abs(t-x)<.03].max() if (np.abs(t-x)<.03).any() else 0; a=a*e*1.08*(1-min(1,k*1.4)); l*=min(1,e*1.6)
        out.append((int(np.clip(round(a*7),0,7)),int(np.clip(round((l+1)*2),0,4))))
    return ''.join(chr(48+a*5+l) for a,l in out)
def quadros(y,h=240):
    n=len(y)//h; return np.sqrt((y[:n*h].reshape(n,h)**2).mean(1)+1e-12)
def limpa(y,pausa=.36):
    y=sosfilt(butter(2,70,'hp',fs=SR,output='sos'),y); r=quadros(y); lim=max(r.max()*.022,.0012); v=np.where(r>lim)[0]; a=max(0,v[0]-4)*240; b=min(len(y),(v[-1]+12)*240); y=y[a:b].copy(); r=quadros(y); q=r<=lim; i=0; pe=[]; ult=0
    while i<len(q): # pausa comprida demais encolhe, sem cortar respiração
        if q[i]:
            j=i
            while j<len(q) and q[j]: j+=1
            d=(j-i)*.01
            if d>pausa+.06 and j<len(q): m=int(pausa*50); c=(i+m)*240; pe.append(y[ult:c]); ult=(j-m)*240
            i=j
        else: i+=1
    pe.append(y[ult:]); o=pe[0]
    for p in pe[1:]: k=120; f=np.linspace(0,1,k); o[-k:]=o[-k:]*(1-f)+p[:k]*f; o=np.concatenate([o,p[k:]])
    k=int(.012*SR); o[:k]*=np.linspace(0,1,k); o[-k*4:]*=np.linspace(1,0,k*4); return o
def nivela(y,db=-19.5):
    r=quadros(y); g=10**(db/20)/np.sqrt((r[r>r.max()*.12]**2).mean()); y=y*g; p=np.abs(y).max(); return np.tanh(y/.82)*.82 if p>.8 else y
def sala(y,T,mix,corte=4200):
    n=int(T*SR); g=np.random.default_rng(5); ir=g.standard_normal(n)*np.exp(-np.arange(n)/n*6.2); ir=sosfilt(butter(2,corte,'lp',fs=SR,output='sos'),ir); ir[:int(.012*SR)]=0; ir/=np.sqrt((ir**2).sum()); z=fftconvolve(np.concatenate([y,np.zeros(int(T*.7*SR))]),ir)[:len(y)+int(T*.7*SR)]; o=z*mix; o[:len(y)]+=y; return o
tom=lambda y,s: librosa.effects.pitch_shift(y.astype('float32'),sr=SR,n_steps=s)
def atrasa(y,s): return np.concatenate([np.zeros(int(s*SR)),y])
def soma(*L):
    o=np.zeros(max(len(y) for y,_ in L))
    for y,g in L: o[:len(y)]+=y*g
    return o
def efeito(q,y):
    if q=='Coro': return sala(soma((y,.8),(tom(y,-5),.8),(atrasa(tom(y,3.5),.035),.42),(atrasa(tom(y,-12),.02),.35)),1.5,.5)
    if q=='Rainha Mariposa': return sala(soma((y,.95),(atrasa(tom(y,-7),.018),.55),(atrasa(tom(y,5),.03),.16)),1.1,.32)
    if q=='Voz do poço': return sala(sosfilt(butter(2,[260,2600],'bp',fs=SR,output='sos'),y)*1.2,1.8,.75,2600)
    if q=='Voz do mar': return sala(soma((y,.9),(atrasa(y,.19),.25)),1.9,.6)
    if q=='Lembrança': return sala(y,1.2,.28)
    return y
def trata(j):
    f=j.get('f') or PF+j['k']+'.wav'; s=CA+j['k']; m=os.path.getmtime(f)
    if os.path.exists(s+'.json') and os.path.getmtime(s+'.json')>m: return json.load(open(s+'.json'))
    y,sr=sf.read(f); assert sr==SR; y=nivela(limpa(y)); b=boca(y.astype('float32')); z=nivela(efeito(j['q'],y)) if efeito(j['q'],y) is not y else y
    if len(z)>len(y): b+=chr(48+2)*int((len(z)-len(y))/SR*30)
    sf.write(s+'.wav',z.astype('float32'),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',s+'.wav','-c:a','libmp3lame','-b:a','48k','-ac','1',s+'.mp3'],check=True); o={'d':round(len(z)/SR,2),'b':b}; json.dump(o,open(s+'.json','w')); return o
if __name__=='__main__':
    J=json.load(open(A[0] if A else 'falas.json')); J.sort(key=lambda j:0 if j['de'].split()[0] in('historia','recife','sertao') else 1); ix={}; tot=0; falta=0
    for cap in (1,2,3):
        f={}; bin=b''
        for w in sorted(os.listdir(PF+'esf')) if os.path.isdir(PF+'esf') else []: # os esforços vão em todos os capítulos, na frente
            j={'q':'Nara','t':'!'+w[:-4],'f':PF+'esf/'+w}; j['k']=chave(j['q'],j['t']); o=trata(j); d=open(CA+j['k']+'.mp3','rb').read(); f[j['k']]=[len(bin),len(d),o['d'],o['b']]; bin+=d
        for j in J:
            if (j['cap'] or 1)!=cap: continue
            j['k']=chave(j['q'],j['t'])
            if j['k'] in f: continue
            if not os.path.exists(PF+j['k']+'.wav'): falta+=1; continue
            o=trata(j); d=open(CA+j['k']+'.mp3','rb').read(); f[j['k']]=[len(bin),len(d),o['d'],o['b']]; bin+=d; tot+=o['d']
        if 'seco' not in sys.argv: open(R+f'voz{cap}.mp3','wb').write(bin)
        ix[cap]={'n':len(bin),'f':f}; print('cap',cap,len(f),'falas %.1f MB'%(len(bin)/1e6),flush=True)
    json.dump(ix,open(R+'vozes.json','w'),separators=(',',':')); print('total %.1f min'%(tot/60),'faltam',falta,'indice %.0f KB'%(os.path.getsize(R+'vozes.json')/1e3))
