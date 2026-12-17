# Drives the built Play.html through a full revised-rules game on a phone-sized screen.
import asyncio, json, sys
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'file:///ABSOLUTE/PATH/TO/Play.html'
PLANS={'shop':([['infill@36:0','street@15,27,39,51,63,75,87'],['market@88:2'],['duplex@72:3','services@4:3'],['coop'],['expand'],[]],9),
 'grocer':([['infill@36:0','street@15,27,39,51,63,75,87'],['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],['cool'],[]],6),
 'broke':([['infill@36:0','street@15,27,39,51,63,75,87'],['market@88:2'],['guarantee','duplex@72:3','services@4:3'],[],[],[]],12)}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        bad=0
        for name,(plan,tax) in PLANS.items():
            ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
            pg=await ctx.new_page(); logs=[]
            pg.on('console',lambda m:logs.append(m.type+': '+m.text[:200]) if m.type=='error' else None)
            pg.on('pageerror',lambda e:logs.append('PAGEERROR: '+str(e)[:300]))
            await pg.goto(URL); await pg.wait_for_timeout(800)
            final=''
            for m in range(6):
                if m==4: await pg.evaluate("document.getElementById('commit').click()"); await pg.wait_for_timeout(200)   # Play months 5-6
                await pg.evaluate("(a)=>{save.orders=a[0];save.tax=a[1];if(a[2]){save.pay=80;game.publicPay=80};render()}",[plan[m],9 if m<2 else tax,name=='broke'])
                await pg.wait_for_timeout(150)
                if m==4:
                    await pg.evaluate("document.getElementById('goals').click()"); await pg.wait_for_timeout(200)
                    t=await pg.evaluate("document.querySelector('dialog[open]')?.innerText||''")
                    print(' goals dialog has standings:', 'Final standing' in t, '| reserve line:', 'Cash reserve at month 6' in t)
                    await pg.evaluate("document.querySelector('dialog[open]')?.close()")
                    work=await pg.evaluate("document.getElementById('work').innerText.slice(0,160)")
                    if 'Bank advance' in work: print(' advance notice:',work.replace('\n',' ')[:150])
                await pg.evaluate("document.getElementById('commit').click()"); await pg.wait_for_timeout(250)
                d=await pg.evaluate("document.querySelector('dialog[open]')?.innerText||''")
                if 'Owed to the bank' in d or 'Bank advance this month' in d: print(' M%d confirm shows bank lines'%(m+1))
                await pg.evaluate("document.getElementById('accept').click()"); await pg.wait_for_timeout(400)
                d=await pg.evaluate("document.querySelector('dialog[open]')?.innerText||''")
                final=d
                await pg.evaluate("document.querySelector('dialog[open]')?.close()"); await pg.wait_for_timeout(150)
            st=await pg.evaluate("({months:game.history.length,res:game.history.at(-1).residents,cash:game.opening.balances['town-A']/100,debt:(game.towns[0].debt||0)/100,rules:game.opening.rules,standing:standing(game),finished:game.finished,shortfall:game.shortfall||0})")
            print(name,st); print(' final dialog:',final.replace('\n',' | ')[:330]); print(' errors:',logs)
            bad+=len(logs)
            await ctx.close()
        await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
