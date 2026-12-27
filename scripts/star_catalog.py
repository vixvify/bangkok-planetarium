"""Generate a CC BY-SA 4.0 subset of HYG v4.1 (work/hyg.csv)."""
import csv, json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with (root/'work/hyg.csv').open(encoding='utf8') as f:
    rows=[r for r in csv.DictReader(f) if r['id']!='0' and float(r['mag'])<=6.6]
# Keep the brightest 9,000 stellar records for the Mark IV era.
rows.sort(key=lambda r:(float(r['mag']),int(r['id'])))
data=[]
for r in rows[:9000]:
    data.extend([round(float(r['ra'])*15,6),round(float(r['dec']),6), float(r['mag']),
                 float(r['ci'] or .55),float(r['pmra'] or 0),float(r['pmdec'] or 0)])
print(len(data)//6,'stars, limiting magnitude',data[-4], 'brightest',rows[0]['proper'])
target=root/'web/dist/vendor/stars.js'
credit="""// HYG Database v4.1 by David Nash / Astronexus. https://github.com/astronexus/HYG-Database
// Adapted catalogue (selection, unit conversion, rounding) under CC BY-SA 4.0.
// https://creativecommons.org/licenses/by-sa/4.0/
// J2000 RA and Dec in degrees, visual magnitude, B-V, pmRA*cos(dec) and pmDec in mas/yr.
"""
target.write_text(credit+'window.starTable='+json.dumps(data,separators=(',',':'))+';\n',encoding='utf8')

