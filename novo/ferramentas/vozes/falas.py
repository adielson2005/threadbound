# falas.py [saida.json] — junta todas as falas do jogo: capítulo, quem fala e o texto (as chaves que o jogo vai procurar)
import re,json,glob
import os,sys
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/'); L=[]; vistos=set()
def limpa(t): return t.replace("\\'","'").replace('\\"','"')
def por(cap,q,t,onde):
    t=limpa(t); k=(cap,q,t)
    if k in vistos: return
    vistos.add(k); L.append({'cap':cap,'q':q,'t':t,'de':onde})
CAP={'historia':1,'recife':2,'sertao':3,'chegada':1,'noel':1,'cadernos':0,'recados':0,'povo':1,'extras':0,'pistas':9,'museu':4,'aurora':4,'epilogo':1}
QUEM="Nara|Narrador|Folha|Cota|Filó|Noronha|Osvaldo|Juca|Seu Tião|Jussara|Moema|Guto|Criada|Criado|Vico|Jaci|Anselmo|Abelardo|Noel|Bebel|Coro|Falena|Zeca|Coralina|Nilda|Moço da Viola|Firmino|Moça do Pote|Betânia|Menino do Bode|Tuca|Voz do poço|Voz Grave|Voz do Meio|Voz Aguda|Aurora|Etiqueta"
for f in sorted(glob.glob(S+'*.js')):
    n=f.split('/')[-1][:-3]; s=open(f).read()
    for m in re.finditer(r"\[\s*'("+QUEM+r")'\s*,\s*(['`])((?:(?!\2)[^\\\n]|\\.)+)\2",s): por(CAP.get(n,0),m[1],m[3],n)
    for m in re.finditer(r"hud\.fala\('([^']+)',([^;]*);",s):
        for t in re.findall(r"'((?:[^'\\]|\\.)+)'",m[2]): por({'chefe':1,'catastrofes':1,'coro':2,'rainha':3,'aurora':4}.get(n,CAP.get(n,0)),m[1],t,'grito '+n)
    for t in re.findall(r"txt: '((?:[^'\\]|\\.)*)'",s): por({'chegada':1}.get(n,CAP.get(n,0)),'Narrador',t,'legenda '+n)
json.dump(L,open(sys.argv[1] if len(sys.argv)>1 else 'falas.json','w'),ensure_ascii=False,indent=0)
from collections import Counter
print(len(L),sum(len(x['t']) for x in L)); print(Counter(x['q'] for x in L)); print(Counter(x['de'] for x in L))
for x in L:
    if x['cap']==0 or '$' in x['t']: print(x)
# --- o resto: povo, recados e quem já voltou para casa
def objs(s,pat): return re.search(pat,s,re.S)
h=open(S+'historia.js').read(); m=re.search(r"const EM_CASA = \{(.*?)\};",h,re.S)[1]
for q,t in re.findall(r"'([^']+)': '((?:[^'\\]|\\.)*)'",m): por(1,q,t,'casa')
r=open(S+'recife.js').read(); m=re.search(r"const F_FIM = \{(.*?)\};",r,re.S)[1]
for q,t in re.findall(r"'([^']+)': '((?:[^'\\]|\\.)*)'",m): por(2,q,t,'fim')
for t in ['Tem gente esperando vocês em Beira-Céu. Olha o que mandaram!','Tem gente em Beira-Céu esperando por vocês!']: assert t in r; por(2,'Nara',t,'reconhecem')
t=re.search(r"recado: '([^']*)'",r)[1]; por(2,'Nara',t,'recado')
k=open(S+'recados.js').read()
for q,p,pede,chega,sem in re.findall(r"quem: '([^']+)', para: '([^']+)'.*?pede: \[(.*?)\], chega: '([^']*)'(?:, sem: '([^']*)')?",k):
    for t in re.findall(r"'([^']*)'",pede): por(1,q,t,'pede')
    por(2,p,chega,'chega')
    if sem: por(2,p,sem,'sem')
p=open(S+'povo.js').read(); ids=[]
for i,n,blo in re.findall(r"\{ id: '(\w+)', nome: '([^']+)'.*?(antes: \[.*?casa: \[.*?\]) \}",p):
    ids.append(n)
    for t in re.findall(r"'([^']{6,})'",blo): por(1,n,t,'povo')
cl=re.search(r"const CLIMA = \{(.*?)\};",p)[1]; CL=re.findall(r"'([^']{6,})'",cl)+['Não é hora de conversa! Vem para perto das casas!']; cr=re.findall(r"'([^']{6,})'",re.search(r"const CRIADA = \[(.*?)\];",p)[1])
for n in ids:
    for t in CL: por(1,n,t,'clima')
for n in ('Criada','Criado'):
    for t in cr+CL: por(1,n,t,'criada')
L=[x for x in L if not(x['de']=='cadernos')]
# o museu: o que está escrito nas etiquetas e vitrines (na voz de quem escreveu) e o bom-dia igual de todo mundo dentro do pote
mu=open(S+'cenario4.js').read()+open(S+'museu.js').read(); L=[x for x in L if '${' not in x['t']]
for t in re.findall(r"\['((?:[^'\\]|\\.)*)', '\w+'\]",re.search(r'FALTA = \[(.*?)\];',mu,re.S)[1]): por(4,'Etiqueta',t,'etiqueta')
b=re.search(r"DIA_BOM = '([^']+)'",open(S+'epilogo.js').read())[1]
for q in sorted({x['q'] for x in L if x['cap']==1}-{'Nara','Narrador','Folha','Filó','Vico','Aurora','Noel','Cota','Etiqueta'}|{'Criada','Criado'}): por(1,q,b,'dia igual')
# as pistas do cenário: cada bloco é de um caso
pi=open(S+'pistas.js').read(); pi=pi[pi.index('const CENA = {'):pi.index('}[CAP];')]; L=[x for x in L if x['cap']!=9]
for n,blo in re.findall(r"\n  (\d): \[(.*?)\n  \],",pi,re.S):
    for q,t in re.findall(r"\['(\w+)', '((?:[^'\\]|\\.)*)'\]",blo): por(int(n),q,t,'pista')
L=[x for x in L if re.search(r'[A-Za-zÀ-ú]',x['t']) and x['t'] not in QUEM.split('|')] # sobra só o que é fala mesmo
for x in L:
    if x['de']=='legenda baleia': x['cap']=2
    if x['de']=='legenda jogo': x['cap']=1
c=open(S+'chefe.js').read(); print('chefe grito', [x for x in L if x['de'].startswith('grito')])
json.dump(L,open(sys.argv[1] if len(sys.argv)>1 else 'falas.json','w'),ensure_ascii=False,indent=0)
print(len(L),sum(len(x['t']) for x in L)); print(Counter(x['q'] for x in L)); print([x for x in L if x['cap']==0 or '$' in x['t']])
