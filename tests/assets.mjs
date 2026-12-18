import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const folder='assets/garden/'
const catalog=JSON.parse(readFileSync(folder+'catalog.json'))
const viewer=readFileSync('art/Katalog.html','utf8')
const embedded=JSON.parse(viewer.match(/<script id="models" type="application\/json">(.*?)<\/script>/)[1])
let total=0
for(const path of [folder,'assets/']){
 for(const file of readdirSync(path).filter(f=>f.endsWith('.glb'))){
   const bin=readFileSync(path+file),name=file.slice(0,-4)
   assert(bin.equals(Buffer.from(embedded[name],'base64')),file+' differs from catalog')
   assert.equal(bin.toString('ascii',0,4),'glTF')
   assert.equal(bin.readUInt32LE(4),2)
   assert.equal(bin.readUInt32LE(8),bin.length)
   const json=JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)))
   assert(json.meshes.length>0 && !json.buffers.some(b=>b.uri))
   if(path===folder)assert(json.nodes.some(node=>node.name===catalog[name].root))
   if(name==='ocean')assert.deepEqual(json.meshes[0].extras.targetNames,['Swell','Ripple'])
   if(name==='hurricane')assert(json.nodes.some(n=>n.name==='LanternBody'))
   if(name==='asa'||name==='asa-mobile')assert(json.meshes[0].primitives[0].targets.length)
   total++
 }
}
assert.equal(total,22)
console.log('PASS',total,'GLB files and embedded copies')
for(const name of ['cumulus','gull','hills','reef','city','fish','village']){
 const base='assets/sky/'+name
 const bytes=readFileSync(base+'.glb')
 assert.equal(bytes.toString('ascii',0,4),'glTF')
 assert.equal(bytes.readUInt32LE(8),bytes.length)
 assert(bytes.length<2*1024*1024)
 const data=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 assert(data.meshes.length && !data.buffers.some(b=>b.uri))
 if(name==='gull')for(const side of [-1,1]){
   assert.equal(data.nodes.filter(n=>Math.sign(n.translation?.[0])===side).length,3)
 }
 assert.equal(readFileSync(base+'.webp').toString('ascii',8,12),'WEBP')
}
console.log('PASS Blender sky meshes, wing pivots and mobile renders')
