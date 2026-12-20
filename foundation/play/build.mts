// Compile the local modules and inline assets for a single offline HTML file.
import { readFileSync,writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
const read=(path:string)=>readFileSync(new URL(path,import.meta.url),'utf8')
const modules=['../core/ledger','../core/roads','../core/scale','../core/neighborhood',
  '../core/region','../core/activity','../core/housing','../core/households','../core/challenge','../core/takeover',
  '../core/round','../core/report','../test/opening','../test/neighborhood','construction','growth','balance','competition','campaign','deals','rivalry','recovery','housing-loans','fundraisers','streets','events','commerce','season','affordability','household-budget','economy','preferences','home-values','offers','survey','employment','placement','settings','founding','log','game','advice','overview']
const game=modules.map(file=>stripTypeScriptTypes(read(file+'.mts'),{mode:'strip'})
  .replace(/^import .*$/gm,'').replace(/^export /gm,'').replace(/ +$/gm,'')).join('\n')
const study=read('../../Roads.html')
const section=(a:string,b:string)=>{
  const start=study.indexOf(a),end=study.indexOf(b,start)
  if(start<0||end<0)throw Error('Missing shared drawing helper')
  return study.slice(start,end)
}
const map=section('const circle=(x,y,r,c)','const regions=JSON.parse')+
  'function activityMap(v,data){\n'+section(' const txt=(x,y,t,c=', '     const duplex=b.type')+
  `     out+=homeTiles(b,site.residents,x,y,w,h)
   }else if(growthType(b.id)){
     out+=growthTile(b,x,y,w,h,develop(v,[]))
   }else if(b.id==='workshop'){
     out+=workshopTile(x,y,w,h)
   }else if(b.id==='market'){
     out+=rect(x+3,y+3,w-6,h-6,'#738790',8)+businessLabel(x+w/2,y+h/2,site.businesses[0]||'Vacant Business Space',marketText())
   }else{
`+section('     const label={services:', ' out+=rect(217,516,365,68')+' return out\n}\n'
const renderer=read('../visual/town.mjs').replace('export function renderTown','function renderTown')
const source=[game,renderer,map.replace("600,600,'#dde6d6')","600,v.height*50,'#dde6d6')+publicLand(v)"),read('competition.js'),read('campaign.js'),read('sites.js'),read('settings.js'),read('pulse.js'),read('guide.js'),read('fundraisers.js'),read('camera.js'),read('survey.js'),read('economy.js'),read('rivalry.js'),read('views.js'),read('deals.js'),read('growth.js'),read('ui.js'),read('workshop.js')].join('\n').replace(/[ \t]+$/gm,'')
const page=read('shell.html').replace('/* workspace styles */',()=>read('views.css')).replace('/* GAME */',()=>source)
// Keep the preview URL and its saves intact while making revised rules the main game.
function build(file:string,slot:string,start:string,title:string){
  const output=page.replace("const storage='elm-play-v1'",`const storage='${slot}'`)
    .replace('const defaultStart=townStart',`const defaultStart=${start}`)
    .replace('Play Elm Heights</title>',`Play Elm Heights · ${title}</title>`)
  writeFileSync(new URL('../../'+file,import.meta.url),output)
}
build('Play.html','elm-play-v1','eventStart','Regional events and rivals')
build('Play-revised.html','elm-play-revised-v1','townStart','Revised rules')
build('Play-original.html','elm-play-original-v1','localStart','Original rules')
