"""Genera assets/fonts/aula-piezas.woff2: las piezas de ajedrez del sitio como tipografía.

Dibujo propio (mismo perfil que las piezas 3D y el caballo del logo). Así las piezas
se ven iguales en todos los equipos y ningún celular las cambia por un emoji.
Solo hace falta ejecutarlo si se cambia el dibujo:
    pip install fonttools brotli shapely
    python3 herramientas/fuente-piezas.py
"""
import re
from pathlib import Path
from shapely.geometry import Polygon, Point, box, LineString
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

RAIZ = Path(__file__).resolve().parent.parent

def simetrica(puntos):
    """perfil derecho (distancia al eje, altura) -> figura simétrica"""
    return Polygon([(32 + x, y) for x, y in puntos] + [(32 - x, y) for x, y in reversed(puntos)])

def curva(p0, p1, p2, p3, n=14):
    return [tuple((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t*t*c + t**3*d
            for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i/n for i in range(n+1))]

def redonda(f, r=.55):
    return f.buffer(-r).buffer(2*r).buffer(-r)

def pie(ancho, cuello, y):
    """base común: canto y moldura que sube hasta el cuello en la altura y"""
    return [box(32-ancho, 55, 32+ancho, 60.5).buffer(.8),
            simetrica([(ancho-2.2, 55.5)] + curva((ancho-2.4, 52.5), (ancho-5, 47.5), (cuello+1.2, 48), (cuello, y)))]

def anillo(ancho, y, alto=3):
    return box(32-ancho+alto/2, y, 32+ancho-alto/2, y+.01).buffer(alto/2)

def trazo_svg(d):
    """lee un trazado M/L/C/Z absoluto y lo convierte en polígonos"""
    figs, pts = [], []
    for orden, nums in re.findall(r'([MLCZ])([^MLCZ]*)', d):
        n = [float(v) for v in re.findall(r'-?\d*\.?\d+', nums)]
        pares = list(zip(n[::2], n[1::2]))
        if orden == 'M': pts = [pares[0]]; pares = pares[1:]
        if orden == 'L' or (orden == 'M' and pares): pts += pares
        if orden == 'C':
            for i in range(0, len(pares), 3): pts += curva(pts[-1], *pares[i:i+3])[1:]
        if orden == 'Z': figs.append(Polygon(pts).buffer(0))
    return figs

# --- siluetas ---
peon = [*pie(14, 4.6, 40), simetrica([(4.8, 42), (4.1, 33)]), anillo(8.2, 33.5), Point(32, 24.5).buffer(7.6, 32)]
torre = [*pie(16, 8.6, 42), simetrica([(8.8, 44), (7.6, 28)]), anillo(10.6, 27.5),
         simetrica([(8.6, 27), (12, 23.5), (12, 12.5), (8, 12.5), (8, 16.5), (3.2, 16.5), (3.2, 12.5)])]
alfil = [*pie(15, 5.2, 40), simetrica([(5.2, 42), (4.2, 32)]), anillo(8.8, 32.5),
         simetrica(curva((0, 9.5), (4.5, 13), (8.6, 18.5), (8.6, 23)) + curva((8.6, 23), (8.6, 27.5), (6, 30), (4, 31.5))),
         Point(32, 8.6).buffer(2.7, 24)]
ranura = LineString([(33, 21.5), (39.5, 14.6)]).buffer(.95)
dama = [*pie(16.5, 5.8, 39), simetrica([(5.8, 41), (4.8, 29)]), anillo(9.2, 29),
        Polygon([(25.6, 28.5), (18.4, 13.4), (25, 18.6), (26.4, 10.2), (30, 17.4), (32, 8.6), (34, 17.4), (37.6, 10.2), (39, 18.6), (45.6, 13.4), (38.4, 28.5)]),
        *[Point(x, y).buffer(1.9, 16) for x, y in ((18.2, 12.6), (26.2, 9.2), (32, 7.4), (37.8, 9.2), (45.8, 12.6))]]
rey = [*pie(17, 6.2, 39), simetrica([(6.2, 41), (5.2, 29)]), anillo(9.8, 29),
       simetrica([(6, 28.5)] + curva((6.4, 27), (7.4, 22), (9.6, 18.6), (10.4, 16.4)) + curva((10.4, 16.4), (6, 13.6), (3, 13.2), (0, 13))),
       box(30.5, 3.4, 33.5, 14), box(27.2, 6.2, 36.8, 9.2)]
# el caballo es el del logo (MARK en assets/app.js)
app = (RAIZ / 'assets/app.js').read_text(encoding='utf8')
logo = trazo_svg(re.search(r"knight:'([^']+)'", app)[1])[0]
cortes = trazo_svg(re.search(r"cuts:'([^']+?Z)M14\.2", app)[1])
def encajar(f):
    from shapely.affinity import affine_transform
    return affine_transform(f, [.98, 0, 0, .98, .9, 3.4])
caballo = [encajar(logo), box(18, 46, 47, 50.5), *pie(16, 13, 49)[:1], box(18.5, 49, 45.5, 55.5)]
detalle_caballo = [encajar(c) for c in cortes]

PIEZAS = {  # pieza: (figuras, calados, alturas de las líneas interiores)
    'k': (rey, [], [(54.2, 15), (28.9, 8)]), 'q': (dama, [], [(54.2, 14.5), (28.9, 7.4)]),
    'r': (torre, [], [(54.2, 14), (27.4, 9), (22.2, 11)]), 'b': (alfil, [ranura], [(54.2, 13), (32.4, 7)]),
    'n': (caballo, detalle_caballo, [(54.2, 14)]), 'p': (peon, [], [(54.2, 12), (33.4, 6.4)]),
}
GROSOR = 1.9

def glifo(figura):
    pluma = TTGlyphPen(None)
    figuras = figura.geoms if hasattr(figura, 'geoms') else [figura]
    for f in figuras:
        if f.is_empty or f.area < .05: continue
        f = f.simplify(.035)
        for i, anillo_ in enumerate([f.exterior, *f.interiors]):
            pts = list(anillo_.coords)[:-1]
            area = sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(pts, pts[1:]+pts[:1]))
            if (area < 0) != (i == 0): pts.reverse()
            q = [(round(x/64*1000), round(800 - y/64*1000)) for x, y in pts]
            pluma.moveTo(q[0]); [pluma.lineTo(p) for p in q[1:]]; pluma.closePath()
    return pluma.glyph()

