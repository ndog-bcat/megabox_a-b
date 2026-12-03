from pathlib import Path
import re,shutil
r=Path(__file__).resolve().parent
shutil.copy2(r/'A/interactions.js',r/'A/app.js')
for name in ('interactions.js','app.js'):
    shutil.copy2(r/'A'/name,r/'B'/name)
for version in ('A','B'):
    p=r/version/'index.html'
    p.write_text(re.sub(r'(interactions\.js\?v=)(\d+)',lambda m:m[1]+str(int(m[2])+1),p.read_text(encoding='utf-8')),encoding='utf-8')
p=r/'AGENT_HANDOFF.md'
s=p.read_text(encoding='utf-8')
s+='\n## Latest shared adjacent-seat selection\nPrefer numeric odd/even partner. If unavailable, try the opposite physical neighbor (same row, one 34px seat pitch); never jump an aisle or unavailable/selected seat. If neither neighbor is free, select only the clicked seat and let the user continue filling remaining people. Rightmost odd can pair left with even. Single-remaining odd-number mask exempts isolated seats so a lone odd seat remains selectable. Selecting/cancelling a batch preserves independent previous batches. check-adjacent.cjs covers these cases for both A/B. No B palette changes.\n'
p.write_text(s,encoding='utf-8')
