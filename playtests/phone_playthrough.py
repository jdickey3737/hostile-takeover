import asyncio, json, sys
from playwright.async_api import async_playwright
URL='file:///ABSOLUTE/PATH/TO/Play.html'
JS='''()=>{const d=[...document.querySelectorAll('dialog[open]')];
 return {dialog:d.map(x=>x.innerText.replace(/\\n+/g,' | ').replace(/A \\| 1 \\|.*?L \\| 12 \\| /,'[grid] ').slice(0,1500)),
 dbuttons:d.flatMap(x=>[...x.querySelectorAll('button')]).filter(e=>!e.hidden).map(e=>(e.innerText||e.getAttribute('aria-label')||'#'+e.id).trim().slice(0,40)+(e.disabled?' [x]':'')),
 head:document.body.innerText.replace(/\\n+/g,' | ').slice(60,330), commit:document.getElementById('commit').innerText}}'''
async def dump(pg,tag,shot=True):
    await pg.wait_for_timeout(700); print('\n##',tag); print(json.dumps(await pg.evaluate(JS),ensure_ascii=False)[:2300])
    if shot: await pg.screenshot(path=tag+'.png')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2)
        pg=await ctx.new_page(); logs=[]
        pg.on('console',lambda m:logs.append(m.type+': '+m.text[:200]) if m.type in('error','warning') else None)
        pg.on('pageerror',lambda e:logs.append('PAGEERROR: '+str(e)[:300]))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.get_by_text('Living Space').first.tap(); await pg.wait_for_timeout(300)
        await pg.get_by_text('Three-home block').first.tap(); await pg.wait_for_timeout(400)
        await pg.locator('#accept').tap(); await pg.wait_for_timeout(400)
        await pg.get_by_text('Roads').first.tap(); await pg.wait_for_timeout(300)
        await pg.locator('button',has_text='Street').first.tap(); await pg.wait_for_timeout(500)
        box=await pg.evaluate('''()=>{const r=document.querySelector('dialog[open] svg').getBoundingClientRect();return {x:r.x,y:r.y}}''')
        for c,r in [(3,6),(3,5)]:
            await pg.touchscreen.tap(box['x']+31.5+25.6*c, box['y']+31+25.6*r); await pg.wait_for_timeout(250)
        await dump(pg,'v1-street')
        await pg.locator('#accept').tap(); await dump(pg,'v2-planned')
        for m in range(1,8):
            await pg.locator('#commit').tap(); await dump(pg,f'v3-submit-m{m}')
            # close any dialog by pressing its main/last visible button
            for _ in range(3):
                n=await pg.evaluate('''()=>{const d=document.querySelector('dialog[open]');if(!d)return null;const bs=[...d.querySelectorAll('button')].filter(e=>!e.hidden&&!e.disabled);const m=bs.find(e=>e.classList.contains('main'))||bs.at(-1);const t=m.innerText;m.click();return t}''')
                if n is None: break
                print('  pressed:',n); await pg.wait_for_timeout(600)
            await dump(pg,f'v4-after-m{m}',shot=(m in (1,4,6)))
        print('LOGS',logs); await b.close()
asyncio.run(main())
