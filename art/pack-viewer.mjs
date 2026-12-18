import {readFileSync as read,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const folder='assets/garden/'
const catalog=JSON.parse(read(folder+'catalog.json'))
const files={}
for(const name of Object.keys(catalog))files[name]=read(folder+name+'.glb','base64')
for(const name of ['asa','asa-mobile','pendant'])files[name]=read('assets/'+name+'.glb','base64')
const bundle=execFileSync(process.env.ESBUILD||'esbuild',['art/viewer.js','--bundle','--minify','--format=iife'],{encoding:'utf8',maxBuffer:4000000})
writeFileSync('art/Katalog.html',`<!doctype html><html lang="id"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>Katalog 3D · Ruang Forum OSIS</title>
<style>*{box-sizing:border-box}body{margin:0;display:flex;flex-direction:column;height:100dvh;color:#14264b;background:radial-gradient(ellipse,#fffcf2,#fee6b8);font:15px system-ui}header,footer{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:18px 5%}strong{font:26px Georgia;margin-right:auto}main{position:relative;flex:1;min-height:0}canvas{position:absolute;inset:0;touch-action:none}button,a,select{background:#14264b;color:white;border:0;font:inherit;cursor:pointer;border-radius:26px;padding:10px 18px;text-decoration:none}select{background:#fff9ec;color:inherit;text-transform:capitalize;border:1px solid #14264b30}output{margin-right:auto}footer{font-size:14px}span{width:100%}</style>
<header><strong>Ruang Forum OSIS</strong><select aria-label="Aset 3D"></select><button>Putar</button></header><main></main>
<footer><output></output><a>Unduh GLB</a><span>Geser untuk memutar · Cubit untuk memperbesar</span></footer>
<script id="models" type="application/json">${JSON.stringify(files)}</script>
<script>${bundle.replaceAll('</script','<\\/script')}</script>
<!-- ${read('node_modules/three/LICENSE','utf8')} --></html>`)
