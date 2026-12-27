"""Student interface smoke and interaction checks. Supports web and standalone builds."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
url=os.getenv('CAMPUS_URL',(root/'dgtu.html').as_uri())
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':1366,'height':820},service_workers='block')
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.set_default_timeout(5000)
    p.goto(url,timeout=60000)
    def go(route):
        p.evaluate('r=>location.hash=r','#/'+route)
        p.wait_for_function('r=>subject===r.split("/")[0] && (r.split("/")[1]!=="demo" || (tab==="demo" && lab===Number(r.split("/")[2])))',arg=route)
        p.wait_for_function("!document.querySelector('[aria-busy=true]')")
    expect(p.locator('.campus-tile')).to_have_count(8)
    import json,re
    def amounts(selector='#access-output'):
        return [float(re.sub(r'[^0-9,]','',s).replace(',','.')) for s in p.locator(selector+' .metric strong').all_inner_texts()]
    p.set_viewport_size(dict(width=360,height=800))
    for index,(key,value) in enumerate([('table','Оплата'),('child','Дети'),('dept','2'),('pivot','mean'),('staff','А-02'),('level','group')],7):
        go('db/demo/'+str(index))
        p.select_option('#db-'+key,value)
        if index==7: assert amounts()[-1]==35
        if index==9:
            p.fill('#db-pay','1000')
            assert amounts()==[5,150,850]
        if index==11: assert amounts()[-1]==22000
        if index==12: assert amounts()[0]==3
    go('db/demo/13')
    for action,result in [('remove',[33,286000]),('scale',[33,28600]),('restore',[35,28600]),('reset',[35,286000])]:
        p.click('[data-change='+action+']')
        assert amounts()==result
    go('db/demo/14')
    p.fill('#db-a','-2,5')
    p.fill('#db-b','4')
    assert '1,5' in p.inner_text('#access-output')
    go('db/demo/6')
    data=json.loads((root/'src/academic-examples.json').read_text())
    for uid,*row in data['db:Курсовая']['examples'][4]['rows']:
        p.select_option('#job-id',str(uid))
        assert amounts('#academic-live-output')==row
    p.select_option('#job-id','109')
    assert p.is_hidden('#pay-fields')
    for index in range(2,6):
        go('db/demo/'+str(index))
        for i,item in enumerate(data['db:'+str(index+7)]['examples']):
            p.select_option('#engineering-query',index=i)
            assert p.inner_text('#query-file').endswith('Access: '+str(len(item['rows'])))
    assert not errors,errors
    print('PASS 12 Access labs and staffing')
