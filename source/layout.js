import glyphs from './outlines.json' with {type:'json'}

export const dimensions = {
  width: [40,250,1,120],
  height: [15,100,1,35],
  thickness: [1,10,0.1,4]
}
export const defaults = Object.fromEntries(Object.entries(dimensions).map(([key,spec])=>[key,spec[3]]))
export const relief = 1.5
export const radius = 4

// Outlines use the same Manrope Bold as the preview, with 2000 units per em.
export function lettering(text, {width,height}) {
  let x=0
  const parts=[], counts=[]
  for (const ch of text.trim().normalize('NFC')) {
    const glyph=glyphs[ch]
    if (!glyph) throw new RangeError('Replace “'+ch+'” to print. STL supports Latin letters, numbers and common punctuation.')
    const [advance,polygons]=glyph
    if (polygons.length) counts.push(polygons.length)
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
  const scale=Math.min(height*.432/2000,width*.88/w,height*.63/h)
  const scaled=parts.map(poly=>poly.map(ring=>ring.map(([u,v])=>[(u-cx)*scale,(v-cy)*scale])))
  let index=0
  return counts.map(n=>scaled.slice(index,index+=n))
}

