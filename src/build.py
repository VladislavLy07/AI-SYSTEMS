from pathlib import Path
import json,base64,zipfile,shutil,csv,mimetypes
P=Path(__file__).resolve().parents[1]; subjects=json.loads((P/'src/subjects.json').read_text(encoding='utf-8'));data=json.loads((P/'src/demo-data.json').read_text(encoding='utf-8'));
with (P/'modules/03-iis/requests_clean.csv').open(encoding='utf-8') as f:
 data['clean']=[{**r,'id':int(r['id']),'client_id':int(r['client_id']),'employee_id':int(r['employee_id']),'product_id':int(r['product_id']),'hours':float(r['hours'])} for r in csv.DictReader(f)]
import runpy
data["schedule"],data["duration"]=runpy.run_path(str(P/"modules/07-standards/schedule.py"))["write_csv"]()
files={};
def add(p,subject):
 k=p.relative_to(P).as_posix();mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream';b=p.read_bytes(); binary=p.suffix in ['.png','.zip','.sqlite3','.sqlite','.accdb','.xlsx','.docx','.pdf']; files[k]={'name':p.name,'subject':subject,'mime':mime,'encoding':'base64' if binary else 'text','content':base64.b64encode(b).decode() if binary else b.decode('utf-8')}
for s in subjects:
 for p in sorted((P/'modules'/s['folder']).rglob('*')):
  if p.is_file() and '__pycache__' not in p.parts:add(p,s['id'])
for p in sorted((P/'data').glob('*.csv')):add(p,'iis' if p.name=='requests_raw.csv' else 'db')
for p in sorted((P/'database').glob('*.sql')):add(p,'db')
for name in ['08-physical-education.md', 'HQV.txt', 'ARCHITECTURE.md', 'AUDIT.md']:
 add(P/'docs'/name,'all')
add(P/'backend/server.py','db')
# Shared source documents remain available only in the subject archive.
for path, subject_id in [('delivery/academic/design/project-report.docx','design'),('delivery/academic/server/gorbanev-report.pdf','server')]:
 if path not in files: add(P/path,subject_id)
# Keep the earlier server sources available separately from the report edition.
for name in ['delivery/server/works/http.txt','delivery/server/works/lab10.cpp','delivery/server/defense/server.js']:
 add(P/name,'server')
academic_files = json.loads((P/'src/academic-files.json').read_text(encoding='utf-8'))
for subject_id, works in academic_files.items():
 for artifacts in works.values():
  for label, path in artifacts:
   if path not in files: add(P/path, subject_id)
for subject_id, prefix in [('iis','IIS'), ('server','SIT')]:
 for ext in ['docx', 'pdf', 'zip']:
  path = f'delivery/{subject_id}/AI_SYSTEMS_{prefix}.{ext}'
  if path not in files: add(P/path, subject_id)

# individual zip kits are self-contained in same root layout. Include relevant shared files.
(P/'exports').mkdir(exist_ok=True)
for s in subjects:
 paths=list((P/'modules'/s['folder']).glob('*')); paths=[p for p in paths if p.is_file()]
 if s['id']=='db':paths+=list((P/'database').glob('*.sql'))+list((P/'data').glob('*.csv'))+[P/'backend/server.py'];
 if s['id']=='iis':paths+=[P/'data/requests_raw.csv']
 if s['id']=='std':paths+=[P/'modules/05-design/project.md']
 z=P/'exports'/f"{s['folder']}.zip"
 with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as f:
  def put(name,content):
   info=zipfile.ZipInfo(name,date_time=(2026,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16;f.writestr(info,content)
  for p in sorted(paths):put(p.relative_to(P).as_posix(),p.read_bytes())
  if s['id']=='db':put('index.html',(P/'modules/01-databases/demo.html').read_bytes())
  put('START_HERE.txt',f"BANKFLOW: {s['title']}\n{s['teacher']}\nУчебный комплект: {s['status']}\n{s['next']}\nОткройте README.md или главный документ в modules/{s['folder']}.\n")
 add(z,s['id'])
# Serve binary reports separately. Text previews and models also work with file://.
import hashlib
assets = P / 'assets'
assets.mkdir(exist_ok=True)
for record in files.values():
    if record['encoding'] == 'base64':
        del record['content']
register = json.loads((P / 'docs/strategy-v2/08_REQUIREMENTS_REGISTER.json').read_text())
payload = {'SUBJECTS': subjects, 'DATA': data, 'FILES': files, 'REGISTER': register, 'ACADEMIC_FILES': academic_files,
           'ACADEMIC_EXAMPLES': json.loads((P/'src/academic-examples.json').read_text(encoding='utf-8'))}
# Keep the trainer synchronized with the original defence guides.
import re, html as html_text
guide = (P/'delivery/server/defense/guide.html').read_text()
qa = json.loads((P/'modules/07-standards/solutions.json').read_text())['qa']
def plain(text):
    return html_text.unescape(re.sub(r'<[^>]+>', '', text)).strip()
payload['REHEARSAL'] = {
    'server': [[plain(q), plain(a)] for q,a in re.findall(r'<h3>([0-9]+\. .*?)</h3><p>(.*?)</p>',guide,re.S)],
    'std': [[q['text'],a['text']] for q,a in zip(qa[::2],qa[1::2])]
}
assert len(payload['REHEARSAL']['server'])==25 and len(payload['REHEARSAL']['std'])==33
def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))
def catalog_text(records):
    return ''.join('const '+key+'='+compact(value)+';\n' for key,value in records.items())

