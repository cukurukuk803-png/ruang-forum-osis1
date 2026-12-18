// Composite the transparent Blender renders into two depth layers for slow devices.
import {execFileSync} from 'node:child_process'
const kinds=['daisy','cosmos','sunflower','poppy','plumeria','cornflower','tulip']
for(const [name,w,h,count] of [['narrow',800,1550,52],['wide',1800,1040,98]]){
 for(let layer=0;layer<2;layer++){
 const args=['-size',w+'x'+Math.ceil(h*.4),'xc:none']
 for(let i=layer;i<count;i+=2){
  const x=((i*37)%count)/(count-1)
  const size=Math.round((.09+(name==='narrow'?.21:.30)*Math.abs(2*x-1)**3)*(.63+(i*23%17)/32)*h*(layer?.76:1))
  const left=Math.round(x*w-size*.275),top=Math.ceil(h*.4)-size+7
  args.push('(','assets/garden/'+kinds[(i*3+i%4)%7]+'.webp','-resize','x'+size,'-background','none','-rotate',String(i*11%23-11),')','-geometry',(left<0?'':'+')+left+'+'+top,'-composite')
 }
 execFileSync('convert',[...args,'-quality','88','assets/garden/'+name+layer+'.webp'])
 }
}
