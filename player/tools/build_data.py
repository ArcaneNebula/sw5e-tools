import json, os, re, glob, sys
P = sys.argv[1]; OUT = sys.argv[2]
LANG = json.load(open(os.path.join(P, '..', 'static', 'lang', 'en.json')))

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
    h = re.sub(r'\s*(class|style)="[^"]*"', '', h)
    h = re.sub(r'<p>\s*</p>', '', h)
    h = re.sub(r'\n\s*', '\n', h)
    return h.strip()

def ref(uuid): return uuid.split('.')[-1]

ACT_PAT = [
    ('bonus', re.compile(r'bonus action', re.I)),
    ('reaction', re.compile(r'\breaction\b', re.I)),
    ('action', re.compile(r'\b(?:use|take|as|using|spend) (?:an|your) action\b', re.I)),
]
def acts(s):
    a = set()
    t = (s.get('activation') or {}).get('type')
    if t in ('action', 'bonus', 'reaction'): a.add(t)
    elif t in ('minute', 'hour'): a.add('long')
    elif t == 'special': a.add('special')
    txt = re.sub(r'<[^>]+>', ' ', (s.get('description') or {}).get('value') or '')
    for k, p in ACT_PAT:
        if p.search(txt): a.add(k)
    if not (a & {'action','bonus','reaction'}) and TRIG.search(txt): a.add('trigger')
    return sorted(a)
TRIG = re.compile(r"\bwhen(?:ever)? you (?:hit|make|take|roll|cast|deal|score|reduce|fail|miss|are hit|expend)|\bonce (?:per|on each of your) turn|\bno action required|\bwhen a creature (?:you can see )?(?:hits|attacks|targets)", re.I)

FEAT = {}
def add_feature(d, cat, extra=None):
    s = d['system']
    u = s.get('uses') or {}
    f = {'n': d['name'], 'c': cat, 'd': clean(s['description']['value']), 'a': acts(s)}
    if s.get('requirements'): f['r'] = s['requirements']
    if u.get('max') and u.get('per') in ('sr', 'lr', 'day', 'charges'):
        f['u'] = [str(u['max']), u['per']]
    if s.get('source'): f['s'] = s['source']
    dm = [[x[0], x[1] or ''] for x in (s.get('damage') or {}).get('parts', []) if x and x[0]]
    if dm: f['dm'] = dm
    if s.get('actionType') in ('mwak', 'rwak', 'mpak', 'rpak', 'msak', 'rsak'): f['atk'] = s['actionType']
    if (s.get('save') or {}).get('ability'): f['sv'] = s['save']['ability']
    if extra: f.update(extra)
    FEAT[d['_id']] = f

for cat, pat in [('class', 'classfeatures/**/*.json'), ('archetype', 'archetypefeatures/**/*.json'),
                 ('species', 'speciesfeatures/**/*.json'), ('feat', 'feats/**/*.json'),
                 ('invocation', 'invocations/**/*.json'), ('maneuver', 'maneuvers/**/*.json'),
                 ('fightingstyle', 'fightingstyles/**/*.json'), ('fightingmastery', 'fightingmasteries/**/*.json'),
                 ('lightsaberform', 'lightsaberforms/**/*.json')]:
    for d in load(pat):
        extra = None
        if cat == 'maneuver':
            extra = {'mt': d['system'].get('maneuverType') or d['system'].get('type', {}).get('value')}
        if cat == 'invocation':
            extra = {'it': (d['system'].get('type') or {}).get('subtype') or (d['system'].get('type') or {}).get('value')}
        add_feature(d, cat, extra)

