#!/usr/bin/env python3
"""把 photos/01 到 photos/12 里的原图、原视频，做成网页能用的样子，并写好 content/photos.js。

用法（在模板的根目录）：
    python3 tools/photos.py

- 只读原图，不改原图。结果放在 img/ 和 video/
- 去掉照片里的定位和相机信息，再放进网页
- 照片的日期从拍摄时间读，读不到就看文件名里有没有日期（例如 01.18 海边.jpg）。视频先看文件名，再看文件里的时间。都没有就空着，并在最后列出来
- 可以反复运行。在 content/photos.js 里手动改过的日期、裁切重点、注释、预览标记都会保留

需要：Python 3 和 Pillow（pip install pillow）。
HEIC 照片：Mac 自带就能转；其他系统需要 pip install pillow-heif。
视频：有 ffmpeg 就用 ffmpeg；Mac 没有 ffmpeg 也能转；都没有的话，mp4 会原样复制，别的格式跳过。
"""
import calendar, colorsys, datetime, json, mmap, os, re, shutil, struct, subprocess, sys, tempfile, unicodedata, zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit('缺少 Pillow，请先运行：pip install pillow')
try:
    import pillow_heif
    pillow_heif.register_heif_opener()
    HEIF = True
except ImportError:
    HEIF = False

for _s in (sys.stdout, sys.stderr):      # 有的 Windows 电脑默认编码打不出中文
    if hasattr(_s, 'reconfigure'):
        _s.reconfigure(encoding='utf-8', errors='replace')

ROOT = Path(__file__).resolve().parent.parent
SRC, IMG, VID, OUT = ROOT / 'photos', ROOT / 'img', ROOT / 'video', ROOT / 'content' / 'photos.js'
PHOTO, VIDEO = {'.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'}, {'.mp4', '.mov', '.m4v'}
KEEP = ('date', 'pos', 'cover', 'notes')          # 手动改过的这几项，重新运行时保留
has = shutil.which


def run(*a):
    return subprocess.run([str(x) for x in a], capture_output=True, text=True, encoding='utf-8', errors='replace')


def old_list():
    """读回上一次的清单，好保留手动改过的内容"""
    if not OUT.exists():
        return {}
    s = OUT.read_text(encoding='utf8')
    m = re.search(r'window\.PHOTOS\s*=\s*(\{.*\})\s*;?\s*$', s, re.S)
    try:
        d = json.loads(m.group(1)) if m else {}
    except json.JSONDecodeError as e:
        sys.exit(f'content/photos.js 不是标准的 JSON，先改好再运行（第 {e.lineno} 行：{e.msg}）')
    return {p['src']: p for v in d.values() for p in v.get('list', []) if 'src' in p}