glifos = {'.notdef': TTGlyphPen(None).glyph()}; mapa = {}
for i, clave in enumerate('kqrbnp'):
    figs, calados, lineas = PIEZAS[clave]
    s = redonda(unary_union(figs))
    hueco = unary_union(calados) if calados else None
    llena = s.difference(hueco) if hueco else s
    contorno = s.difference(s.buffer(-GROSOR))
    interior = [box(32-w, y-.75, 32+w, y+.75).intersection(s) for y, w in lineas]
    abierta = unary_union([contorno, *interior, *([hueco.intersection(s)] if hueco else [])])
    # la llena conserva la silueta completa: bajo el contorno hace de relleno
    glifos['blanca_'+clave] = glifo(abierta); glifos['negra_'+clave] = glifo(s if clave not in 'nb' else llena)
    mapa[0x2654+i] = 'blanca_'+clave; mapa[0x265A+i] = 'negra_'+clave

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(list(glifos)); fb.setupCharacterMap(mapa); fb.setupGlyf(glifos)
fb.setupHorizontalMetrics({g: (1000, fb.font['glyf'][g].xMin if fb.font['glyf'][g].numberOfContours else 0) for g in glifos})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({'familyName': 'Aula Piezas', 'styleName': 'Regular'})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, sTypoLineGap=0, usWinAscent=800, usWinDescent=200); fb.setupPost()
fb.font.flavor = 'woff2'
destino = RAIZ / 'assets/fonts/aula-piezas.woff2'
fb.save(destino); print(destino.name, destino.stat().st_size, 'bytes')
