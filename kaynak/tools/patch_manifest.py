"""Create checksum manifest for published game files."""
import hashlib
import json
import os
import sys
from pathlib import Path

game=Path(sys.argv[1])
out=Path(sys.argv[2])
files=[]
for path in sorted(game.rglob('*')):
    if path.is_file():
        if path.is_symlink():raise ValueError('Symlink not allowed: '+str(path))
        files.append({'path':path.relative_to(game).as_posix(),'size':path.stat().st_size,
                      'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
if not (game/'index.html').is_file():raise ValueError('index.html missing')
out.write_text(json.dumps({'schema':1,'version':os.environ.get('GITHUB_SHA','local'),'files':files},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
