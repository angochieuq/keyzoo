# README contact sheets (docs/v3/*.webp) from the in-app art in app/ui/art/zoo.
# Run from the repository root: python tools/readme-sheets.py   (needs Node and Pillow, Windows fonts)
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFont

cat = json.loads(subprocess.check_output(['node', '-e', r'''
const g=require('./app/ui/game/core.js');
const z=require('fs').readFileSync('app/ui/zodiac.js','utf8');
const pets=[...z.matchAll(/\{id:'([a-z0-9]+)',chi:'([^']+)',name:'([^']+)'/g)].map(m=>({id:m[1],chi:m[2],name:m[1]==='gautrucdo'?'Quế':m[3]}));
process.stdout.write(JSON.stringify({pets,...g}));'''], encoding='utf-8'))
OUT = 'docs/v3'
ART = 'app/ui/art/zoo'
F = 'C:/Windows/Fonts/'
def font(b, s): return ImageFont.truetype(F + ('segoeuib.ttf' if b else 'segoeui.ttf'), s)
BG, CARD, INK, MUTED, LINE = '#fbf6ee', '#ffffff', '#2b2118', '#8a7a69', '#eadfcd'
RAR = {'common': ('Thường', '#9aa3ad'), 'rare': ('Hiếm', '#3b82f6'), 'epic': ('Cực hiếm', '#a855f7'), 'legend': ('Huyền thoại', '#f59e0b')}
W, PAD, GAP = 1800, 48, 16
money = lambda n: f'{n:,}'.replace(',', '.') + ' xu'

_m = ImageDraw.Draw(Image.new('RGB', (1, 1)))
def wrap(s, bold, size, w, lines, low):
    # shrink first, then wrap up to `lines`, then ellipsis
    for sz in range(size, low - 1, -1):
        f = font(bold, sz)
        if _m.textlength(s, font=f) <= w: return f, [s]
    out, f = [], font(bold, low)
    words = s.split(' ')
    while words and len(out) < lines:
        cur = words.pop(0)
        while words and _m.textlength(cur + ' ' + words[0], font=f) <= w: cur += ' ' + words.pop(0)
        out.append(cur)
    if words: out[-1] += ' ' + ' '.join(words)
    while _m.textlength(out[-1], font=f) > w: out[-1] = out[-1][:-2].rstrip() + '…'
    return f, out

def layout(it, cw, big):
    rows = []
    f, ls = wrap(it['name'], 1, 22 if big else 19, cw - 14, 2, 15)
    rows += [(l, f, INK) for l in ls]
    for sub in it.get('sub') or []:
        if not sub: continue
        f, ls = wrap(sub, 0, 17, cw - 14, 2, 14)
        rows += [(l, f, it.get('subc', MUTED)) for l in ls]
    return rows

