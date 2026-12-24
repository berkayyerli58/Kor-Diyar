"""Hayvan iskeletlerini oyunun kendi kdRigBeast'i ile bir kez hesaplayıp assets/ayaz/mob/<ad>.rig dosyasına yazar.
Oyun yerelde 8790 kapısında sunulurken: python3 pisir.py [tür...]"""
import asyncio,sys,base64,gzip
from playwright.async_api import async_playwright
T=sys.argv[1:] or ['tilki_ay','kutup','beyazpence','alfa','leopar','ayi','yavrumamut','mamut','fenrag','thormak','geyik','okuz','tazi','gergedan','kaplan']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=await b.new_page();pg.set_default_timeout(600000)
        await pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url or r.request.url.startswith(('blob','data')) else r.abort())
        await pg.goto('http://localhost:8790/index.html');await pg.wait_for_timeout(3000)
        for t in T: d=base64.b64decode(await pg.evaluate("t=>__aym.pisir(t)",t));f='/home/claude/kor-diyar/oyun/assets/ayaz/mob/'+t.replace('_ay','')+'.rig';open(f,'wb').write(gzip.compress(d,9,mtime=0));print(t,len(d),flush=True)
        await b.close()
asyncio.run(main())