def advancements(adv):
    feats, choices, scales, traits = {}, [], [], []
    for a in adv:
        c = a.get('configuration') or {}
        lvl = a.get('level', 0) or 0
        if a['type'] == 'ItemGrant':
            feats.setdefault(str(lvl), []).extend(ref(x) for x in c.get('items', []) if ref(x) in FEAT)
        elif a['type'] == 'ItemChoice' and c.get('type') != 'archetype':
            choices.append({'t': a.get('title') or 'Choice', 'lv': c.get('choices', {}), 'p': [ref(x) for x in c.get('pool', []) if ref(x) in FEAT]})
        elif a['type'] == 'ScaleValue':
            scales.append({'id': c['identifier'], 't': a.get('title'), 'ty': c['type'], 's': c['scale']})
        elif a['type'] == 'Trait':
            traits.append({'lv': lvl, 'g': c.get('grants', []), 'ch': c.get('choices', []), 't': a.get('title')})
        elif a['type'] == 'AbilityScoreImprovement':
            traits.append({'lv': lvl, 'asi': c.get('fixed', {}), 'pts': c.get('points', 0)})
        elif a['type'] == 'Size':
            traits.append({'lv': lvl, 'size': c.get('sizes', [])})
    return feats, choices, scales, traits

CLASSES = {}
for d in load('classes/*.json'):
    s = d['system']; f, ch, sc, tr = advancements(s['advancement'])
    CLASSES[s['identifier']] = {'n': d['name'], 'hd': s['hitDice'], 'saves': s['saves'], 'sk': {'n': s['skills']['number'], 'c': s['skills']['choices']},
        'pc': {'force': s['powercasting']['force'], 'tech': s['powercasting']['tech']}, 'sup': float(s['superiority']['progression'] or 0),
        'f': f, 'ch': ch, 'sc': sc, 'tr': [t for t in tr if t.get('t') != 'Multiclass Proficiencies'], 'mc': [t for t in tr if t.get('t') == 'Multiclass Proficiencies'],
        'd': clean(s['description']['value']), 'src': s.get('source')}

ARCH = {}
for d in load('archetypes/**/*.json'):
    s = d['system']; f, ch, sc, tr = advancements(s['advancement'])
    ARCH[d['_id']] = {'n': d['name'], 'cls': s.get('classIdentifier'), 'pc': {'force': s['powercasting']['force'], 'tech': s['powercasting']['tech']},
        'sup': float((s.get('superiority') or {}).get('progression') or 0), 'f': f, 'ch': ch, 'sc': sc, 'tr': tr, 'd': clean(s['description']['value']), 'src': s.get('source')}

SPECIES = {}
for d in load('species/*.json'):
    s = d['system']; f, ch, sc, tr = advancements(s['advancement'])
    SPECIES[d['_id']] = {'n': d['name'], 'f': [x for v in f.values() for x in v], 'tr': tr, 'mv': s.get('movement') or {}, 'se': s.get('senses') or {},
        'droid': (s.get('details') or {}).get('isDroid', False), 'd': clean(s['description']['value']), 'src': s.get('source')}

BACK = {}
for d in load('backgrounds/*.json'):
    s = d['system']; f, ch, sc, tr = advancements(s['advancement'])
    BACK[d['_id']] = {'n': d['name'], 'sk': s['skillProficiencies']['value'], 'tool': s['toolProficiencies']['value'], 'lang': s['languages']['value'],
        'eq': s['equipment']['value'], 'fn': s['featureName']['value'], 'ft': clean(s['featureText']['value']), 'ch': ch, 'src': s.get('source')}

POWERS = {}
for kind, pat in [('force', 'forcepowers/**/*.json'), ('tech', 'techpowers/**/*.json')]:
    for d in load(pat):
        s = d['system']; r = s.get('range') or {}; du = s.get('duration') or {}; act = s.get('activation') or {}
        POWERS[d['_id']] = {'n': d['name'], 'k': kind, 'l': s.get('level', 0), 'sch': s.get('school'),
            'at': act.get('type'), 'ac': act.get('cost'), 'cond': act.get('condition') or '',
            'rg': ((str(r.get('value')) + ' ' + (r.get('units') or '')).strip() if r.get('value') else (r.get('units') or '')),
            'du': ((str(du.get('value')) + ' ' + (du.get('units') or '')).strip() if du.get('value') else (du.get('units') or '')),
            'conc': bool((s.get('components') or {}).get('concentration')), 'req': s.get('requirements') or '',
            'dm': [[x[0], x[1] or ''] for x in (s.get('damage') or {}).get('parts', []) if x and x[0]],
            'up': [(s.get('scaling') or {}).get('mode'), (s.get('scaling') or {}).get('formula')] if (s.get('scaling') or {}).get('mode') not in (None, 'none') else None,
            'atk': s.get('actionType'), 'sv': (s.get('save') or {}).get('ability') or '', 'd': clean(s['description']['value']), 'src': s.get('source')}

