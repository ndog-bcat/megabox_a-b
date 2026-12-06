"""Build large-hall variants from the USB capture without changing A/B."""
from pathlib import Path
import json,re,shutil,html

root=Path(__file__).resolve().parent
data=json.loads((root/'big-reference/capture.json').read_text(encoding='utf-8'))
source=data['html']
def subtree(markup,pattern):
    start=re.search(pattern,markup).start()
    tag=re.match(r'<(\w+)',markup[start:])[1]
    depth=0
    for m in re.finditer(r'</?'+tag+r'\b[^>]*>',markup[start:]):
        depth+=-1 if m[0].startswith('</') else 1
        if depth==0:return markup[start:start+m.end()]
    raise ValueError(pattern)

main=subtree(source,r'<div[^>]*id="seat_wrap"')
mini=subtree(source,r'<div class="seat-mini-view')
title=re.search(r'id="newMovieNm"[^>]*>([^<]+)',source)[1]
theater=re.search(r'id="newBrchNm"[^>]*>([^<]+)',source)[1]
date=re.search(r'class="headTite"[^>]*>([^<]+)',source)[1]
banner=re.search(r'<img[^>]*src="([^"]+)"',source)[1]
asset='https://img.megabox.co.kr/SharedImg/'
main=main.replace('url(/SharedImg/','url('+asset)
main=main.replace("<div class'row'=\"\">",'<div class="row">')
# Feedback 2026-12-06: drop the Dune event sold-seat artwork so sold seats look like the small hall.
main=re.sub(r'--seat-bg:\s*url\([^)]*\);?','',main)
css='\n'.join(s['css'] for s in data['styles'])
css=re.sub(r'url\(([\'"]?)(/[^)\'"\s]+)\1\)',lambda m:'url("https://m.megabox.co.kr'+m[2]+'")',css)
for base,version in [('A','A_big'),('B','B_big')]:
    out=root/version
    out.mkdir(exist_ok=True)
    for name in ('app.js','interactions.js','app.css','original.css','minimap.css','mobile.css'):
        if (root/base/name).exists():shutil.copy2(root/base/name,out/name)
    # B_big keeps its own zones.js/zones.css (feedback version with URL options); copy only if missing.
    for name in ('zones.js','zones.css'):
        if (root/base/name).exists() and not (out/name).exists():shutil.copy2(root/base/name,out/name)
    page=(root/base/'index.html').read_text(encoding='utf-8')
    oldmini=subtree(page,r'<div class="seat-mini-view')
    oldmain=subtree(page,r'<div[^>]*id="seat_wrap"')
    page=page.replace(oldmini,mini).replace(oldmain,main)
    page=page.replace('12.03(목) 16:35',date).replace('극장판 짱구는 못말려: 기기괴괴! 나의 요괴 바캉스',title).replace('목동 컴포트 2관(소파석)',theater)
    page=page.replace('청년문화예술패스 · 영화와 함께하는 특별한 혜택',f'<img src="{html.escape(banner)}" alt="청년문화예술패스 영화 할인 안내" style="display:block;width:100%;height:100%;object-fit:fill">')
    page=page.replace('<title>좌석 선택 연구</title>',f'<title>{version} — {html.escape(title)}</title>')
    # The app has no top-right refresh; keep the element (interactions.js binds it) but hide it.
    page=page.replace('<button id="reset" aria-label="좌석 초기화">↻</button>','<button id="reset" aria-hidden="true" tabindex="-1" style="visibility:hidden">↻</button>')
    page=page.replace('zones.css?v=9','zones.css?v=10').replace('zones.js?v=6','zones.js?v=8')
    # Full current CSS carries the large hall's occupied-seat artwork and screen/exit rules.
    (out/'original.css').write_text(css,encoding='utf-8')
    (out/'index.html').write_text(page,encoding='utf-8')

notes={'movie':title,'theater':theater,'dateTime':date,'seatCount':len(re.findall(r'<button[^>]*seatuniqno=',main)),
       'exitCount':len(re.findall(r'class="iconset exit ',main)),
       'metrics':data['metrics'],'originalMiniBehavior':data['miniScripts'],
       'scope':'Captured geometry and display metadata; existing local selection simulation and example pricing. No booking/payment calls. Initial people remain 2 to match A/B experiment.'}
(root/'big-reference/layout-notes.json').write_text(json.dumps(notes,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'Built A_big/B_big: {notes["seatCount"]} seats, {notes["exitCount"]} exits.')
