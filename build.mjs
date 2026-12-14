import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {mkdirSync,cpSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
cpSync('public','dist',{recursive:true})
let credits=readFileSync('node_modules/three/LICENSE','utf8')
for (const [family,weight] of [['anton',400],['barlow-condensed',600],['ibm-plex-mono',500]]) {
  const base='node_modules/@fontsource/'+family
  cpSync(base+'/files/'+family+'-latin-'+weight+'-normal.woff2','dist/'+family+'.woff2')
  credits+='\n\n'+family+'\n'+readFileSync(base+'/LICENSE','utf8')
}
credits+='\n\nVille de Paris / Paris Data. Street geometry and names under ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/\n'
credits+='\nPoly Haven CC0 materials (diffuse, normal maps)\n'
for(const name of ['stone_block_wall','old_stone_wall_02','gravel_floor','rock_face','medieval_wall_02','brown_mud_02','castle_wall_slates'])credits+='https://polyhaven.com/a/'+name+'\n'
credits+='\nSkull - Realistic, Blender Studio, Dan Ulrich, Paul Kotelevets, Tonatiuh de San Julián, Julien Kaspar (CC0), relief derived from https://commons.wikimedia.org/wiki/File:Skull_-_Realistic_by_Paul_Kotelevets,_Tonatiuh_de_San_Juli%C3%A1n_(CC0).stl\n'
credits+='CatacombParis.jpg, Samsonsol (CC0), https://commons.wikimedia.org/wiki/File:CatacombParis.jpg\n'
credits+='\nFootsteps walking with sneakers on dirt gravel pathway, slow separated steps. Félix Blume, Freesound 705738, CC0. Edited, filtered excerpts. https://freesound.org/people/felix.blume/sounds/705738/\n'
writeFileSync('dist/licenses.txt',credits)
await build({entryPoints:['src/main.ts'],format:'iife',bundle:true,target:'es2020',minify:true,outfile:'dist/game.js'})
const names=readdirSync('dist').filter(n=>n!=='sw.js')
const hash=createHash('sha256')
for (const name of names) hash.update(name).update(readFileSync('dist/'+name))
const code=readFileSync('worker.js','utf8')
writeFileSync('dist/sw.js',code.replace('CACHE_KEY','filnegre-'+hash.update(code).digest('hex').slice(0,12)).replace('ASSETS',JSON.stringify(['./',...names])))