def open_image(f):
    if f.suffix.lower() in ('.heic', '.heif') and not HEIF:
        if not has('sips'):
            raise RuntimeError('转不了 HEIC，请先运行：pip install pillow-heif')
        with tempfile.TemporaryDirectory() as t:
            o = Path(t) / 'a.jpg'
            r = run('sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '92', f, '--out', o)
            if not o.exists():
                raise RuntimeError(r.stderr.strip()[:120] or 'HEIC 转换失败')
            im = Image.open(o)
            im.load()
            return im
    im = Image.open(f)
    im.load()
    return im


def from_name(f, year):
    """文件名里的日期：2026-01-18、20260118、01.18、1月18"""
    for p, full in ((r'(?<!\d)(20\d\d)[-_.年]?(\d{1,2})[-_.月]?(\d{1,2})(?=\D|$|\d{6}(?:\d{3})?(?!\d))', True), (r'(?<!\d)(\d{1,2})[.月](\d{1,2})(?!\d)', False)):
        m = re.search(p, f.stem)
        if m:
            y, a, b = (int(m[1]), int(m[2]), int(m[3])) if full else (year, int(m[1]), int(m[2]))
            if 1 <= a <= 12 and 1 <= b <= 31:
                return y, a, b
    return None


def label(d, year):
    """同一年写 01.18，前一年的写全 2025.12.31，网页会把它单独放在 1 号前面"""
    if not d:
        return ''
    y, m, dd = d
    return f'{m:02d}.{dd:02d}' if y == year else f'{y}.{m:02d}.{dd:02d}'


def save_sizes(im, key):
    """大图、中图、缩略图。重新画一张新图再存，原图里的定位等信息就不会跟过来"""
    im = ImageOps.exif_transpose(im)
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        bg = Image.new('RGBA', im.size, '#FEFEFE')
        im = Image.alpha_composite(bg, im)
    im = im.convert('RGB')
    clean = Image.new('RGB', im.size)
    clean.paste(im)
    big = clean.copy()
    big.thumbnail((1800, 1800), Image.LANCZOS)
    big.save(IMG / f'{key}.jpg', quality=84)
    mid = big.copy()
    mid.thumbnail((1100, 1100), Image.LANCZOS)
    mid.save(IMG / 'm' / f'{key}.jpg', quality=85)
    z = 320 / min(big.size)
    small = big.resize((max(1, round(big.width * z)), max(1, round(big.height * z))), Image.LANCZOS) if z < 1 else big
    small.save(IMG / 's' / f'{key}.jpg', quality=78)
    return big.size


def fresh(f, *outs):
    return all(o.exists() and o.stat().st_mtime >= f.stat().st_mtime for o in outs)


def do_photo(f, key, year):
    im = open_image(f)
    e = im.getexif()
    s = e.get_ifd(0x8769).get(36867) or e.get(306) or ''
    m = re.match(r'(\d{4}):(\d\d):(\d\d)', str(s))
    date = tuple(map(int, m.groups())) if m and int(m[1]) > 1990 else None
    outs = (IMG / f'{key}.jpg', IMG / 'm' / f'{key}.jpg', IMG / 's' / f'{key}.jpg')
    size = Image.open(outs[0]).size if fresh(f, *outs) else save_sizes(im, key)
    return dict(w=size[0], h=size[1]), date or from_name(f, year)


def video_info(f):
    """拍摄日期和秒数，直接从视频文件里读。手机拍的会写当地时间，没有就用文件头里的时间；都没有就算不知道"""
    date, sec = None, 0
    with open(f, 'rb') as h, mmap.mmap(h.fileno(), 0, access=mmap.ACCESS_READ) as d:
        i = d.find(b'mvhd')
        if i >= 0:
            made, _, scale, dur = struct.unpack('>QQIQ', d[i + 8:i + 36]) if d[i + 4] == 1 else struct.unpack('>IIII', d[i + 8:i + 24])
            sec = dur / scale if scale else 0
            if made > 3000000000:      # 从 1904 年算起的秒数，太小说明没写
                a = datetime.datetime.fromtimestamp(made - 2082844800)
                date = a.year, a.month, a.day
        i = d.find(b'com.apple.quicktime.creationdate')
        m = re.compile(rb'(20\d\d)-(\d\d)-(\d\d)T\d\d:\d\d:\d\d').search(d, i) if i >= 0 else None
        if m:
            date = tuple(int(x) for x in m.groups())
    return date, sec


def do_video(f, key, year):
    dst = VID / f'{key}.mp4'
    if not fresh(f, dst):
        if has('ffmpeg'):
            run('ffmpeg', '-y', '-i', f, '-map_metadata', '-1', '-vf', "scale='min(1920,iw)':-2", '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart', dst)
        elif has('avconvert'):
            run('avconvert', '-s', f, '-o', dst, '-p', 'Preset1920x1080', '--replace')
        elif f.suffix.lower() == '.mp4':
            shutil.copyfile(f, dst)
            print(f'  注意：{f.name} 是原样复制的，里面可能还有拍摄地点。装了 ffmpeg 再运行一次就会去掉')
        if not dst.exists():
            raise RuntimeError('视频转不了，请安装 ffmpeg')
    date, sec = video_info(f)
    length = f'{round(sec) // 60}:{round(sec) % 60:02d}' if sec else ''
    date = from_name(f, year) or date
    cover = IMG / f'{key}.jpg'
    if not fresh(f, cover):
        with tempfile.TemporaryDirectory() as t:
            t = Path(t)
            if has('ffmpeg'):
                run('ffmpeg', '-y', '-ss', '0.5', '-i', dst, '-frames:v', '1', t / 'c.png')
                if not (t / 'c.png').exists():
                    run('ffmpeg', '-y', '-i', dst, '-frames:v', '1', t / 'c.png')
            elif has('qlmanage'):
                run('qlmanage', '-t', '-s', '1600', '-o', t, dst)
            got = list(t.glob('*.png'))
            im = Image.open(got[0]).convert('RGB') if got else Image.new('RGB', (1280, 720), '#E5E4E1')
            save_sizes(im, key)
    w, h = Image.open(cover).size
    return dict(w=w, h=h, v=f'video/{key}.mp4', len=length), date


def palette(keys, n=6):
    """从这个月的照片里挑六个颜色"""
    keys = keys[:24]
    im = Image.new('RGB', (120 * len(keys), 120))
    for i, k in enumerate(keys):
        im.paste(Image.open(IMG / 's' / f'{k}.jpg').convert('RGB').resize((120, 120)), (120 * i, 0))
    q = im.quantize(28, method=Image.Quantize.MEDIANCUT)
    p, cs = q.getpalette(), []
    for cnt, i in q.getcolors():
        rgb = tuple(p[i * 3:i * 3 + 3])
        _, l, s = colorsys.rgb_to_hls(*(x / 255 for x in rgb))
        cs.append((s * (1 - abs(2 * l - 1)) * cnt ** .35, l, rgb))
    out = []
    for far in (2600, 1800, 1100, 600, 0):
        out = []
        for _, l, c in sorted(cs, reverse=True):
            if .22 < l < .82 and all(sum((a - b) ** 2 for a, b in zip(c, o)) > far for o in out):
                out.append(c)
            if len(out) == n:
                return ['#%02X%02X%02X' % c for c in out]
    return ['#%02X%02X%02X' % c for c in out]


def main():
    s = (ROOT / 'content' / 'content.js').read_text(encoding='utf8')
    m = re.search(r'^\s*year:\s*(\d{4})', s, re.M)
    year = int(m[1]) if m else 2026
    old, data, nodate, odd, fail = old_list(), {}, [], [], []
    for d in (IMG, IMG / 'm', IMG / 's', VID):
        d.mkdir(parents=True, exist_ok=True)
    jobs = []
    for n in range(1, 13):
        folder = SRC / f'{n:02d}'
        for f in sorted(folder.iterdir()) if folder.is_dir() else []:
            ext = f.suffix.lower()
            if f.name.startswith('.') or not f.is_file():
                continue
            if ext not in PHOTO | VIDEO:
                fail.append((f, '不认识这种格式'))
                continue
            base = re.sub(r'[^a-z0-9]+', '-', f.stem.lower()).strip('-')[:24] or 'photo'
            # 后面这串跟着文件名和大小走，以后再加照片、换照片都不会对错图
            tag = zlib.crc32(f'{unicodedata.normalize("NFC", f.name)}|{f.stat().st_size}'.encode())
            key = f'{n:02d}-{base}-{tag:08x}'
            jobs.append((n, f, key, ext in VIDEO))

    def work(j):
        n, f, key, video = j
        try:
            return j, (do_video if video else do_photo)(f, key, year), None
        except Exception as e:
            return j, None, str(e)

    with ThreadPoolExecutor(min(4, os.cpu_count() or 1)) as ex:
        results = list(ex.map(work, jobs))
    for (n, f, key, video), r, err in results:
        if err:
            fail.append((f, err))
            continue
        info, date = r
        src = f'{n:02d}/{f.name}'
        p = dict(k=key, src=src, date=label(date, year), pos='50% 50%', **info)
        p.update({k: old[src][k] for k in KEEP if k in old.get(src, {}) and old[src][k] != ''})
        if not p['date']:
            nodate.append(src)
        elif len(p['date']) == 5 and (int(p['date'][:2]) != n or int(p['date'][3:]) > calendar.monthrange(year, n)[1]):
            odd.append((src, p['date']))
        elif len(p['date']) > 5 and not (n == 1 and p['date'].startswith(f'{year - 1}.12.')):
            odd.append((src, p['date']))
        data.setdefault(str(n), {'pal': [], 'list': []})['list'].append(p)
    for v in data.values():
        v['list'].sort(key=lambda p: ((p['date'] if len(p['date']) > 5 else f"{year}.{p['date']}") if p['date'] else '9999', p['src']))
        v['pal'] = palette([p['k'] for p in v['list'] if 'v' not in p] or [p['k'] for p in v['list']])

    head = ('/* 照片清单，由 tools/photos.py 写好，可以手动改，重新运行会保留改过的内容。保持标准 JSON 的写法。\n'
            '   date   月.日，例如 01.18；前一年的写全，例如 2025.12.31\n'
            '   pos    裁成方图时以哪里为中心，左右 上下，例如 50% 30%\n'
            '   cover  写 true，就会出现在目录右边的六张预览里\n'
            '   notes  贴在照片上的话：[[圆点左右, 圆点上下, 文字左右, 文字上下, "内容"]]，位置都是 0 到 1 */\n')
    rows = ',\n'.join(f'  "{n}": {{\n    "pal": {json.dumps(v["pal"])},\n    "list": [\n' + ',\n'.join('      ' + json.dumps(p, ensure_ascii=False) for p in v['list']) + '\n    ]\n  }' for n, v in data.items())
    OUT.write_text(head + 'window.PHOTOS = {' + (f'\n{rows}\n' if rows else '') + '};\n', encoding='utf8')

    print(f'好了：{sum("v" not in p for v in data.values() for p in v["list"])} 张照片，{sum("v" in p for v in data.values() for p in v["list"])} 段视频，写进了 content/photos.js')
    if nodate:
        print('\n这些没有日期，请在 content/photos.js 里补上 date：')
        [print('  ' + x) for x in nodate]
    if odd:
        print('\n这些的日期和所在的月份对不上，请确认：')
        [print(f'  {a}  {b}') for a, b in odd]
    if fail:
        print('\n这些没处理成功：')
        [print(f'  {f.relative_to(SRC)}  {e}') for f, e in fail]


if __name__ == '__main__':
    main()
