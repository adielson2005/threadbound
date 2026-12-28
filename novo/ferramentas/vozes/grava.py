# grava.py [falas.json] [saida/] [so=quem1,quem2] [sem=n] [chaves=lista.json] [som=1] — grava as falas que faltam, cada uma com a voz do
# personagem (elenco.json e refs/). `som=1` escreve a fala como o brasileiro diz ("di noiti"), para as que teimam em sair com sotaque de Portugal. Usa o Qwen3-TTS 1.7B Base (Apache 2.0): MODELO=<pasta> python3 grava.py …
import torch,time,sys,json,re,os,numpy as np,soundfile as sf
AQUI=os.path.dirname(os.path.abspath(__file__)); L_=[a for a in sys.argv[1:] if '=' not in a]; A=dict(a.split('=') for a in sys.argv[1:] if '=' in a); OUT=(L_[1] if len(L_)>1 else 'falas').rstrip('/')+'/'
def chave(q,t):
    x=2166136261; b=(q+'|'+t).encode('utf-16-le')
    for i in range(0,len(b),2): x=((x^(b[i]|b[i+1]<<8))*16777619)&0xffffffff
    s=''; n=x
    while n: n,r=divmod(n,36); s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return s or '0'
NOMES={'nara','vico','filó','aurora','juca','anselmo','noronha','abelardo','falena','soneca','betânia','firmino','tuca','recife','beira','bêira','céu'}
def fala(t):
    t=t.replace('Beira','Bêira').replace('"','').replace('nº','número').replace('Lá, lá, LÁ!','Lá, lá, lá!').replace('Fir... mi... FIRMINO!','Fir, mi... Firmino!').replace('Be... tâ... nia. BETÂNIA!','Be, tâ, nia... Betânia!').replace('Tu... ca. TUCA!','Tu, ca... Tuca!').replace('Tum, tum... ai,','Tum, tum! Ai,').replace('Tim, tim, tim.','Tim, tim, tim!').replace('N, A, R... Nara.','Ene, á, erre... Nara.').replace('N. A. R.','Ene. Á. Erre.').replace('Nar... NARA!','Nar... Nara!').replace('Fiu, fiu.','Fíu, fíu.').replace('Béééé.','Bééé.').strip(' ')
    t=t if t[-1:] in '.!?' else t+'.'
    def baixa(m):
        w=m[0]; l=w.lower(); return l.capitalize() if l in NOMES else l
    n=sum(c.isupper() for c in t); m=sum(c.islower() for c in t)
    t=re.sub(r"\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}\b",baixa,t) if n<=m else re.sub(r'\w+',baixa,t)
    return re.sub(r'(^|(?<!\.\.)[.!?] )(\w)',lambda k:k[1]+k[2].upper(),t)
def som(t): # "de noite" vira "di noiti"; o texto da tela não muda
    t=re.sub(r'(?i)ei',lambda m:('Êi' if m[0][0]=='E' else 'êi'),t); return re.sub(r'\bDe\b','Di',re.sub(r'\bde\b','di',re.sub(r'(?<=\w[td])e(s?)\b',r'i\1',t)))
if __name__=='__main__':
    E=json.load(open(AQUI+'/elenco.json')); sem=int(A.get('sem','1')); os.makedirs(OUT,exist_ok=True); so=A.get('so'); ch=set(json.load(open(A['chaves']))) if 'chaves' in A else None
    J=[j for j in json.load(open(L_[0] if L_ else 'falas.json')) if j['q'] in E['quem'] and (not so or j['q'] in so.split(','))]
    for j in J: j['k']=chave(j['q'],j['t']); j['f']=(som if 'som' in A else str)(fala(j['t']))
    J=list({j['k']:j for j in J if (j['k'] in ch if ch else not os.path.exists(OUT+j['k']+'.wav'))}.values()); J.sort(key=lambda j:-len(j['f'])); print(len(J),'falas',flush=True)
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(int(os.environ.get('NT','4'))); torch.set_grad_enabled(False); m=Qwen3TTSModel.from_pretrained(os.environ['MODELO'],device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa'); C={}; REF=[]
    # o som sai fala por fala e em pedaços (é a etapa que mais come memória), e da referência só entram os 2 s finais, para emendar sem estalo
    tk=m.model.speech_tokenizer; dec0=tk.decode; dd=tk.model.decoder; cd0=dd.chunked_decode; dd.chunked_decode=lambda c,chunk_size=300,left_context_size=25: cd0(c,chunk_size=110,left_context_size=25)
    def um_a_um(L):
        o=[]
        for c,r in zip(L,REF): k=max(0,r-25); x=c['audio_codes'][k:]; w,sr=dec0([{'audio_codes':x}]); w=np.asarray(w[0]); o.append(np.concatenate([np.zeros(k*(len(w)//len(x)),w.dtype),w]))
        return o,sr
    tk.decode=um_a_um
    def voz(q):
        v=E['quem'][q]
        if v not in C: C[v]=m.create_voice_clone_prompt(ref_audio=f'{AQUI}/refs/{v}.mp3',ref_text=E['vozes'][v])[0]
        return C[v]
    n=int(A.get('lote','24')); t0=time.time(); i=0
    while i<len(J):
        b=J[i:i+max(1,min(n,int(3600/max(12,len(J[i]['f'])))))]; i+=len(b); torch.manual_seed(sem*1000+i); REF[:]=[len(voz(j['q']).ref_code) for j in b]
        w,sr=m.generate_voice_clone(text=[j['f'] for j in b],language=['Auto']*len(b),voice_clone_prompt=[voz(j['q']) for j in b],max_new_tokens=int(max(len(j['f']) for j in b)/13*12.5*1.7+28))
        for j,x in zip(b,w): sf.write(OUT+j['k']+'.wav',x,sr)
        print(i,'/',len(J),'%.0f min'%((time.time()-t0)/60),flush=True)
