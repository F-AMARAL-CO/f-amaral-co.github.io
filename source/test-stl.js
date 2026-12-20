import assert from 'node:assert/strict'
import {makeSTL} from './stl.js'
import glyphs from './outlines.json' with {type:'json'}
for(const name of ['F. AMARAL & CO','Olá João','Nuno','W'.repeat(24),...Object.keys(glyphs).filter(c=>c.trim())]){
  const mesh=new DataView(makeSTL(name))
  assert.equal(mesh.byteLength,84+50*mesh.getUint32(80,true))
}
assert.throws(()=>makeSTL(' '), RangeError)
assert.throws(()=>makeSTL('🧡'), RangeError)

// Check the binary file itself, including the flat bed and the fixed relief.
for (const [width,height,thickness] of [[40,15,1],[250,100,10],[40,100,9.7],[250,15,3.2]]){
  const mesh=new DataView(makeSTL('João & Inês',{width,height,thickness}))
  const axes=[[],[],[]]
  for(let offset=84;offset<mesh.byteLength;offset+=50){
    for(let i=0;i<9;i++) axes[i%3].push(mesh.getFloat32(offset+12+i*4,true))
  }
  assert.deepEqual(axes.map(a=>Math.max(...a)-Math.min(...a)),[width,height,Math.fround(thickness+1.5)])
  assert.deepEqual([...new Set(axes[2])].sort((a,b)=>a-b),[0,Math.fround(thickness),Math.fround(thickness+1.5)])
}
assert.throws(()=>makeSTL('A',{width:0,height:35,thickness:4}),RangeError)
