"""Copy only deployable A/B assets into GitHub Pages docs; no raw captures."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parent
for version in ('A','B'):
    for name in ('index.html','app.js','interactions.js','app.css','original.css','minimap.css','mobile.css'):
        shutil.copy2(root/version/name, root/'docs'/version/name)
print('Synced A/B runnable files to docs/.')
