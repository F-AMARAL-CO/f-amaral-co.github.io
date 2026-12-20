import poly2tri from 'poly2tri'
import {defaults, dimensions, radius, relief, lettering} from './layout.js'
import licences from './licences.json' with { type: 'json' }
export {licences}

export function makeSTL(text, size=defaults) {
  for (const [key,[min,max]] of Object.entries(dimensions)){
    if(!Number.isFinite(size[key]) || size[key]<min || size[key]>max)
      throw new RangeError('Invalid '+key+' in millimetres.')
  }
  const {width,height,thickness}=size
  const top=thickness+relief
  const parts=lettering(text,size).flat()
  const outline=[]
  for(let i=0;i<4;i++){
    const cx=(width/2-radius)*(i===0||i===3?1:-1)
    const cy=(height/2-radius)*(i<2?1:-1)
    for(let j=0;j<=12;j++){
      const angle=(i+j/12)*Math.PI/2
      outline.push([cx+radius*Math.cos(angle),cy+radius*Math.sin(angle)])
    }
  }
  const faces=[]
  const points=ring=>ring.map(([x,y])=>new poly2tri.Point(x,y))
  function cap(ring,holes,z,bottom=false){
    const sweep=new poly2tri.SweepContext(points(ring))
    holes.forEach(hole=>sweep.addHole(points(hole)))
    sweep.triangulate()
    for(const triangle of sweep.getTriangles()){
      const vertices=triangle.getPoints().map(p=>[p.x,p.y,z])
      faces.push(bottom?vertices.reverse():vertices)
    }
  }
  function sides(ring,low,high){
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length]
      faces.push([[...a,low],[...b,low],[...b,high]],[[...a,low],[...b,high],[...a,high]])
    })
  }
  // The plate's upper skin and letter walls share edges. No internal caps.
  cap(outline,[],0,true)
  sides(outline,0,thickness)
  // A glyph can have islands within a counter, as in the copyright symbol.
  const surfaces=new Map([[outline,[]]])
  for(const [, ...holes] of parts) for(const hole of holes) surfaces.set(hole,[])
  for(const [outer] of parts){
    const [x,y]=outer[0]
    let parent=outline
    for(const ring of surfaces.keys()){
      if(ring===outline) continue
      let inside=false
      ring.forEach(([a,b],i)=>{
        const [c,d]=ring[(i+1)%ring.length]
        if((b>y)!==(d>y) && x<a+(y-b)*(c-a)/(d-b)) inside=!inside
      })
      if(inside){parent=ring;break}
    }
    surfaces.get(parent).push(outer)
  }
  for(const [surface,cutouts] of surfaces) cap(surface,cutouts,thickness)
  for(const [outer,...holes] of parts){
    cap(outer,holes,top)
    sides(outer,thickness,top)
    for(const hole of holes){
      sides(hole,thickness,top)

    }
  }
  return binary(faces)
}

function binary(faces){
  const buffer=new ArrayBuffer(84+faces.length*50)
  const data=new DataView(buffer)
  data.setUint32(80,faces.length,true)
  let pos=84
  const edges=new Set()
  function float(n){data.setFloat32(pos,n,true);pos+=4}
  for(const face of faces){
    const v=face.map(p=>p.map(Math.fround))
    const [a,b,c]=v
    const [x,y,z]=b.map((n,i)=>n-a[i]), [u,w,t]=c.map((n,i)=>n-a[i])
    const normal=[y*t-z*w,z*u-x*t,x*w-y*u]
    const length=Math.hypot(...normal)
    if(!length) throw Error('Degenerate triangle')
    normal.forEach(n=>float(n/length))
    v.forEach((p,i)=>{
      const q=v[(i+1)%3], key=p+'|'+q
      if(edges.has(key)) throw Error('Duplicate edge')
      if(!edges.delete(q+'|'+p)) edges.add(key)
      p.forEach(float)
    })
    pos+=2
  }
  if(edges.size) throw Error('Unclosed surface')
  return buffer
}
