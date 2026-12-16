"""Kor Diyar differential updater. Checks the tested artifact channel via authenticated GitHub CLI."""
import hashlib
import json
import os
import shutil
import tempfile
import time
import subprocess
import re
from pathlib import Path, PurePosixPath
from urllib.parse import quote, unquote
from urllib.request import Request, urlopen

BASE = 'https://raw.githubusercontent.com/berkayyerli58/Kor-Diyar/oyun-guncelleme/'
MAX_MANIFEST = 4 * 1024 * 1024
MAX_TOTAL = 2 * 1024**3

def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024*1024), b''):
            h.update(block)
    return h.hexdigest()

def open_url(url, timeout=8):
    return urlopen(Request(url+'?v='+str(time.time_ns()), headers={'User-Agent':'KorDiyarPatcher/1.0','Cache-Control':'no-cache'}), timeout=timeout)

def read_manifest(opener=open_url):
    with opener(BASE+'manifest.json') as r:
        data = r.read(MAX_MANIFEST+1)
    if len(data)>MAX_MANIFEST:
        raise ValueError('Güncelleme listesi çok büyük')
    result=json.loads(data)
    if result.get('schema')!=1 or not isinstance(result.get('files'),list):
        raise ValueError('Güncelleme listesi geçersiz')
    files={}
    total=0
    for entry in result['files']:
        name=entry['path']
        # Portable relative names only; reject traversal, absolute and Windows device paths.
        p=PurePosixPath(name)
        invalid=any(x in ('','.','..') or x.endswith(('.',' ')) or ':' in x or
                    x.split('.')[0].upper() in {'CON','PRN','AUX','NUL',*(f'COM{i}' for i in range(1,10)),*(f'LPT{i}' for i in range(1,10))}
                    for x in name.split('/'))
        if '\\' in name or p.is_absolute() or invalid or name!=p.as_posix() or name.casefold() in files:
            raise ValueError('Geçersiz dosya yolu')
        size=entry['size']; sha=entry['sha256']
        if type(size) is not int or size<0 or not isinstance(sha,str) or len(sha)!=64 or any(c not in '0123456789abcdef' for c in sha):
            raise ValueError('Geçersiz dosya bilgisi')
        total+=size
        if total>MAX_TOTAL:raise ValueError('Güncelleme boyutu sınırı aşıldı')
        files[name.casefold()]=(name,size,sha)
    if 'index.html' not in files or not files['index.html'][1]:
        raise ValueError('Oyun giriş dosyası eksik')
    return list(files.values())

def sync(game, opener=open_url, log=print):
    game=Path(game)
    if not game.exists():
        backups=sorted(game.parent.glob('.kor-backup-*'),key=lambda p:p.stat().st_mtime,reverse=True)
        if backups:backups[0].rename(game)
    files=read_manifest(opener)
    changed=[]
    for name,size,sha in files:
        old=game/name
        if not old.is_file() or old.stat().st_size!=size or digest(old)!=sha:
            changed.append(name)
    expected={name for name,_,_ in files}
    removed=any(p.is_file() and p.relative_to(game).as_posix() not in expected for p in game.rglob('*'))
    if not changed and not removed:
        log('Oyun güncel.')
        return 0
    changed=set(changed)
    log(f'{len(changed)} dosya güncelleniyor...')
    stage=Path(tempfile.mkdtemp(prefix='.kor-stage-',dir=game.parent))
    backup=Path(tempfile.mkdtemp(prefix='.kor-backup-',dir=game.parent))
    backup.rmdir()
    try:
        for i,(name,size,sha) in enumerate(files):
            old=game/name; dest=stage/name
            dest.parent.mkdir(parents=True,exist_ok=True)
            if name not in changed:
                try: os.link(old,dest)
                except OSError: shutil.copy2(old,dest)
            else:
                log(f'İndiriliyor: {name}')
                n=0;h=hashlib.sha256()
                with opener(BASE+'oyun/'+quote(name,safe='/')) as r, dest.open('wb') as f:
                    for block in iter(lambda:r.read(1024*1024),b''):
                        n+=len(block)
                        if n>size:raise ValueError('Dosya boyutu uyuşmuyor: '+name)
                        f.write(block);h.update(block)
                if n!=size or h.hexdigest()!=sha:
                    raise ValueError('Dosya doğrulaması başarısız: '+name)
        # Swap only after all downloads were verified. No active HTTP server during update.
        if game.exists(): game.rename(backup)
        try: stage.rename(game)
        except BaseException:
            if backup.exists():backup.rename(game)
            raise
        if backup.exists():shutil.rmtree(backup,ignore_errors=True)
        log('Güncelleme tamamlandı.')
        return len(changed)
    finally:
        if stage.exists():shutil.rmtree(stage,ignore_errors=True)