def section_h(sec):
    cols = sec['cols']; cw = (W - 2 * PAD - (cols - 1) * GAP) / cols
    ih = cw * sec.get('aspect', 1)
    for it in sec['items']:
        if isinstance(it.get('sub'), str): it['sub'] = [it['sub']]
        it['_rows'] = layout(it, cw, cw > 150)
    n = max(len(it['_rows']) for it in sec['items'])
    rows = -(-len(sec['items']) // cols)
    ch = ih + 18 + n * 23 + 10
    return (64 if sec.get('title') else 8) + rows * (ch + GAP), cw, ih, ch

def sheet(name, title, subtitle, sections):
    H = 140 + sum(section_h(s)[0] for s in sections) + PAD
    im = Image.new('RGB', (W, int(H)), BG); d = ImageDraw.Draw(im)
    d.text((PAD, 36), title, font=font(1, 46), fill=INK)
    d.text((PAD, 98), subtitle, font=font(0, 24), fill=MUTED)
    y = 140
    for sec in sections:
        h, cw, ih, ch = section_h(sec)
        if sec.get('title'):
            d.text((PAD, y + 14), sec['title'], font=font(1, 28), fill=INK)
            if sec.get('note'):
                tw = d.textlength(sec['title'], font=font(1, 28))
                d.text((PAD + tw + 18, y + 20), sec['note'], font=font(0, 21), fill=MUTED)
        y0 = y + (64 if sec.get('title') else 8)
        for k, it in enumerate(sec['items']):
            r, c = divmod(k, sec['cols'])
            x, yy = PAD + c * (cw + GAP), y0 + r * (ch + GAP)
            border = it.get('border', LINE)
            d.rounded_rectangle([x, yy, x + cw, yy + ch], 18, fill=CARD, outline=border, width=3 if border != LINE else 2)
            pic = Image.open(f"{ART}/{it['img']}").convert('RGBA')
            pic.thumbnail((int(cw - 16), int(ih)), Image.LANCZOS)
            im.paste(pic, (int(x + (cw - pic.width) / 2), int(yy + 10 + (ih - pic.height) / 2)), pic)
            ty = yy + ih + 18
            for l, f, col in it['_rows']:
                d.text((x + cw / 2, ty + 11), l, font=f, fill=col, anchor='mm'); ty += 23
        y += h
    os.makedirs(OUT, exist_ok=True)
    im.save(f'{OUT}/{name}.webp', quality=88, method=6)
    print(name, im.size, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')

pets = cat['pets']
sheet('nhan-vat-3d', '29 nhân vật · 3D', '12 con giáp, Gấu trúc, Capybara và 15 bạn mới. Mỗi con đổi qua lại 2D và 3D trong Tạo hình.',
      [{'cols': 10, 'items': [{'img': f"pets/{p['id']}.webp", 'name': p['name'], 'sub': p['chi'] if p['chi'] != p['name'] else ''} for p in pets]}])
sheet('nhan-vat-2d', '29 nhân vật · 2D', 'Bản vẽ nét mực của cùng 29 nhân vật.',
      [{'cols': 10, 'items': [{'img': f"ink/{p['id']}.webp", 'name': p['name'], 'sub': p['chi'] if p['chi'] != p['name'] else ''} for p in pets]}])

rods = cat['ROD']
def pond_items(folder):
    return [{'img': f"{folder}/{p['id']}.webp", 'name': f"{i + 1}. {p['name']}",
             'sub': f"Cấp {p['lv']} · cần {rods[p['rod'] - 1]['name']}"} for i, p in enumerate(cat['PONDS'])]
sky = [{'img': f"weather/{s['id']}.webp", 'name': s['name'], 'sub': s['say']} for s in cat['SKY']]
sheet('canh-cau-3d', '9 vùng nước câu cá · 3D', 'Lên cấp và nâng cần để mở vùng mới. Thời tiết đổi tỉ lệ cá.',
      [{'cols': 3, 'aspect': 400 / 680, 'items': pond_items('maps')},
       {'title': 'Thời tiết', 'cols': 5, 'aspect': .6, 'items': sky}])
sheet('canh-cau-2d', '9 vùng nước câu cá · 2D', 'Cùng 9 vùng nước ở chế độ 2D.',
      [{'cols': 3, 'aspect': 526 / 900, 'items': pond_items('inkMaps')}])

order = list(RAR)
secs = []
for p in cat['PONDS']:
    fish = sorted([f for f in cat['FISH'] if f['pond'] == p['id']], key=lambda f: order.index(f['rarity']))
    counts = ' · '.join(f"{sum(f['rarity'] == r for f in fish)} {RAR[r][0].lower()}" for r in order if any(f['rarity'] == r for f in fish))
    secs.append({'title': p['name'], 'note': f"{len(fish)} mẫu: {counts}", 'cols': 12,
                 'items': [{'img': f"catch/{f['id']}.webp", 'name': f['name'], 'sub': RAR[f['rarity']][0], 'subc': RAR[f['rarity']][1], 'border': RAR[f['rarity']][1]} for f in fish]})
sheet('so-ca', f"Sổ cá · {len(cat['FISH'])} mẫu", 'Cá, cua, ốc và đồ vớt được ở 9 vùng nước. Viền màu: xám thường, xanh hiếm, tím cực hiếm, vàng huyền thoại.', secs)

sheet('can-cau', '10 cần câu', 'Cần tốt hơn chứa nhiều cá hơn, câu nhanh hơn và mở vùng nước mới.',
      [{'cols': 5, 'items': [{'img': f"rods/{os.path.basename(r['img'])}", 'name': r['name'],
                              'sub': ['Có sẵn' if not r['cost'] else money(r['cost']), f"Chứa {r['cap']} con · nhanh ×{r['speed']}"]} for r in rods]}])

sheet('moi-do-nghe', 'Mồi câu và đồ nghề', 'Mua ở cửa hàng khi đủ cấp. Đồ nghề có tác dụng ngay khi mua, không cần gắn.',
      [{'title': f"{len(cat['BAITS'])} loại mồi", 'cols': 11, 'items': [{'img': f"bait/{b['id']}.webp", 'name': b['name'], 'sub': f"Cấp {b['lv']} · {b['price']} xu"} for b in cat['BAITS']]},
       {'title': f"{len(cat['GEAR'])} món đồ nghề", 'cols': 9, 'items': [{'img': f"gear/{g['id']}.webp", 'name': g['name'], 'sub': [f"Cấp {g['lv']} · {money(g['price'])}", g['say']]} for g in cat['GEAR']]}])

slots = cat['SLOTS']
accs = cat['ACCS']
psec = [{'title': f"Phụ kiện · {slots[s]}", 'note': f"{sum(a['slot'] == s for a in accs)} món", 'cols': 11,
         'items': [{'img': f"acc/{a['id']}.webp", 'name': a['name'], 'sub': [f"Cấp {a['lv']} · {money(a['price'])}", a['say']]} for a in accs if a['slot'] == s]} for s in slots]
psec.append({'title': 'Đồ từ trứng', 'note': f"{len(cat['ITEMS'])} món, đồ sưu tầm, bán lấy xu", 'cols': 13,
             'items': [{'img': f"prize/{a['id']}.webp", 'name': a['name']} for a in cat['ITEMS']]})
sheet('phu-kien', f"{len(accs)} phụ kiện và {len(cat['ITEMS'])} món từ trứng", 'Đeo cho pet trong Tạo hình. Nhiều món tăng tỉ lệ câu cá.', psec)
