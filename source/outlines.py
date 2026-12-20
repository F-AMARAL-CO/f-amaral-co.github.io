"""Refresh the printable outline subset after changing Manrope.
Requires fonttools[woff], skia-pathops and shapely. Run after npm ci.
"""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from shapely import set_precision

font = instantiateVariableFont(TTFont('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'), {'wght':700})
removeOverlaps(font)
glyphs = font.getGlyphSet()

class Flatten(BasePen):
    def _moveTo(self,p):
        self.loops.append([p])
    def _lineTo(self,p):
        self.loops[-1].append(p)
    def _qCurveToOne(self,b,c):
        a=self.loops[-1][-1]
        for i in range(1,9):
            t=i/8
            self._lineTo(tuple((1-t)**2*x+2*t*(1-t)*y+t*t*z for x,y,z in zip(a,b,c)))

def ring(r):
    return [[int(x),int(y)] for x,y in list(r.coords)[:-1]]

result={}
for code,name in font.getBestCmap().items():
    if not chr(code).isprintable(): continue
    pen=Flatten(glyphs)
    pen.loops=[]
    glyphs[name].draw(pen)
    shape=Polygon()
    for loop in pen.loops:
        shape=shape.symmetric_difference(Polygon(loop).buffer(0))
    shape=set_precision(shape.simplify(2),1)
    parts=[]
    for poly in getattr(shape,'geoms',[shape]):
        if poly.is_empty: continue
        p=orient(poly)
        parts.append([ring(p.exterior)]+[ring(r) for r in p.interiors])
    if parts or code==32:
        result[chr(code)]=[font['hmtx'][name][0],parts]
with open('outlines.json','w') as out:
    json.dump(result,out,separators=(',',':'))
