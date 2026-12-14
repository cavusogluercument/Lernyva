from fontTools import subset
from fontTools.ttLib import TTFont
from pathlib import Path
import base64,json
source='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font=TTFont(source)
options=subset.Options()
options.recalc_bounds=True
options.recalc_timestamp=False
sub=subset.Subsetter(options=options)
chars=set(range(32,0x250))|set(range(0x370,0x400))|set(range(0x2000,0x2070))|set(range(0x2070,0x20d0))|set(range(0x2190,0x2300))|{0x25a0,0x25a1,0x25cb,0x2713,0xfffd}
sub.populate(unicodes=chars);sub.subset(font)
path=Path('/tmp/bilvion-subset.ttf');font.save(path)
font=TTFont(path);glyphs=font.getGlyphOrder();cmap=font.getBestCmap();units=font['head'].unitsPerEm
metrics={str(cp):[font.getGlyphID(name),round(font['hmtx'].metrics[name][0]*1000/units)] for cp,name in cmap.items()}
head=font['head'];hhea=font['hhea']
metadata={'bbox':[round(getattr(head,n)*1000/units) for n in ['xMin','yMin','xMax','yMax']],'ascent':round(hhea.ascent*1000/units),'descent':round(hhea.descent*1000/units),'metrics':metrics,'font':base64.b64encode(path.read_bytes()).decode()}
Path('web/booklet-font.mjs').write_text('export const bookletFont='+json.dumps(metadata,separators=(',',':'))+';\n')
print('Font subset',path.stat().st_size,'bytes',len(metrics),'codepoints')
