"""Kor Diyar official main-channel updater, standard-library only."""
import hashlib
import json
import os
import re
import shutil
import tempfile
import time
import zipfile
from pathlib import Path, PurePosixPath
from urllib.parse import quote
from urllib.request import Request, urlopen

REPO = 'berkayyerli58/Kor-Diyar'
BRANCH = 'main'
API = f'https://api.github.com/repos/{REPO}/'
RAW = f'https://raw.githubusercontent.com/{REPO}/'
ARCHIVE = f'https://codeload.github.com/{REPO}/zip/'
MAX_TOTAL = 2 * 1024**3
MAX_TREE = 24 * 1024**2
HEX = re.compile(r'^[0-9a-f]{40}$')
REQUIRED = {'index.html', 'ui.css', 'version.json'}
UPDATER_VERSION = '3.0'

def request(url, timeout=45):
    return urlopen(Request(url, headers={
        'User-Agent': 'KorDiyarPatcher/3.0',
        'Cache-Control': 'no-cache',
        'Accept': 'application/json' if url.startswith(API) else '*/*',
    }), timeout=timeout)

def json_response(url, opener=request):
    with opener(url) as response:
        data = response.read(MAX_TREE+1)
    if len(data)>MAX_TREE:
        raise ValueError('Güncelleme listesi çok büyük.')
    return json.loads(data)

def git_digest(path):
    size=path.stat().st_size
    h=hashlib.sha1(f'blob {size}\0'.encode('ascii'))
    with path.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024), b''):
            h.update(block)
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
    if not HEX.fullmatch(sha) or not HEX.fullmatch(tree):
        raise ValueError('Geçersiz sürüm bilgisi.')
    return sha,tree

def game_entries(tree,opener=request):
    result=json_response(API+'git/trees/'+tree+'?recursive=1',opener)
    if result.get('truncated'):
        raise ValueError('Dosya listesi eksik.')
    seen=set();files=[];total=0
    for item in result['tree']:
        raw=item['path']
        if not raw.startswith('oyun/') or item['type']!='blob':
            continue
        name=raw[5:];size=item['size'];sha=item['sha']
        if (item.get('mode') not in ('100644','100755') or not safe_name(name) or
            name.casefold() in seen or name.casefold()=='.kor-build' or
            type(size) is not int or size<0 or not HEX.fullmatch(sha)):
            raise ValueError('Geçersiz oyun dosyası: '+name)
        seen.add(name.casefold());total+=size
        if total>MAX_TOTAL:raise ValueError('Güncelleme çok büyük.')
        files.append((name,size,sha))
    if not REQUIRED.issubset(seen):
        raise ValueError('Ana sürüm henüz yayınlanmamış.')
    return files

def version_of(folder):
    version=json.loads((folder/'version.json').read_text(encoding='utf-8'))['version']
    if not isinstance(version,str) or not re.fullmatch(r'[0-9]+(?:\.[0-9]+)+',version):
        raise ValueError('Geçersiz oyun sürümü.')
    if version not in (folder/'index.html').read_text(encoding='utf-8'):
        raise ValueError('Sürüm ve oyun dosyası uyumsuz.')
    if not (folder/'ui.css').is_file():
        raise ValueError('Arayüz dosyası eksik.')
    return version

def same(path,size,digest):
    return path.is_file() and path.stat().st_size==size and git_digest(path)==digest

def recover(game):
    if not game.exists():
        previous=sorted(game.parent.glob('.kor-backup-*'),key=lambda p:p.stat().st_mtime,reverse=True)
        if previous:previous[0].rename(game)

def activate(game,stage,identity):
    version=version_of(stage)
    (stage/'.kor-build').write_text(identity,encoding='utf-8')
    backup=Path(tempfile.mkdtemp(prefix='.kor-backup-',dir=game.parent));backup.rmdir()
    if game.exists():game.rename(backup)
    try:
        stage.rename(game)
    except BaseException:
        if backup.exists():backup.rename(game)
        raise
    for old in game.parent.glob('.kor-backup-*'):
        if old!=backup and old.is_dir():shutil.rmtree(old,ignore_errors=True)
    return version

def stream_file(source,dest,size=None,digest=None):
    n=0
    h=hashlib.sha1(f'blob {size}\0'.encode('ascii')) if digest else None
    with dest.open('wb') as f:
        while True:
            chunk=source.read(1024*1024)
            if not chunk:break
            n+=len(chunk)
            if n>(size if size is not None else MAX_TOTAL):
                raise ValueError('Dosya boyutu sınırı aşıldı.')
            f.write(chunk)
            if h:h.update(chunk)
    if size is not None and n!=size:raise ValueError('Eksik dosya: '+dest.name)
    if h and h.hexdigest()!=digest:raise ValueError('Dosya doğrulaması başarısız: '+dest.name)

