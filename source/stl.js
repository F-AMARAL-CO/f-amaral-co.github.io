import poly2tri from 'poly2tri'
import glyphs from './outlines.json' with { type: 'json' }
import licences from './licences.json' with { type: 'json' }
export {licences}

// Outlines use the same Manrope Bold as the preview, with 2000 units per em.
function lettering(text) {
  let x=0
  const parts=[]
  for (const ch of text.trim().normalize('NFC')) {
    const glyph=glyphs[ch]
    if (!glyph) throw new RangeError('Replace “'+ch+'” to print. STL supports Latin letters, numbers and common punctuation.')
    const [advance,polygons]=glyph
    const xs=polygons.flat(2).map(p=>p[0])
    // Keep overhanging glyphs separate, even for unusual pairs.
    x+=Math.max(0,-Math.min(...xs))
    for(const poly of polygons)
      parts.push(poly.map(ring=>ring.map(([u,v])=>[u+x,v])))
    x+=Math.max(advance, ...xs)+90
  }
  if(!parts.length) throw new RangeError('Enter lettering to download your nameplate.')
  const points=parts.flat(2)
  const bounds=i=>{
    const coords=points.map(p=>p[i])
    const a=Math.min(...coords), b=Math.max(...coords)
    return [(a+b)/2,b-a]
  }
  const [cx,w]=bounds(0), [cy,h]=bounds(1)
  const scale=Math.min(15.12/2000,105.6/w,22/h)
  return parts.map(poly=>poly.map(ring=>ring.map(([u,v])=>[(u-cx)*scale,(v-cy)*scale])))
}

export function makeSTL(text) {
  const parts=lettering(text)
  const outline=[]
  for(let i=0;i<4;i++){
    const cx=i===0||i===3?56:-56, cy=i<2?13.5:-13.5
    for(let j=0;j<=12;j++){
      const angle=(i+j/12)*Math.PI/2
      outline.push([cx+4*Math.cos(angle),cy+4*Math.sin(angle)])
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
  sides(outline,0,4)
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
  for(const [surface,cutouts] of surfaces) cap(surface,cutouts,4)
  for(const [outer,...holes] of parts){
    cap(outer,holes,5.5)
    sides(outer,4,5.5)
    for(const hole of holes){
      sides(hole,4,5.5)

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
