import { readFileSync, writeFileSync } from 'node:fs'
import { landStudy } from './land.mts'
const file = new URL('../../Roads.html',import.meta.url)
const source = readFileSync(file,'utf8')
const data = '<script type="application/json" id="layouts">'+JSON.stringify(landStudy())+'</script>'
const pattern = /<script type="application\/json" id="layouts">.*?<\/script>/
if (!pattern.test(source)) throw new Error('Missing layout data')
writeFileSync(file,source.replace(pattern,data))