# Read-only GitHub Actions channel: no publishing credentials or writable CI needed.
REPO='berkayyerli58/Kor-Diyar'
BRANCH='gelistirme/performans-grafik-v1'
ARTIFACT='Kor-Diyar-test-surumu'

def gh_path():
    exe=shutil.which('gh')
    if exe:return exe
    for root in (os.environ.get('ProgramFiles'),os.environ.get('ProgramFiles(x86)')):
        if root:
            candidate=Path(root)/'GitHub CLI'/'gh.exe'
            if candidate.is_file():return str(candidate)
    return None

def gh_run(exe,args,timeout=20):
    env=dict(os.environ,GH_PROMPT_DISABLED='1',GH_NO_UPDATE_NOTIFIER='1',GIT_TERMINAL_PROMPT='0')
    return subprocess.run([exe,*args],env=env,check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=timeout).stdout

def latest_success(exe):
    from urllib.parse import urlencode
    query=urlencode({'branch':BRANCH,'status':'success','per_page':1})
    response=json.loads(gh_run(exe,['api',f'repos/{REPO}/actions/workflows/kor-diyar-build.yml/runs?{query}']))
    runs=response.get('workflow_runs',[])
    if not runs:return None
    run=runs[0];sha=run['head_sha'];run_id=run['id']
    if run.get('head_branch')!=BRANCH or run.get('conclusion')!='success' or not re.fullmatch(r'[a-f0-9]{40}',sha) or type(run_id) is not int:
        raise ValueError('Beklenmeyen derleme bilgisi')
    return run_id,sha

def check_latest(game,log=print):
    game=Path(game)
    exe=gh_path()
    if not exe:
        log('Otomatik güncelleme için bir kez ILK_KURULUM.bat çalıştırın.')
        return 0
    # Do not replace existing files if GitHub is unreachable or the user is signed out.
    latest=latest_success(exe)
    if not latest:
        log('Henüz başarılı güncelleme paketi yok.')
        return 0
    run_id,sha=latest
    marker=game/'.kor-build'
    if marker.is_file() and marker.read_text(encoding='utf-8').strip()==sha and (game/'index.html').is_file():
        log('Oyun güncel.')
        return 0
    artifacts=json.loads(gh_run(exe,['api',f'repos/{REPO}/actions/runs/{run_id}/artifacts?name={ARTIFACT}']))
    valid=[a for a in artifacts.get('artifacts',[]) if a.get('name')==ARTIFACT and not a.get('expired')]
    if not valid:
        log('Son paketin indirme süresi dolmuş; mevcut oyun korunuyor.')
        return 0
    log('Yeni sürüm bulundu. Güncelleme paketi indiriliyor...')
    with tempfile.TemporaryDirectory(prefix='.kor-download-',dir=game.parent) as tmp:
        gh_run(exe,['run','download',str(run_id),'--repo',REPO,'--name',ARTIFACT,'--dir',tmp],timeout=300)
        root=Path(tmp);src=root/'oyun';manifest=root/'manifest.json'
        if not manifest.is_file() or not (src/'.kor-build').is_file() or (src/'.kor-build').read_text(encoding='utf-8').strip()!=sha:
            raise ValueError('İndirilen paket bu sürüme ait değil.')
        def opener(url):
            if url==BASE+'manifest.json':return manifest.open('rb')
            if not url.startswith(BASE+'oyun/'):raise ValueError('Beklenmeyen kaynak')
            name=unquote(url[len(BASE+'oyun/'):])
            p=(src/name).resolve()
            if not p.is_relative_to(src.resolve()):raise ValueError('Geçersiz dosya yolu')
            return p.open('rb')
        return sync(game,opener,log)
