"""Regression: per-work reports, actual execution, and source visibility."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'src/academic-files.json').read_text())
with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox']) as browser:
        page=browser.new_page(viewport={'width':390,'height':844})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        for subject in ['design','std']:
            nums=['1','2','3','4','5'] if subject=='design' else ['1.1','1.2','1.3','1.4','2.1','2.2','2.3','3']
            for i,n in enumerate(nums):
                page.goto((ROOT/'dgtu.html').as_uri()+f'#/{subject}/demo/{i}')
                expect(page.locator('.study-guide header span')).to_contain_text('Лабораторная работа № '+n)
                report=page.locator('.work-downloads a[href$=".docx"]')
                expect(report).to_have_count(1)
                path=manifest[subject][n][0][1]
                expect(report).to_have_attribute('href','./'+path)
                assert (ROOT/path).exists()
                expect(report).to_contain_text('ЛР № '+n)
                assert not page.locator('#modelPane [data-file$="variant-3.docx"]').count()
                expect(page.locator('#modelPane [aria-busy=true]')).to_have_count(0)
                assert page.locator('#modelPane').inner_text().strip()
                assert 'Не загрузился' not in page.locator('#modelPane').inner_text()
        page.goto((ROOT/'dgtu.html').as_uri()+'#/std/demo/5')
        page.locator('#groupA').fill('20')
        expect(page.locator('#modelValue')).to_contain_text('60')
        page.goto((ROOT/'dgtu.html').as_uri()+'#/server/demo/0')
        expect(page.locator('#academic-live-output')).to_contain_text('Выполнено')
        page.locator('[data-exact="0"]').click()
        assert 'Нажмите' not in page.locator('#exact-0').inner_text()
        expect(page.locator('#exactTasks details').first).to_contain_text('Код задания')
        page.locator('#work-nav').select_option('#/server/demo/1')
        expect(page.locator('.study-guide header span')).to_contain_text('Лабораторная работа № 2')
        expect(page.locator('.work-downloads a[href$=".docx"]')).to_have_attribute('href','./delivery/server/works/sit-2.docx')
        page.goto((ROOT/'dgtu.html').as_uri()+'#/iis/demo/0')
        expect(page.locator('#academic-live-output')).to_contain_text('360')
        page.locator('#academic-limit').fill('10')
        expect(page.locator('#academic-live-output')).to_contain_text('Вне диапазона')
        page.goto((ROOT/'dgtu.html').as_uri()+'#/db/demo/2')
        page.locator('.engineering-example summary').click()
        expect(page.locator('#engineering-sql')).to_be_visible()
        expect(page.locator('#engineering-run')).to_be_disabled()
        expect(page.locator('#engineering-output')).to_contain_text('Сохранённый результат')
        assert not errors,errors
print('13 individual reports, navigation, JS, IIS, standards and static SQL: OK')
