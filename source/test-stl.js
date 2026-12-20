import assert from 'node:assert/strict'
import {makeSTL} from './stl.js'
import glyphs from './outlines.json' with {type:'json'}
for(const name of ['F. AMARAL & CO','Olá João','Nuno','W'.repeat(24),...Object.keys(glyphs).filter(c=>c.trim())]){
  const mesh=new DataView(makeSTL(name))
  assert.equal(mesh.byteLength,84+50*mesh.getUint32(80,true))
}
assert.throws(()=>makeSTL(' '), RangeError)
assert.throws(()=>makeSTL('🧡'), RangeError)
