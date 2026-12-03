#!/usr/bin/env python3
"""Vytvoří index-osobni.html: kopie index.html s předvloženými vlastními daty
(letadla-osobni.json + tabulky-osobni.json). Při startu doplní chybějící letadla
(podle názvu) a prázdné tabulky; stávající uložená hra se nepřepisuje."""
import json,os
d=os.path.join(os.path.dirname(__file__),'..')
s=open(os.path.join(d,'index.html'),encoding='utf-8').read()
adcs=json.load(open(os.path.join(d,'letadla-osobni.json'),encoding='utf-8'))
lodp=os.path.join(d,'lode-osobni.json');lode=json.load(open(lodp,encoding='utf-8')) if os.path.exists(lodp) else []
scp=os.path.join(d,'scenare-osobni.json');scn=json.load(open(scp,encoding='utf-8')) if os.path.exists(scp) else []
tb=json.load(open(os.path.join(d,'tabulky-osobni.json'),encoding='utf-8'))['tables']
tb={k:(v if isinstance(v,str) else json.dumps(v,ensure_ascii=False)) for k,v in tb.items()}
pre="const PRE="+json.dumps({"adcs":adcs,"tables":tb,"ships":lode,"scn":scn},ensure_ascii=False).replace('</','<\\/')+";\ntry{PRE.adcs.forEach(a=>{const x=G.adcs.find(x=>x.name==a.name);if(!x)G.adcs.push(a);else if(a.notesCz&&!x.notesCz)x.notesCz=a.notesCz;});if(G.adcs.length>1&&G.adcs[0].name.startsWith('Prázdné'))G.adcs.shift();G.scnLib=G.scnLib||[];PRE.scn.forEach(c=>{const i=G.scnLib.findIndex(x=>x.name==c.name);if(i<0)G.scnLib.push(c);else G.scnLib[i]=c;});G.shipLib=G.shipLib||[];PRE.ships.forEach(c=>{const i=G.shipLib.findIndex(x=>x.name==c.name);if(i<0)G.shipLib.push(c);else G.shipLib[i]=c;});(G.ships||[]).forEach(s=>{const c=PRE.ships.find(c=>c.name==s.card);if(c&&c.notesCz&&!s.notesCz)s.notesCz=c.notesCz;});G.preTables=G.preTables||null;{const old=G.preTables,chg=[];Object.keys(PRE.tables).forEach(k=>{const cur=G.tables[k],nw=PRE.tables[k];if(cur===nw)return;if(!cur||(old&&old[k]===cur)||!old){if(cur&&!old){G.tablesBackup=G.tablesBackup||{};G.tablesBackup[k]=cur;}G.tables[k]=nw;if(cur)chg.push(k);}});G.preTables=Object.assign({},PRE.tables);if(chg.length)setTimeout(()=>log('Tabulky aktualizovány na novou verzi: '+chg.join(', ')+(G.tablesBackup?' (předchozí verze uloženy v G.tablesBackup)':'')),0);}}catch(e){}\n"
m="let _saveWarn=false"
assert m in s
s=s.replace(m,pre+m,1)
open(os.path.join(d,'index-osobni.html'),'w',encoding='utf-8').write(s)
print('index-osobni.html',len(s)//1024,'kB')