PROP = {}
for k, v in LANG.items():
    m = re.match(r'SW5E\.WeaponProperty(\w\w\w)Full$', k)
    if m: PROP[m.group(1).lower()] = {'n': v, 'd': LANG.get(f'SW5E.WeaponProperty{m.group(1)}Desc', '')}
for k, v in LANG.items():
    m = re.match(r'SW5E\.ArmorProperty(\w+)Full$', k)
    if m: PROP['a_' + m.group(1).lower()] = {'n': v, 'd': LANG.get(f'SW5E.ArmorProperty{m.group(1)}Desc', '')}

ITEMS = {}
for cat, pat in [('blaster', 'blasters/**/*.json'), ('lightweapon', 'lightweapons/**/*.json'), ('vibroweapon', 'vibroweapons/**/*.json'),
                 ('armor', 'armor/**/*.json'), ('gear', 'adventuringgear/**/*.json'), ('consumable', 'consumables/**/*.json'),
                 ('explosive', 'explosives/**/*.json'), ('ammo', 'ammo/**/*.json'), ('kit', 'kits/**/*.json'), ('implement', 'implements/**/*.json'),
                 ('enhanced', 'enhanceditems/**/*.json'), ('gamingset', 'gamingsets/**/*.json'), ('instrument', 'musicalinstruments/**/*.json')]:
    for d in load(pat):
        s = d['system']
        it = {'n': d['name'], 'c': cat, 'cost': (s.get('price') or {}).get('value') if isinstance(s.get('price'), dict) else s.get('price'), 'wt': s.get('weight'),
              'd': clean((s.get('description') or {}).get('value'))}
        if d['type'] == 'weapon':
            dm = s.get('damage') or {}
            it.update({'wt_': s.get('weaponType'), 'dmg': [[p[0], p[1]] for p in dm.get('parts', [])], 'ver': dm.get('versatile') or '',
                       'pr': {k: v for k, v in (s.get('properties') or {}).items() if v}, 'at': s.get('actionType'),
                       'rg': [((s.get('range') or {}).get('value')), ((s.get('range') or {}).get('long'))]})
        ar = s.get('armor') or {}
        if d['type'] == 'equipment' and ar.get('type') in ('light', 'medium', 'heavy', 'shield'):
            it.update({'ac': ar.get('value'), 'aty': ar.get('type'), 'dex': ar.get('dex'), 'str': s.get('strength'), 'stl': bool(s.get('stealth')),
                       'pr': {k: v for k, v in (s.get('properties') or {}).items() if v}})
        if len(it['d']) > 3000: it['d'] = it['d'][:3000] + '…'
        ITEMS[d['_id']] = it

COND = {}
for d in load('conditions/**/*.json', True):
    COND[d['_id']] = {'n': d['name'], 'd': clean(''.join((pg.get('text') or {}).get('content') or '' for pg in d.get('pages', [])))}

data = {'classes': CLASSES, 'archetypes': ARCH, 'species': SPECIES, 'backgrounds': BACK, 'features': FEAT, 'powers': POWERS,
        'items': ITEMS, 'props': PROP, 'conditions': COND}
js = 'window.SW5E=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';'
open(OUT, 'w').write(js)
print({k: len(v) for k, v in data.items()}, len(js) // 1024, 'KB')
