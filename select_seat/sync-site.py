"""Publish this experiment to ../docs/select_seat without touching other projects."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parent
publish=root.parent/'docs'/'select_seat'
for version in ('A','B','A_big','B_big'):
    (publish/version).mkdir(parents=True,exist_ok=True)
    for name in ('index.html','app.js','interactions.js','app.css','original.css','minimap.css','mobile.css','zones.js','zones.css'):
        if (root/version/name).exists():
            shutil.copy2(root/version/name, publish/version/name)
shutil.copy2(root/'index.html',publish/'index.html')
print('Synced A/B runnable files to ../docs/select_seat/.')
