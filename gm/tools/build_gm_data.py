"""Build data.js for the SW5e GM Tracker from the SW5e Foundry VTT packs.
Usage: git clone https://github.com/sw5e-foundry/sw5e && python3 tools/build_gm_data.py sw5e/packs data.js
"""
import json, os, re, glob, sys
P = sys.argv[1]; OUT = sys.argv[2]


def load(pattern, raw=False):
    out = []
    for f in sorted(glob.glob(os.path.join(P, pattern), recursive=True)):
        d = json.load(open(f))
        if 'system' in d or (raw and 'pages' in d): out.append(d)
    return out


def clean(h):
    if not h: return ''
    h = re.sub(r'@(?:Compendium|UUID)\[[^\]]*\]\{([^}]*)\}', r'\1', h)
    h = re.sub(r'@(?:Compendium|UUID)\[[^\]]*\]', '', h)
    h = re.sub(r'\[\[/r(?:oll)?\s*([^\]]*?)\]\](?:\{([^}]*)\})?', lambda m: m.group(2) or m.group(1), h)
    h = re.sub(r'\[\[([^\]]*)\]\]', r'\1', h)
    h = re.sub(r'<img[^>]*>', '', h)
    h = re.sub(r'\s*(class|style|width|height|border|cellpadding|cellspacing)="[^"]*"', '', h)
    h = re.sub(r'<span>([^<]*)</span>', r'\1', h)
    h = re.sub(r'<p>\s*(<p>)?', '<p>', h); h = re.sub(r'(</p>\s*)+', '</p>', h)
    h = re.sub(r'<p>\s*</p>|<p><strong></strong>', '', h)
    h = re.sub(r'\n\s*', '\n', h)
    return h.strip()


def txt(h): return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h or '')).strip()


def num(v, d=0):
    if isinstance(v, bool): return int(v)
    if isinstance(v, (int, float)): return int(v) if float(v).is_integer() else v
    try: return int(v)
    except Exception:
        try: return float(v)
        except Exception: return d


SIZE = {'tiny': 'Tiny', 'sm': 'Small', 'med': 'Medium', 'lg': 'Large', 'huge': 'Huge', 'grg': 'Gargantuan'}
SKN = {'acr': 'Acrobatics', 'ani': 'Animal Handling', 'ath': 'Athletics', 'dec': 'Deception', 'ins': 'Insight', 'itm': 'Intimidation',
       'inv': 'Investigation', 'lor': 'Lore', 'med': 'Medicine', 'nat': 'Nature', 'pil': 'Piloting', 'prc': 'Perception', 'prf': 'Performance',
       'per': 'Persuasion', 'slt': 'Sleight of Hand', 'ste': 'Stealth', 'sur': 'Survival', 'tec': 'Technology'}
ABL = ['str', 'dex', 'con', 'int', 'wis', 'cha']

# ---------- powers (needed first so monster powers can link) ----------
POWERS = {}; PNAME = {}
for kind, pat in [('force', 'forcepowers/**/*.json'), ('tech', 'techpowers/**/*.json')]:
    for d in load(pat):
        s = d['system']; r = s.get('range') or {}; du = s.get('duration') or {}; act = s.get('activation') or {}
        POWERS[d['_id']] = {'n': d['name'], 'k': kind, 'l': s.get('level', 0), 'sch': s.get('school'), 'at': act.get('type'), 'ac': act.get('cost'),
            'rg': ((str(r.get('value')) + ' ' + (r.get('units') or '')).strip() if r.get('value') else (r.get('units') or '')),
            'du': ((str(du.get('value')) + ' ' + (du.get('units') or '')).strip() if du.get('value') else (du.get('units') or '')),
            'conc': bool((s.get('components') or {}).get('concentration')),
            'dm': [[x[0], x[1] or ''] for x in (s.get('damage') or {}).get('parts', []) if x and x[0]],
            'sv': (s.get('save') or {}).get('ability') or '', 'atk': s.get('actionType') or '', 'd': clean(s['description']['value'])}
        PNAME[d['name'].lower()] = d['_id']

