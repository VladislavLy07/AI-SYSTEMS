"""Cross-product smoke tests against a local AI SYSTEMS HTTP build."""
import json
import os

from playwright.sync_api import expect, sync_playwright

base = os.environ.get('AI_SYSTEMS_TEST_URL', 'http://127.0.0.1:8795/').rstrip('/') + '/'

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390, 800, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 850}, accept_downloads=True)
        page.set_default_timeout(10000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + '#/module-banking')
        page.get_by_role('link', name='Календарь вкладов').click()
        page.locator('[name=exit1]').fill('2028-07-31')
        page.locator('#deposit-save').click()
        expect(page.locator('#deposit-status')).to_contain_text('сохранён')
        expect(page.locator('#deposit-result').get_by_text('Выполнено', exact=True)).to_have_count(1)
        with page.expect_download() as deposit_file:
            page.locator('#deposit-export').click()
        deposit_json = json.loads(deposit_file.value.path().read_bytes())
        assert deposit_json['offers'][1]['exit'] == '2028-07-31'
        page.reload()
        expect(page.locator('[name=exit1]')).to_have_value('2028-07-31')
        page.locator('#deposit-import').set_input_files(deposit_file.value.path())
        expect(page.locator('#deposit-status')).to_contain_text('Сценарий открыт')
        for _ in range(3):
            page.locator('#deposit-add').click()
        expect(page.locator('#deposit-add')).to_be_disabled()
        page.locator('[name=rate4]').fill('8.75')
        expect(page.locator('#deposit-result')).to_contain_text('Пересчитайте')
        page.locator('#deposit-save').click()
        page.reload()
        expect(page.locator('[name=rate4]')).to_have_value('8.75')
        expect(page.locator('.deposit-bar')).to_have_count(5)
        assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth")
        page.locator('#deposit-remove').click()
        expect(page.locator('.deposit-offer')).to_have_count(4)
        page.locator('#deposit-import').set_input_files(deposit_file.value.path())
        expect(page.locator('.deposit-bar')).to_have_count(2)
        expect(page.locator('#deposit-remove')).to_be_disabled()
        page.goto(base + '#/paper')
        page.locator('#paper-form button[type=submit], #paper-form button.btn').click()
        expect(page.locator('#paper-status')).to_contain_text('Операция сохранена')
        page.locator('[name=kind]').select_option('quote')
        page.locator('#paper-form button.btn').click()
        expect(page.locator('#paper-result')).to_contain_text('99')
        with page.expect_download() as trade_file:
            page.locator('#paper-export').click()
        trade_json = json.loads(trade_file.value.path().read_bytes())
        assert [op['kind'] for op in trade_json['operations']] == ['buy', 'quote']
        page.reload()
        expect(page.locator('#paper-result')).to_contain_text('DEMO')
        page.get_by_role('link', name='Quant Lab · проверка SMA').click()
        expect(page.locator('#quant-result')).to_contain_text('Максимальная просадка')
        page.goto(base + '#/module-business')
        page.get_by_role('link', name='Экономика автоматизации').click()
        expect(page.locator('#automation-result')).to_contain_text('7,2')
        page.locator('#automation-save').click()
        page.goto(base + '#/brokerage')
        expect(page.locator('#brokerage-result')).to_contain_text('Модельная премия менеджера')
        page.locator('#brokerage-save').click()
        expect(page.locator('#brokerage-status')).to_contain_text('сохранён')
        page.goto(base + '#/study')
        page.get_by_role('link', name='Знания в работе').click()
        expect(page.locator('#main h2')).to_have_count(8)
        page.goto(base + '#/module-projects')
        page.get_by_role('link', name='Research Intelligence').click()
        page.get_by_role('link', name='Аудит выборок').click()
        expect(page.locator('#main')).to_contain_text('361')
        expect(page.locator('#main')).to_contain_text('360')
        page.goto(base + '#/audit')
        page.get_by_text('Данные и настройки', exact=True).click()
        with page.expect_download() as backup_file:
            page.locator('#exportAll').click()
        backup = json.loads(backup_file.value.path().read_bytes())
        assert all('bankflow:v1.1:'+key in backup['data'] for key in ('depositScenario','paperLedger','automationScenario','brokerageScenario'))
        page.locator('#importAll').set_input_files(backup_file.value.path())
        expect(page.locator('#toast')).to_contain_text('импортированы')
        page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        page.context.set_offline(True)
        page.goto(base + '#/paper')
        expect(page.locator('#paper-result')).to_contain_text('DEMO')
        page.locator('#shellTheme').click()
        assert page.evaluate("document.querySelector('.layout').scrollWidth<=innerWidth")
        assert not errors, errors
        print(width, 'deposits, portable backup, paper account, Quant Lab, business, knowledge, offline OK')
        page.close()
    browser.close()