def incremental(game,sha,files,log,opener):
    # A marker alone is insufficient: verify every actual installed game file.
    changed={name for name,size,h in files if not same(game/name,size,h)}
    expected={name for name,_,_ in files}|{'.kor-build'}
    installed={p.relative_to(game).as_posix() for p in game.rglob('*') if p.is_file()} if game.exists() else set()
    if not changed and installed==expected:
        version=version_of(game)
        (game/'.kor-build').write_text(sha,encoding='utf-8')
        log(f'Oyun güncel ve tüm {len(files)} dosya doğrulandı: {version} / {sha[:10]}')
        return 0
    log(f'Ana sürüm {sha[:10]}: {len(changed)} dosya indirilecek; {len(files)} dosya doğrulanıyor.')
    stage=Path(tempfile.mkdtemp(prefix='.kor-stage-',dir=game.parent))
    try:
        for i,(name,size,h) in enumerate(files,1):
            dest=stage/name;dest.parent.mkdir(parents=True,exist_ok=True)
            if name not in changed:
                shutil.copy2(game/name,dest)
                continue
            log(f'İndiriliyor [{i}/{len(files)}]: {name}')
            with opener(RAW+sha+'/oyun/'+quote(name,safe='/')) as response:
                stream_file(response,dest,size,h)
        version=activate(game,stage,sha)
        log(f'Kor Diyar {version} hazır / {sha[:10]}')
        return len(changed)
    finally:
        if stage.exists():shutil.rmtree(stage,ignore_errors=True)

def archive_update(game,sha,files,log,opener):
    # GitHub API/raw can be rate limited or unavailable on a player's network.
    # The official repository ZIP (HTTPS) is an independent download channel.
    with tempfile.TemporaryDirectory(prefix='.kor-archive-',dir=game.parent) as tmp:
        archive=Path(tmp)/'main.zip'
        url=ARCHIVE+(sha if sha else 'refs/heads/'+BRANCH)
        log('Yedek kanal: resmi GitHub ZIP paketi indiriliyor (yaklaşık 100 MB).')
        with opener(url) as response:
            stream_file(response,archive)
        stage=Path(tempfile.mkdtemp(prefix='.kor-stage-',dir=game.parent))
        try:
            with zipfile.ZipFile(archive) as z:
                expected={n:(s,h) for n,s,h in files} if files else None
                seen=set();actual=set();total=0;root=None
                for info in z.infolist():
                    name=info.filename
                    parts=name.split('/',2)
                    if len(parts)!=3 or parts[1]!='oyun' or info.is_dir():continue
                    if root is None:root=parts[0]
                    if parts[0]!=root:raise ValueError('ZIP kökü tutarsız.')
                    name=parts[2];size=info.file_size
                    mode=(info.external_attr>>16)&0o170000
                    if not safe_name(name) or name.casefold() in seen or name.casefold()=='.kor-build' or mode not in (0,0o100000):
                        raise ValueError('Geçersiz ZIP dosyası: '+name)
                    seen.add(name.casefold());actual.add(name);total+=size
                    if total>MAX_TOTAL:raise ValueError('ZIP açma boyutu sınırı aşıldı.')
                    if expected is not None and (name not in expected or size!=expected[name][0]):
                        raise ValueError('ZIP ve Git dosya listesi uyuşmuyor.')
                    dest=stage/name;dest.parent.mkdir(parents=True,exist_ok=True)
                    with z.open(info) as source:
                        stream_file(source,dest,size,expected[name][1] if expected is not None else None)
                if not REQUIRED.issubset(actual) or (expected is not None and actual!=set(expected)):
                    raise ValueError('ZIP içinde oyun dosyaları eksik.')
                comment=z.comment.decode('ascii','ignore').strip()
                if sha and HEX.fullmatch(comment) and comment!=sha:
                    raise ValueError('ZIP commit bilgisi uyuşmuyor.')
                identity=sha or (comment if HEX.fullmatch(comment) else 'zip-'+git_digest(archive))
            version=activate(game,stage,identity)
            log(f'Kor Diyar {version} hazır / {identity[:14]} (ZIP kanalı)')
            return len(actual)
        finally:
            if stage.exists():shutil.rmtree(stage,ignore_errors=True)

def check_latest(game,log=print,opener=request):
    game=Path(game)
    game.parent.mkdir(parents=True,exist_ok=True)
    recover(game)
    sha=None;files=None
    try:
        sha,tree=main_snapshot(opener)
        files=game_entries(tree,opener)
        return incremental(game,sha,files,log,opener)
    except Exception as primary:
        log(f'Ana güncelleme kanalı başarısız: {primary}')
        try:
            return archive_update(game,sha,files,log,opener)
        except Exception as secondary:
            raise RuntimeError(f'Ana kanal: {primary} | ZIP kanalı: {secondary}') from secondary
