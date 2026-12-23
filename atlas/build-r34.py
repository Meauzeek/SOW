"""Rebuild the Pages assets with Python + numpy and esbuild 0.25.x.
Run from atlas/. BASE may point to an unmodified reference tree in an overlay build."""
from pathlib import Path
import json,os,re,shutil,subprocess,tempfile,numpy as np
root=Path(__file__).resolve().parent
base=Path(os.environ.get('BASE',root))
def src(name):
 p=root/name
 return (p if p.exists() else base/name)
def read(name):return src(name).read_text(encoding='utf8')
def out(name,s):
 p=root/name;p.parent.mkdir(parents=True,exist_ok=True)
 if isinstance(s,bytes):p.write_bytes(s)
 else:p.write_text(s,encoding='utf8',newline='\n')
def join(entries):return '\n;\n'.join(read(n) for n in entries)
vendor=['vendor/d3.min.js','vendor/d3-geo-projection.min.js','vendor/topojson-client.min.js','vendor/turf.min.js','core.js','romanization.js']
index=json.loads(read('data/cities.json'))
rows=[e for file in index['parts'] for e in json.loads(read('data/'+file))]
assert len(rows)==index['count']
with tempfile.TemporaryDirectory() as directory:
 tmp=Path(directory)
 for f in base.glob('*.js'):
  if f.name not in ('terrain-r34.js','atlas-r34.js'):
   (tmp/f.name).write_text(re.sub(r"\.js\?v=r\d+(['\"])",r'.js\1',read(f.name)),encoding='utf8')
 subprocess.run([os.environ.get('ESBUILD','esbuild'),'app.js','--bundle','--platform=browser','--target=es2020','--format=iife','--minify','--outfile=main.js'],cwd=tmp,check=True)
 out('atlas-r34.js',join(vendor)+'\n;\n(()=>{const __ATLAS_CITIES__='+json.dumps(json.dumps(rows,separators=(',',':'),ensure_ascii=False),ensure_ascii=False)+';\n'+(tmp/'main.js').read_text(encoding='utf8')+'\n})();')
worker=read('terrain-worker.js')
names=re.findall("'([^']+)'",worker.splitlines()[0])
out('terrain-r34.js',join([n.split('?')[0] for n in names])+'\n;\n'+worker.split('\n',1)[1])
out('atlas-r34.css','\n'.join(read(n+'.css') for n in ('style','qualithm','ming-font','theme','profile','rankings','interface')))
def grid(mode):
 data=np.fromfile(src('data/elevation-'+mode+'.f32'),dtype='<f4').reshape(450,4,900,4)
 return np.rint(data.mean(axis=(1,3))).astype('<i2').tobytes()
out('data/overview-r34.bin',grid('surface')+grid('bed'))
