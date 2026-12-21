// Compile the local modules and inline assets for a single offline HTML file.
import { readFileSync,writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
const read=(path:string)=>readFileSync(new URL(path,import.meta.url),'utf8')
const modules=['../core/ledger','../core/roads','../core/scale','../core/neighborhood',
  '../core/region','../core/activity','../core/housing','../core/households','../core/challenge','../core/takeover',
  '../core/round','../core/report','../test/opening','../test/neighborhood','construction','employment','placement','settings','founding','log','pressure','game','advice']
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
   }else if(b.id==='market'){
     out+=rect(x+3,y+3,w-6,h-6,'#738790',8)+businessLabel(x+w/2,y+h/2,site.businesses[0]||'Vacant Business Space',marketText())
   }else{
`+section('     const label={services:', ' out+=rect(217,516,365,68')+' return out\n}\n'
const renderer=read('../visual/town.mjs').replace('export function renderTown','function renderTown')
const source=[game,renderer,map,read('sites.js'),read('settings.js'),read('pulse.js'),read('guide.js'),read('camera.js'),read('ui.js')].join('\n').replace(/[ \t]+$/gm,'')
const page=read('shell.html').replace('/* GAME */',()=>source)
writeFileSync(new URL('../../Play.html',import.meta.url),page)
// The same game with the revised rules (central-park-4) as the default and a separate save slot.
const swap=(text:string,from:string,to:string)=>{if(!text.includes(from))throw new Error('Missing build marker: '+from);return text.replace(from,to)}
writeFileSync(new URL('../../Play-revised.html',import.meta.url),[
  ["const storage='elm-play-v1'","const storage='elm-play-revised-v1'"],
  ['const freeCamera=false','const freeCamera=true'],
  ['const defaultStart=localStart','const defaultStart=townStart'],
  ['<title>Hostile Takeover · Play Elm Heights</title>','<title>Hostile Takeover · Play Elm Heights · Revised rules</title>']
].reduce((text,[from,to])=>swap(text,from,to),page))
