import sys,re,glob,html,json
sys.stdout.reconfigure(encoding='utf-8')
root,out=sys.argv[1],sys.argv[2]
def clean(x):
    x=re.sub(r'<[^>]+>','',x); x=html.unescape(x); return re.sub(r'\s+',' ',x).strip()
allq={}
for f in sorted(glob.glob(root+'/*/*.html')):
    n=int(re.search(r'Ch (\d)',f).group(1))
    s=re.sub(r'<img[^>]*>','',open(f,encoding='utf-8').read())
    qs=[]
    # each <ol>...</ol> followed by an answers div
    for m in re.finditer(r'<ol[^>]*>(.*?)</ol>\s*(?:</div>\s*)?<div class="ans">(.*?)</div>',s,re.S):
        lis=re.findall(r'<li>(.*?)</li>',m.group(1),re.S)
        ans=clean(m.group(2))
        keys=dict(re.findall(r'(\d+)\s*[-–]\s*\((\d)\)',ans))
        for i,li in enumerate(lis,1):
            tag=re.search(r'<span class="tag">(.*?)</span>',li)
            tag=clean(tag.group(1)) if tag else 'Practice'
            body=clean(re.sub(r'<span class="tag">.*?</span>','',li))
            parts=re.split(r'\s*\((\d)\)\s+',body)
            if len(parts)<9 or str(i) not in keys: continue
            q=parts[0]; opts=[parts[2],parts[4],parts[6],parts[8]]
            a=int(keys[str(i)])-1
            qs.append({'q':q,'o':opts,'a':a,'tag':tag.replace('REAL ','Real ')})
    allq[n]=qs
    print(n,len(qs),sum('Real' in q['tag'] for q in qs))
open(out,'w',encoding='utf-8').write('/* generated from the notes */\nconst QUIZ='+json.dumps(allq,ensure_ascii=False,indent=0)+';\nCH.forEach(c=>{c.quiz=QUIZ[c.n]||[];});\n')