# ---------- monsters ----------
MON = {}
seen = set()
files = sorted(glob.glob(os.path.join(P, 'monsters/**/*.json'), recursive=True)) + sorted(glob.glob(os.path.join(P, 'monsters_temp/**/*.json'), recursive=True))
for f in files:
    d = json.load(open(f))
    if 'system' not in d or d['name'] in seen: continue
    seen.add(d['name'])
    s = d['system']; a = s['attributes']; de = s['details']; tr = s['traits']
    prof = num(a.get('prof'), 2)
    ab = {k: num((s['abilities'].get(k) or {}).get('value'), 10) for k in ABL}
    mod = {k: (v - 10) // 2 for k, v in ab.items()}
    saves = {k: mod[k] + prof * num(s['abilities'][k].get('proficient')) for k in ABL if num(s['abilities'][k].get('proficient'))}
    skills = {}
    for k, v in (s.get('skills') or {}).items():
        if num(v.get('value')) and k in SKN:
            skills[SKN[k]] = mod.get(v.get('ability'), 0) + int(prof * num(v.get('value')))
    mv = a.get('movement') or {}
    speed = ', '.join(([f"{mv['walk']} ft."] if mv.get('walk') else []) + [f"{k} {mv[k]} ft." + (' (hover)' if k == 'fly' and mv.get('hover') else '') for k in ('burrow', 'climb', 'fly', 'swim') if mv.get(k)]) or '0 ft.'
    se = a.get('senses') or {}
    senses = ', '.join([f"{k} {se[k]} ft." for k in ('blindsight', 'darkvision', 'tremorsense', 'truesight') if se.get(k)] + ([se['special']] if se.get('special') else []))
    pp = 10 + mod['wis'] + (skills.get('Perception', mod['wis']) - mod['wis'])
    def tl(key):
        t = tr.get(key) or {}
        return ', '.join([x for x in (t.get('value') or [])] + ([t['custom']] if t.get('custom') else []))
    lang = tr.get('languages') or {}
    ty = de.get('type') or {}
    acd = a.get('ac') or {}
    items = []
    fp = tp = 0
    for it in d.get('items', []):
        x = it['system']; desc = clean((x.get('description') or {}).get('value'))
        act = (x.get('activation') or {}).get('type') or ''
        e = {'n': it['name']}
        if it['type'] == 'power':
            pid = PNAME.get(it['name'].lower())
            e.update({'t': 'power', 'l': x.get('level', 0), 'k': 'tech' if x.get('school') == 'tec' else 'force'})
            if pid: e['id'] = pid
            else: e['d'] = desc
            pr = x.get('preparation') or {}
            if pr.get('mode') == 'innate' or (x.get('uses') or {}).get('max'):
                u = x.get('uses') or {}
                if u.get('max'): e['u'] = [str(u['max']), u.get('per') or 'day']
            items.append(e); continue
        e['t'] = act if act in ('action', 'bonus', 'reaction', 'legendary', 'lair') else ('special' if act in ('minute', 'hour', 'day', 'special') else 'trait')
        e['d'] = desc
        m = re.search(r'(?:Weapon|Power|Force|Tech) Attack\W*?([+-]\s*\d+)', txt(desc), re.I) or re.search(r'Attack:?\s*</em>\s*([+-]\s*\d+)', desc)
        if x.get('actionType') in ('mwak', 'rwak', 'mpak', 'rpak', 'msak', 'rsak'):
            if m: e['hit'] = int(m.group(1).replace(' ', ''))
            else:
                abil = x.get('ability') or ('dex' if x.get('actionType', '')[0] == 'r' else 'str')
                e['hit'] = mod.get(abil, 0) + prof + num(x.get('attackBonus'))
        dm = [[p[0], p[1] or ''] for p in (x.get('damage') or {}).get('parts', []) if p and p[0]]
        if dm: e['dm'] = dm
        sv = x.get('save') or {}
        if sv.get('ability'):
            dc = sv.get('dc')
            if not dc:
                mm = re.search(r'DC\s*(\d+)', txt(desc))
                dc = int(mm.group(1)) if mm else None
            e['sv'] = [sv['ability'], dc]
        rc = x.get('recharge') or {}
        if rc.get('value'): e['rc'] = num(rc['value'])
        else:
            mm = re.search(r'Recharge (\d)(?:\s*[-–]\s*6)?', it['name'])
            if mm: e['rc'] = int(mm.group(1))
        u = x.get('uses') or {}
        if num(u.get('max')): e['u'] = [str(u['max']), u.get('per') or 'day']
        else:
            mm = re.search(r'\((\d+)/(Day|Short Rest|Long Rest|Turn)', it['name'], re.I)
            if mm: e['u'] = [mm.group(1), mm.group(2).lower()]
        if e['t'] == 'legendary':
            mm = re.search(r'Costs (\d) Actions', it['name'], re.I)
            e['lc'] = int(mm.group(1)) if mm else 1
        if it['type'] == 'equipment' and e['t'] == 'trait': e['t'] = 'gear'
        t2 = txt(desc)
        mm = re.search(r'has (\d+) force points', t2, re.I) or re.search(r'(\d+) force points', t2, re.I)
        if mm and 'cast' in t2.lower(): fp = max(fp, int(mm.group(1)))
        mm = re.search(r'has (\d+) tech points', t2, re.I) or re.search(r'(\d+) tech points', t2, re.I)
        if mm and 'cast' in t2.lower(): tp = max(tp, int(mm.group(1)))
        items.append(e)
    res = s.get('resources') or {}
    bio = clean((de.get('biography') or {}).get('value'))
    if len(bio) > 2500: bio = bio[:2500] + '…'
    m = {'n': d['name'], 'cr': num(de.get('cr')), 'xp': num((de.get('xp') or {}).get('value')),
         'ty': ty.get('value') or '', 'st': ty.get('subtype') or '', 'sw': ty.get('swarm') or '', 'sz': SIZE.get(tr.get('size'), tr.get('size') or ''),
         'al': de.get('alignment') or '', 'ac': num(acd.get('flat')) or num(acd.get('value')) or 10, 'acn': acd.get('formula') or '',
         'hp': num((a.get('hp') or {}).get('max')), 'hpf': (a.get('hp') or {}).get('formula') or '', 'sp': speed, 'ab': ab, 'pb': prof}
    if saves: m['sv'] = saves
    if skills: m['sk'] = skills
    if senses: m['se'] = senses
    m['pp'] = pp
    for k, lab in (('di', 'di'), ('dr', 'dr'), ('dv', 'dv'), ('ci', 'ci')):
        v = tl(k)
        if v: m[lab] = v
    lv = ', '.join((lang.get('value') or []) + ([lang['custom']] if lang.get('custom') else []))
    if lv: m['lg'] = lv
    ini = (a.get('init') or {})
    m['init'] = mod['dex'] + num(ini.get('bonus'))
    if num((res.get('legact') or {}).get('max')): m['la'] = num(res['legact']['max'])
    if num((res.get('legres') or {}).get('max')): m['lr'] = num(res['legres']['max'])
    if (res.get('lair') or {}).get('value'): m['lair'] = num(res['lair'].get('initiative'), 20)
    if fp: m['fp'] = fp
    if tp: m['tp'] = tp
    m['it'] = items
    m['src'] = de.get('source') or ''
    if bio: m['bio'] = bio
    if de.get('environment'): m['env'] = de['environment']
    MON[d['_id']] = m

# ---------- species / classes / archetypes / backgrounds (names + descriptions) ----------
SPECIES = {d['_id']: {'n': d['name'], 'd': clean(d['system']['description']['value'])[:6000]} for d in load('species/*.json')}
CLASSES = {d['system']['identifier']: {'n': d['name'], 'hd': d['system']['hitDice']} for d in load('classes/*.json')}
ARCH = {d['_id']: {'n': d['name'], 'cls': d['system'].get('classIdentifier')} for d in load('archetypes/**/*.json')}

# ---------- items with rarity ----------
ITEMS = {}
for cat, pat in [('blaster', 'blasters/**/*.json'), ('lightweapon', 'lightweapons/**/*.json'), ('vibroweapon', 'vibroweapons/**/*.json'),
                 ('armor', 'armor/**/*.json'), ('gear', 'adventuringgear/**/*.json'), ('consumable', 'consumables/**/*.json'),
                 ('explosive', 'explosives/**/*.json'), ('ammo', 'ammo/**/*.json'), ('kit', 'kits/**/*.json'), ('implement', 'implements/**/*.json'),
                 ('enhanced', 'enhanceditems/**/*.json'), ('gamingset', 'gamingsets/**/*.json'), ('instrument', 'musicalinstruments/**/*.json'),
                 ('modification', 'modifications/**/*.json')]:
    for d in load(pat):
        s = d['system']; pr = s.get('price')
        cost = (pr or {}).get('value') if isinstance(pr, dict) else pr
        rar = (s.get('rarity') or '').lower() or 'standard'
        if rar not in ('standard', 'premium', 'prototype', 'advanced', 'legendary', 'artifact'): rar = 'standard'
        it = {'n': d['name'], 'c': cat, 'r': rar, 'cost': num(cost), 'wt': s.get('weight'), 'd': clean((s.get('description') or {}).get('value'))}
        if len(it['d']) > 2500: it['d'] = it['d'][:2500] + '…'
        sub = (s.get('type') or {}).get('value') if isinstance(s.get('type'), dict) else ''
        if cat == 'enhanced': it['ty'] = d['type'] if not sub else sub
        ITEMS[d['_id']] = it

COND = {}
for d in load('conditions/**/*.json', True):
    COND[d['_id']] = {'n': d['name'], 'd': clean(''.join((pg.get('text') or {}).get('content') or '' for pg in d.get('pages', [])))}

data = {'monsters': MON, 'powers': POWERS, 'species': SPECIES, 'classes': CLASSES, 'archetypes': ARCH, 'items': ITEMS, 'conditions': COND}
js = 'window.GMDATA=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';'
open(OUT, 'w').write(js)
print({k: len(v) for k, v in data.items()}, len(js) // 1024, 'KB')
