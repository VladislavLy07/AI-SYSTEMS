from playwright.sync_api import sync_playwright, expect
import json
import os
base = os.getenv("AI_SYSTEMS_TEST_URL", "http://127.0.0.1:8795/").rstrip("/") + "/"
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in [390,800,1280]:
        p=browser.new_page(viewport={'width':width,'height':850}, accept_downloads=True)
        p.set_default_timeout(10000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto(base + '#/module-banking')
        p.get_by_role('link',name='Вклад и облигация').click()
        expect(p.locator('#finance-result')).to_contain_text('YTM: 10.00')
        p.locator('[name=principal]').fill('100000')
        p.locator('#finance-save').click()
        p.reload()
        expect(p.locator('[name=principal]')).to_have_value('100000')
        with p.expect_download() as downloaded: p.locator('#finance-export').click()
        data=json.loads(downloaded.value.path().read_bytes())
        assert data['result']['totals'][0]>112682
        p.locator('#finance-import').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{'})
        expect(p.locator('#finance-status')).to_contain_text('некорректный JSON')
        p.locator('#finance-import').set_input_files(downloaded.value.path())
        expect(p.locator('#finance-status')).to_contain_text('Сценарий открыт')
        p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        p.context.set_offline(True)
        p.reload()
        expect(p.locator('#finance-result')).to_contain_text('112682.50')
        p.click('#shellTheme')
        assert p.evaluate("document.querySelector('.layout').scrollWidth<=innerWidth")
        assert not errors,errors
        print(width,'comparison, reload, JSON, offline, theme OK')
        p.close()
