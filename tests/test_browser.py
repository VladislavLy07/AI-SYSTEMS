from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import subprocess,sys,time,urllib.request,json,sqlite3,os,tempfile
screens = os.getenv('AI_SYSTEMS_SCREENSHOTS')
def screenshot(page, name, *, full_page=False):
 if screens:
  page.screenshot(path=str(Path(screens) / name), full_page=full_page)

P=Path(__file__).resolve().parents[1]; errors=[];log=[]
with sync_playwright() as w:
 browser=w.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':850},accept_downloads=True)
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('AI_SYSTEMS_TEST_URL') or (P/'index.html').as_uri()); page.wait_for_selector('.directory-entry');assert page.locator('.directory-entry').count()==8
 assert page.locator('html').get_attribute('data-theme')=='dark';assert not page.locator('#nav').is_visible()
 geometry=page.locator('.directory-entry').first.bounding_box()
 page.locator('#shellTheme').click();assert page.locator('html').get_attribute('data-theme')=='light'
 assert page.locator('.directory-entry').first.bounding_box()==geometry
 assert page.locator('.brand-hex').count()==1
 screenshot(page,'workspace-light.png',full_page=True)
 page.locator('#shellTheme').click();screenshot(page,'workspace-dark.png',full_page=True)
 page.locator('#shellTheme').click()
 page.locator('#globalSearch').click()
 field=page.locator('#findText')
 top=field.bounding_box()['y']
 field.fill('IDEF3')
 assert field.bounding_box()['y']==top
 page.keyboard.press('ArrowDown')
 page.keyboard.press('Enter')
 page.wait_for_selector('.idef-diagram')
 assert 'IDEF3' in page.title()
 page.keyboard.press('Control+k')
 expect(page.locator('#matches a').first).to_contain_text('IDEF3')
 page.keyboard.press('Escape')
 page.locator('#brand').click()
 page.locator('.directory-entry').filter(has_text='DGTU Intelligence').click();page.wait_for_selector('.subject-card');assert page.locator('.subject-card').count()==8
 page.locator('.subject-card').first.click();page.wait_for_selector('.work-description small');expect(page.locator('.assignment-register')).not_to_have_attribute('open','');page.locator('#contextGuide summary').click();assert page.locator('#contextText').inner_text();page.keyboard.press('Escape');assert not page.locator('#contextGuide').get_attribute('open')
 page.locator('#brand').click();page.locator('.directory-entry').filter(has_text='DGTU Intelligence').click();page.wait_for_selector('.subject-card')
 screenshot(page,'preview.png',full_page=False)
 for s in ['db','vmip','iis','isit','design','server','std']:
  page.evaluate("id=>setRoute(id,'demo',0)",s); page.wait_for_selector('#content .panel');
  assert not any(text.strip() for text in page.locator('#modelPane pre.code:visible').all_inner_texts()),s
  if s=='db':
   page.locator('.source-view summary').click()
   assert 'SELECT' in page.locator('.source-view pre').inner_text()
   page.locator('.source-view summary').click()
   for query,count in [('Орлова',4),('неттакого',0)]:
    page.locator('#search').fill(query)
    expect(page.locator('#count')).to_contain_text(f'Найдено {count} из')
   page.locator('#search').fill('')
  if s=='vmip':assert '112' in page.locator('#calcResult').inner_text();page.locator('#months').fill('1');assert '101' in page.locator('#calcResult').inner_text()
  if s=='iis':assert '361' in page.locator('#content').inner_text();page.locator('#datasetMode').select_option('raw');assert 'Пропуск' in page.locator('#dataset').inner_text();
  if s=='isit':
   page.locator('#role').select_option('operator');assert 'Запрещено' in page.locator('#rights').inner_text();page.locator('#grantToggle').click();assert page.locator('#rights').inner_text().count('Запрещено')==6
   for i in range(1,4):page.locator('#labSelect').select_option(str(i));page.wait_for_selector('#isitLab h3')
   page.locator('#labSelect').select_option('2');page.locator('#queryChoice').select_option('4');assert 'Анна Орлова' in page.locator('#queryResult').inner_text()
  if s=='design':
   for i in range(3):page.locator('#labSelect').select_option(str(i));page.wait_for_selector('#designLab h3')
   for i,count in [(3,5),(4,4)]:
    page.evaluate("i=>setRoute('design','demo',i)",i)
    assert page.locator('.idef-diagram').count()==count
  if s=='server':
   for i in range(9):page.locator('#labSelect').select_option(str(i));page.wait_for_selector('#serverLab h3');
   page.locator('#labSelect').select_option('0');assert 'Палиндром: да' in page.locator('#exResult').inner_text()
  if s=='std':
   for i in range(8):page.locator('#labSelect').select_option(str(i));page.wait_for_selector('#stdLab h3')
  page.evaluate("id=>setRoute(id,'labs')",s);assert page.locator('.work-row').count()>0
  page.locator('.resources summary').click();page.get_by_role('link',name='Файлы и исходники').click();assert page.locator('.file-row').count()>0
  page.evaluate("id=>setRoute(id,'deliver')",s)
  with page.expect_download() as d:page.get_by_text('Скачать комплект ZIP',exact=False).click()
  assert d.value.suggested_filename.endswith('.zip')
  log.append(s+': nav / demo / labs / files / zip OK')
 page.evaluate("setRoute('audit')");box=page.locator('[data-teacher]').first;box.check();page.reload();assert box.is_checked();box.uncheck();assert not box.is_checked()
 page.set_viewport_size({'width':800,'height':1200});page.locator('#brand').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.set_viewport_size({'width':390,'height':844});page.locator('#brand').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');screenshot(page,'mobile.png',full_page=True)
 page.evaluate("setRoute('db')");assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');
 browser.close()
assert not errors,errors
# start real server and test API/database
tmp=tempfile.TemporaryDirectory(); db=Path(tmp.name)/'test.sqlite3'
p=subprocess.Popen([sys.executable,str(P/'backend/server.py'),'--port','8765','--db',str(db)],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
try:
 for _ in range(30):
  try:
   with urllib.request.urlopen('http://127.0.0.1:8765/api/health') as r: assert json.load(r)['database']=='SQLite';break
  except Exception:time.sleep(.1)
 else:raise RuntimeError('server failed')
 from urllib.parse import quote
 with urllib.request.urlopen('http://127.0.0.1:8765/api/clients?q='+quote('орлова')) as r:assert len(json.load(r))==4
 with sqlite3.connect(db) as c:
  assert c.execute('PRAGMA foreign_key_check').fetchall()==[]
  assert c.execute('SELECT COUNT(*) FROM requests').fetchone()[0]==360
  assert c.execute('SELECT COUNT(*) FROM clients').fetchone()[0]==60
 log.append('SQLite API / 4 tables / FK integrity OK')
finally:p.terminate();p.wait();tmp.cleanup()
print('\n'.join(log));print('Browser errors:',errors)
