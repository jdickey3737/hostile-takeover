# An in-progress save made on the local rules must reopen on those rules with the same numbers.
import asyncio, json, sys
from playwright.async_api import async_playwright
OLD=sys.argv[1]; NEW=sys.argv[2]   # file:// URLs of the earlier and the current Play.html
SAVE={'start':-3,'pay':50,'seed':777,'plays':[{'orders':['infill@36:0','street@15,27,39,51,63,75,87'],'tax':9,'pay':50,'frontage':True,'expandedHomes':True},{'orders':['market@88:2'],'tax':9,'pay':50,'frontage':True,'expandedHomes':True},{'orders':['duplex@72:3','services@4:3'],'tax':12,'pay':50,'frontage':True,'expandedHomes':True}],'orders':['coop'],'tax':12,'extended':False}
async def state(b,url,save):
    ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.add_init_script("localStorage.setItem('elm-play-v1',%s)"%json.dumps(json.dumps(save)))
    await pg.goto(url); await pg.wait_for_timeout(900)
    s=await pg.evaluate("({rules:game.opening.rules,turn:game.opening.turn,cash:game.opening.balances['town-A'],hist:game.history.map(h=>[h.residents,h.cash,h.net]),orders:save.orders,start:save.start})")
    await ctx.close(); return s,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        a,e1=await state(b,OLD,SAVE); n,e2=await state(b,NEW,SAVE)
        print('old build:',a); print('new build:',n); print('identical:',a==n,'errors:',e1,e2)
        fresh,e3=await state(b,NEW,{'start':-3,'pay':50,'seed':5,'plays':[],'orders':[],'tax':9,'extended':False})
        print('untouched old save moves to:',fresh['rules'],'start',fresh['start'],e3)
        await b.close(); sys.exit(0 if a==n and not (e1 or e2 or e3) else 1)
asyncio.run(main())
