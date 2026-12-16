"""Kor Diyar: incremental, checksum-verified updater of the canonical main branch.

No GitHub CLI or account is required for this public repository. All files are
downloaded from a single immutable commit. The local HTTP origin is unchanged.
"""
import hashlib
import json
import os
import re
import shutil
import tempfile
import time
from pathlib import Path, PurePosixPath
from urllib.parse import quote
from urllib.request import Request, urlopen

REPO = 'berkayyerli58/Kor-Diyar'
BRANCH = 'main'
API = f'https://api.github.com/repos/{REPO}/'
RAW = f'https://raw.githubusercontent.com/{REPO}/'
MAX_TOTAL = 2 * 1024**3
MAX_TREE = 24 * 1024**2
HEX = re.compile(r'^[0-9a-f]{40}$')

def request(url, timeout=45):
    return urlopen(Request(url, headers={
        'User-Agent': 'KorDiyarPatcher/2.0',
        'Cache-Control': 'no-cache',
        'Accept': 'application/json' if url.startswith(API) else '*/*',
    }), timeout=timeout)

def json_response(url, opener=request):
    with opener(url) as response:
        data=response.read(MAX_TREE+1)
    if len(data)>MAX_TREE: raise ValueError('Güncelleme listesi çok büyük.')
    return json.loads(data)

def git_digest(path):
    size=path.stat().st_size
    h=hashlib.sha1(f'blob {size}\0'.encode('ascii'))
    with path.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024), b''): h.update(block)
    return h.hexdigest()

def safe_name(name):
    p=PurePosixPath(name)
    devices={'CON','PRN','AUX','NUL',*(f'COM{i}' for i in range(1,10)),*(f'LPT{i}' for i in range(1,10))}
    return bool(name) and not p.is_absolute() and name==p.as_posix() and not any(
        not x or x in ('.','..') or x[-1:] in ('.',' ') or any(c in x for c in '<>:"\\|?*') or x.split('.')[0].upper() in devices or any(ord(c)<32 for c in x)
        for x in name.split('/'))

def main_snapshot(opener=request):
    c=json_response(API+'commits/'+BRANCH+'?v='+str(time.time_ns()),opener)
    sha=c['sha']; tree=c['commit']['tree']['sha']
    if not HEX.fullmatch(sha) or not HEX.fullmatch(tree): raise ValueError('Geçersiz sürüm bilgisi.')
    return sha,tree

def game_entries(tree,opener=request):
    result=json_response(API+'git/trees/'+tree+'?recursive=1',opener)
    if result.get('truncated'): raise ValueError('Dosya listesi eksik.')
    seen=set(); files=[]; total=0
    for item in result['tree']:
        raw=item['path']
        if not raw.startswith('oyun/') or item['type']!='blob': continue
        name=raw[5:]; size=item['size']; sha=item['sha']
        if (item.get('mode') not in ('100644','100755') or not safe_name(name) or
            name.casefold() in seen or name.casefold()=='.kor-build' or
            type(size) is not int or size<0 or not HEX.fullmatch(sha)):
            raise ValueError('Geçersiz oyun dosyası: '+name)
        seen.add(name.casefold());total+=size
        if total>MAX_TOTAL: raise ValueError('Güncelleme çok büyük.')
        files.append((name,size,sha))
    if not {'index.html','ui.css','version.json'}.issubset(seen):
        raise ValueError('Ana sürüm henüz yayınlanmamış.')
    return files

def check_latest(game,log=print,opener=request):
    game=Path(game)
    if not game.exists():
        previous=sorted(game.parent.glob('.kor-backup-*'),key=lambda p:p.stat().st_mtime,reverse=True)
        if previous: previous[0].rename(game)
    sha,tree=main_snapshot(opener)
    marker=game/'.kor-build'
    if marker.is_file() and marker.read_text(encoding='utf-8').strip()==sha and all((game/f).is_file() for f in ('index.html','ui.css','version.json')):
        log('Oyun güncel.');return 0
    files=game_entries(tree,opener)
    changed=[]
    for name,size,h in files:
        p=game/name
        if not p.is_file() or p.stat().st_size!=size or git_digest(p)!=h: changed.append(name)
    changed=set(changed)
    log(f'Yeni ana sürüm: {len(changed)} dosya güncellenecek.')
    stage=Path(tempfile.mkdtemp(prefix='.kor-stage-',dir=game.parent))
    backup=Path(tempfile.mkdtemp(prefix='.kor-backup-',dir=game.parent));backup.rmdir()
    try:
        for name,size,h in files:
            old=game/name;dest=stage/name;dest.parent.mkdir(parents=True,exist_ok=True)
            if name not in changed:
                try:os.link(old,dest)
                except OSError:shutil.copy2(old,dest)
                continue
            n=0
            check=hashlib.sha1(f'blob {size}\0'.encode('ascii'))
            with opener(RAW+sha+'/oyun/'+quote(name,safe='/')) as r,dest.open('wb') as f:
                for chunk in iter(lambda:r.read(1024*1024),b''):
                    n+=len(chunk)
                    if n>size:raise ValueError('Dosya boyutu geçersiz: '+name)
                    f.write(chunk);check.update(chunk)
            if n!=size or check.hexdigest()!=h:raise ValueError('Dosya doğrulaması başarısız: '+name)
        # HTML, UI and version must be present before activating the new game.
        version=json.loads((stage/'version.json').read_text(encoding='utf-8'))['version']
        if not version or version not in (stage/'index.html').read_text(encoding='utf-8'):
            raise ValueError('Sürüm ve oyun dosyası uyumsuz.')
        (stage/'.kor-build').write_text(sha,encoding='utf-8')
        if game.exists():game.rename(backup)
        try:stage.rename(game)
        except BaseException:
            if backup.exists():backup.rename(game)
            raise
        # Retain the immediately preceding install for recovery; do not touch
        # browser profiles, localStorage, IndexedDB, or the launcher directory.
        for old_backup in game.parent.glob('.kor-backup-*'):
            if old_backup!=backup and old_backup.is_dir():
                shutil.rmtree(old_backup,ignore_errors=True)
        log(f'Kor Diyar {version} hazır.')
        return len(changed)
    finally:
        if stage.exists():shutil.rmtree(stage,ignore_errors=True)
