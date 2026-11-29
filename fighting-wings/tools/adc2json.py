#!/usr/bin/env python3
"""Převede karty letadel (ADC) z PDF na JSON pro Fighting Wings stůl.
Použití: python3 adc2json.py vystup.json karta1.pdf karta2.pdf ...   (vyžaduje pdftotext)"""
import re, subprocess, sys, json
BANDS = ['UH','EH','VH','HI','MH','ML','LO','VL']
NAT = {'russia':'SU','germany':'DE','usa':'US','united states':'US','uk':'GB','britain':'GB','japan':'JP','italy':'IT'}
dash = lambda t: '' if re.fullmatch(r'[–\-—]+', t.strip()) else t.strip().replace(',', '')
def pages(pdf):
    out = subprocess.run(['pdftotext','-layout',pdf,'-'],capture_output=True,text=True).stdout
    return out.split('\f')
def norm(l):
    l = re.sub(r'\s*/\s*', '/', l)
    return re.sub(r'(\S)\s+\((\S+?)\)', r'\1(\2)', l)
def parse_card(lines):
    t = '\n'.join(lines); c = {}
    m = re.search(r'^\s*(.+?)\s{2,}Country:\s*(.+?)\s{2,}Service Entry Date:\s*(.+?)\s*$', lines[0])
    c['name'] = m.group(1).strip(); c['country'] = m.group(2).strip(); c['entry'] = m.group(3).strip()
    c['nat'] = NAT.get(c['country'].lower(), 'XX')
    def g(p, f=1):
        m = re.search(p, t, re.M); return m.group(f).strip() if m else ''
    c['atype'] = g(r'A/C Type:\s+(.*)'); c['engines'] = g(r'Engine\(s\):\s+(.*)'); c['power'] = g(r'Eng\. Pwr:\s+(.*)')
    c['crew'] = g(r'A/C Crew:\s+(.*)'); c['maxSpeed'] = g(r'Max Speed:\s+(.*)'); c['ceiling'] = g(r'Max Ceiling:\s+(.*)')
    c['defense'] = g(r'Defense Factor:\s*(\S+)'); c['size'] = g(r'Size Modifier:\s*(\S+)')
    m = re.search(r'Damage Factor:\s*(\d+)\s*/\s*(\d+)\s+Endurance:\s*(\d+)', t)
    c['dmg'] = {'light': m.group(1), 'heavy': m.group(2)} if m else {}; c['endurance'] = m.group(3) if m else ''
    m = re.search(r'Cockpit View:\s*(\w+)\s+Blind Area:\s*(.*)', t); c['view'] = m.group(1) if m else ''; c['blind'] = m.group(2).strip() if m else ''
    c['prot'] = g(r'Protection:\s+(.*)')
    m = re.search(r'Climb Decel / Dive Accel:\s+(\S+)\s*/\s*(\S+)', t)
    c['dec'] = {'climb': m.group(1), 'dive': m.group(2)} if m else {}
    c['weight'] = g(r'Weight and Load Limit:\s+(.*)')
    m = re.search(r'Class:\s*(\w+)\s+Victory Points:\s*(.*?)\s*$', t, re.M); c['cls'] = m.group(1) if m else ''; c['vp'] = m.group(2) if m else ''
    # stanice
    st = []; on = False
    for l in lines:
        if 'Wpn. Stations' in l: on = True; continue
        if on:
            if 'Class:' in l: break
            m = re.match(r'^\s*([\d, ]+?)\s{2,}(\d+)\s{2,}(.+?)\s*$', l)
            if m: st.append({'st': m.group(1).strip(), 'wt': m.group(2), 'loads': m.group(3)})
    c['stations'] = st
    # výkony
    for k in ['TT','HT','BT','ET']:
        m = re.search(k + r'\s*\((\d+)\)', t); c['dec'][k.lower()] = m.group(1) if m else ''
    band_re = re.compile(r'(?:43\+|\d+\s*-\s*\d+)\s+(UH|EH|VH|HI|MH|ML|LO|VL)\b')
    perf = {}; pw = {}
    for l in lines:
        l = norm(l)
        ms = list(band_re.finditer(l))
        if not ms: continue
        if ms[0].start() < 14:
            toks = l[ms[0].end():].split()
            vals = [dash(x) for x in toks[:7]]; vals += [''] * (7 - len(vals))
            perf[ms[0].group(1)] = dict(zip(['min','maxH','dive','tt','ht','bt','et'], vals), roc=dash(toks[-1]) if len(toks) > 8 else '')
        elif ms[-1].start() > 40:
            m = ms[-1]; rest = re.split(r'\s{2,}', l[m.end():].strip())
            rest = [dash(x) for x in rest if x]
            if rest and False: pass
            if len(rest) > 4: rest = rest[:4]
            while len(rest) < 4: rest.append('')
            pw[m.group(1)] = rest
    c['perf'] = [dict(band=b, **perf.get(b, dict(min='',maxH='',dive='',tt='',ht='',bt='',et='',roc=''))) for b in BANDS]
    for p in c['perf']: p['pow'] = pw.get(p['band'], ['']*4)
    # rozsahy rychlosti pro výkon
    hl = next((l for l in lines if 'Guns' in l and 'Weapons' in l), '')
    rng = re.findall(r'\d+\.\d\s*-\s*\d+\.\d|\d+\.\d\s*\+', hl)
    c['powRanges'] = [re.sub(r'\s+', '', x) for x in rng][:4]
    for key, pat in [('banking', r'Banking FPs:\s+(.+)'), ('slip', r'Side Slip FPs:\s+(.+)')]:
        c[key] = re.split(r'\s+', g(pat))[:4]
    # zbraně
    guns = []; on = False
    for l in lines:
        if re.search(r'Guns\s+Type Weapons', l): on = True; continue
        if on:
            if 'Gun Attack' in l or not l.strip(): 
                if guns or 'Gun Attack' in l: break
                continue
            left = re.split(r'\s{2,}', l[:70].strip())
            if len(left) >= 4 and re.fullmatch(r'\w\d?(-\w)?', left[0]): guns.append({'code': left[0], 'desc': left[1], 'ammo': dash(left[2]), 'crit': dash(left[3])})
    c['guns'] = guns
    # faktory útoku
    atk = []; on = False
    for l in lines:
        if re.match(r'\s*Range\s', l): on = True; continue
        if on:
            m = re.match(r'^\s*(\d)\s+(.*)$', l[:64])
            if not m: 
                if atk: break
                continue
            toks = []
            for x in m.group(2).split():
                if not re.fullmatch(r'[\d.,–\-—]+', x): break
                toks.append(dash(x))
            atk.append([m.group(1)] + toks)
    c['atk'] = atk
    # poznámky
    notes = []; on = False
    for l in lines:
        if 'NOTES & VARIANTS' in l: on = True; continue
        if on:
            if 'Expansion ADC' in l or 'Data Card Set' in l: break
            r = l[66:].strip()
            if r: notes.append(r)
    c['notes'] = ' '.join(notes)
    c['type'] = 'fighter'
    return c
def main():
    out = sys.argv[1]; cards = []
    for pdf in sys.argv[2:]:
        for pg in pages(pdf):
            lines = pg.split('\n'); idx = [i for i, l in enumerate(lines) if 'Country:' in l and 'Service Entry' in l]
            for a, b in zip(idx, idx[1:] + [len(lines)]):
                cards.append(parse_card(lines[a:b]))
    json.dump(cards, open(out, 'w'), ensure_ascii=False, indent=1)
    for c in cards: print(c['name'], '| perf', sum(1 for p in c['perf'] if p['min']), '| guns', len(c['guns']), '| atk', len(c['atk']), '| pow', c['powRanges'], '| notes', len(c['notes']))
main()