# The self-contained export retains every text asset. The web entry points
# initially carry metadata and small snippets only; heavy source material is
# loaded as a versioned script on demand (works on file:// as well as HTTPS).
full_catalog = catalog_text(payload)
deferred_paths = []
content_dir = assets / 'content'
content_dir.mkdir(exist_ok=True)
for path, record in files.items():
    text = record.get('content')
    if record['encoding'] != 'text' or text is None or len(text.encode('utf-8')) < 40000:
        continue
    digest = hashlib.sha256((path+'\0'+text).encode('utf-8')).hexdigest()[:16]
    chunk = content_dir / (record['subject']+'-'+digest+'.js')
    relative = chunk.relative_to(P).as_posix()
    chunk.write_text('Object.assign(FILES['+compact(path)+'],{content:'+compact(text)+'});\n',encoding='utf-8')
    record.pop('content')
    record['deferred'] = relative
    deferred_paths.append(relative)
(assets / 'catalog.js').write_text(catalog_text(payload),encoding='utf-8')
scripts = ['assets/catalog.js','src/campus-data.js','modules/06-server/exercises.js','modules/06-server/lab-solutions.js','src/financial.js','src/workspace.js','src/standards.js','src/studio.js','src/visuals.js','src/access.js','src/laboratory.js','src/app.js']
styles = ['src/style.css','src/studio.css']
template = (P/'src/template.html').read_text()
html = template.replace('__JS__', ''.join('<script src="./'+path+'"></script>' for path in scripts))
html = html.replace('__CSS__', ''.join('<link rel="stylesheet" href="./'+path+'">' for path in styles))
(P/'index.html').write_text(html)

def inline_app(code, css):
    # Protect the raw script element when source examples contain </script>.
    return template.replace('__CSS__', '<style>'+css+'</style>').replace(
        '__JS__', '<script>'+code.replace('</script', '<\\/script')+'</script>')

bundle_code = '\n'.join((P/path).read_text() for path in scripts)
bundle_css = '\n'.join((P/path).read_text() for path in styles)
# A coherent network entry point even if a previous worker still has index.html
# and individual scripts in its cache. Source documents remain normal downloads.
(P/'dgtu.html').write_text(html)

shell = sorted(set(scripts + styles + list(files) + deferred_paths + ['index.html','manifest.webmanifest','kanygin.html','practicum.html','study-downloads.html','interview.html','icon.svg','icon-192.png','icon-512.png']))
# Existing delivery pages have their own relative assets. Keep the published
# dependency list explicit and exclude local server tools from this group.
delivery = {
    'iis': ['results.html', 'AI_SYSTEMS_IIS.pdf', 'AI_SYSTEMS_IIS.docx', 'AI_SYSTEMS_IIS.zip'],
    'server': ['labs.html', 'inches.html', '8.jpg', '9.jpg', '10.jpg', 'lab-solutions.js',
               'AI_SYSTEMS_SIT.pdf', 'AI_SYSTEMS_SIT.docx', 'AI_SYSTEMS_SIT.zip',
               'defense/labs.html', 'defense/guide.html', 'defense/summary.html',
               'defense/style.css', 'defense/logo.svg', 'defense/lab-solutions.js',
               'defense/tasks.js', 'defense/evidence.js', 'defense/demo.js'],
}
for subject, names in delivery.items():
    shell.extend(f'delivery/{subject}/{name}' for name in names if f'delivery/{subject}/{name}' not in shell)
for subject in register['subjects']:
    for work in subject['works']:
        for artifact in work.get('artifacts', []):
            if artifact not in files:
                raise ValueError(f"{work['id']}: missing public artifact {artifact}")
shell += sorted(f.relative_to(P).as_posix() for f in (assets / 'fonts').glob('*.woff2'))
(assets / 'public-files.json').write_text(compact(sorted(set(shell) | {'dgtu.html'})))
worker_template = (P/'src/sw.template.js').read_text()
core = scripts + styles + ['index.html','dgtu.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'] + deferred_paths + sorted(f.relative_to(P).as_posix() for f in (assets / 'fonts').glob('*.woff2'))
digest = hashlib.sha256(worker_template.encode())
for path in core:
    digest.update(path.encode())
    digest.update((P/path).read_bytes())
worker = worker_template.replace('__VERSION__',digest.hexdigest()[:12]).replace('__ASSETS__',compact(['./']+['./'+f for f in core]))
(P/'sw.js').write_text(worker)

# Optional portable build for a single-file handoff.
import argparse
parser = argparse.ArgumentParser()
parser.add_argument('--standalone', type=Path, metavar='HTML')
standalone = parser.parse_args().standalone
if standalone:
    binary = {k:base64.b64encode((P/k).read_bytes()).decode() for k,f in files.items() if f['encoding']=='base64'}
    full_code = full_catalog+'\n'+'\n'.join((P/path).read_text() for path in scripts[1:])
    portable = inline_app('const EMBEDDED='+compact(binary)+';\n'+full_code, bundle_css)
    for font in (assets/'fonts').glob('*.woff2'):
        portable = portable.replace('../assets/fonts/'+font.name,'data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
    standalone.write_text(portable)
