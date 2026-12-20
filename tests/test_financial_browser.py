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
        expect(p.locator('[name=principal]')).to_be_disabled()
        p.locator('#finance-variant').click()
        p.locator('[name=years]').fill('2')
        p.locator('[name=cashAmount]').fill('10000')
        p.locator('#finance-run').click()
        expect(p.locator('#finance-result')).to_contain_text('Максимальный итог среди доступных вариантов · Облигация')
        expect(p.locator('#finance-result')).to_contain_text('9.1508')
        p.locator('#finance-save').click()
        p.locator('#finance-original').click()
        expect(p.locator('[name=years]')).to_have_value('1')
        p.reload()
        expect(p.locator('[name=years]')).to_have_value('2')
        if width == 390:
            p.goto(base + '#/audit')
            mark = p.locator('[data-progress]').first
            mark.select_option('2')
            key = mark.get_attribute('data-progress')
            p.get_by_text('Данные и настройки',exact=True).click()
            with p.expect_download() as exported:
                p.locator('#exportAll').click()
            backup = json.loads(exported.value.path().read_bytes())
            storage_key = 'bankflow:v1.1:financialScenario'
            assert storage_key in backup['data']
            clean = browser.new_page()
            clean.goto(base + '#/audit')
            clean.get_by_text('Данные и настройки',exact=True).click()
            clean.locator('#importAll').set_input_files(exported.value.path())
            expect(clean.locator(f'[data-progress="{key}"]')).to_have_value('2')
            clean.goto(base + '#/finance')
            expect(clean.locator('[name=years]')).to_have_value('2')
            # Reject the entire import, including a valid progress edit preceding the bad case.
            progress_key = 'bankflow:v1.1:progress'
            backup['data'] = {progress_key:'{}',storage_key:'{"version":99}'}
            clean.goto(base + '#/audit')
            clean.get_by_text('Данные и настройки',exact=True).click()
            clean.locator('#importAll').set_input_files({'name':'bad-backup.json','mimeType':'application/json','buffer':json.dumps(backup).encode()})
            expect(clean.locator('#toast')).to_contain_text('не поддерживается')
            expect(clean.locator(f'[data-progress="{key}"]')).to_have_value('2')
            clean.goto(base + '#/finance')
            expect(clean.locator('[name=years]')).to_have_value('2')
            old = {field:data[field] for field in ('version','createdAt','source','input')}
            clean.locator('#finance-import').set_input_files({
                'name':'legacy-v1.json','mimeType':'application/json','buffer':json.dumps(old).encode()
            })
            expect(clean.locator('#finance-status')).to_contain_text('Сценарий открыт')
            expect(clean.locator('#finance-result')).to_contain_text('112682.50')
            clean.close()
            p.goto(base + '#/finance')
        p.locator('#finance-import').set_input_files({'name':'future.json','mimeType':'application/json','buffer':b'{"version":99}'})
        expect(p.locator('#finance-status')).to_contain_text('не поддерживается')
        with p.expect_download() as unknown:
            p.locator('#finance-keep-file').click()
        assert unknown.value.path().read_bytes() == b'{"version":99}'
        p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        p.context.set_offline(True)
        p.reload()
        expect(p.locator('#finance-result')).to_contain_text('126973.46')
        p.click('#shellTheme')
        assert p.evaluate("document.querySelector('.layout').scrollWidth<=innerWidth")
        assert not errors,errors
        print(width,'case, comparison, backup, JSON, offline, theme OK')
        p.close()
