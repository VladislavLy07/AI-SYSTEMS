"""Run against the normal local AI SYSTEMS HTTP build."""
import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

base = os.environ.get('AI_SYSTEMS_TEST_URL', 'http://127.0.0.1:8795/').rstrip('/') + '/'
screens = os.getenv('AI_SYSTEMS_SCREENSHOTS')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390, 800, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 850}, accept_downloads=True)
        page.set_default_timeout(10000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base+'#/module-banking')
        page.get_by_role('link', name='Календарь денег').click()
        result = page.locator('#liquidity-result')
        expect(result).to_contain_text('Не хватает')
        expect(result).to_contain_text('Суммы хватает')
        expect(result).to_contain_text('Потребность покрывает только облигация')
        expect(page.locator('#liquidity-delete')).to_be_hidden()
        page.evaluate('document.fonts.ready')
        for theme in ('dark', 'light'):
            if theme == 'light':
                page.locator('#shellTheme').click()
            expect(page.locator('html')).to_have_attribute('data-theme', theme)
            assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth")
            if screens:
                page.screenshot(path=str(Path(screens) / f'liquidity-{theme}-{width}.png'))
        page.locator('[name=title]').fill('Мой базовый расчёт')
        page.locator('#liquidity-save').click()
        expect(page.locator('#liquidity-status')).to_contain_text('Копия сохранена')
        page.locator('[name=title]').fill('Вариант с большей потребностью')
        page.locator('[name=minimum]').fill('200000')
        page.locator('#liquidity-save').click()
        expect(result.locator('.liquidity-tag').get_by_text('Не хватает', exact=False)).to_have_count(2)
        page.locator('#globalSearch').click()
        page.locator('#findText').fill('Мой базовый')
        page.locator('#matches button').first.click()
        expect(page.locator('[name=minimum]')).to_have_value('100000')
        page.locator('#liquidity-payment-options summary').click()
        page.locator('#liquidity-add-payment').click()
        page.locator('#liquidity-payments input[type=date]').fill('2027-07-15')
        page.locator('#liquidity-payments input[type=number]').fill('50000')
        page.locator('[name=title]').fill('Два платежа')
        page.locator('#liquidity-save').click()
        expect(result).to_contain_text('В обоих вариантах есть дефицит')
        expect(result).to_contain_text('15.07.2027')
        expect(result.get_by_role('row').filter(has_text='15.07.2028').first).to_contain_text('150')
        assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth")
        page.goto(base+'#/library')
        page.get_by_role('button',name='Два платежа Платежей: 2').click()
        expect(page.locator('#liquidity-payments input[type=number]')).to_have_value('50000')
        page.get_by_role('button',name='Убрать платёж').click()
        page.locator('#liquidity-form button[type=submit]').click()
        expect(result).to_contain_text('Потребность покрывает только облигация')
        page.locator('#liquidity-paper').click()
        expect(page.locator('#paper-status')).to_contain_text('Подготовлена покупка')
        expect(page.locator('#paper-form [name=quantity]')).to_have_value('99')
        page.locator('#paper-form button.btn').click()
        expect(page.locator('#paper-status')).to_contain_text('Операция сохранена')
        page.locator('[name=kind]').select_option('quote')
        page.locator('#paper-form button.btn').click()
        expect(page.locator('#paper-result')).to_contain_text('100 % стоимости позиций с котировкой')
        page.get_by_text('Предстоящие купоны и погашения', exact=True).click()
        expect(page.locator('#paper-result')).to_contain_text('Купон и погашение')
        page.goto(base+'#/audit')
        page.get_by_text('Данные и настройки', exact=True).click()
        with page.expect_download() as downloaded:
            page.locator('#exportAll').click()
        backup = json.loads(downloaded.value.path().read_bytes())['data']
        assert len(json.loads(backup['bankflow:v1.1:liquidityCases'])) == 3
        assert json.loads(backup['bankflow:v1.1:paperLedger'])['operations'][0]['bond']['years'] == 2
        page.locator('#importAll').set_input_files(downloaded.value.path())
        expect(page.locator('#toast')).to_contain_text('импортированы')
        page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        page.context.set_offline(True)
        page.goto(base+'#/liquidity')
        expect(page.locator('#liquidity-library option')).to_have_count(4)
        page.locator('#liquidity-library').select_option(label='Два платежа')
        expect(result).to_contain_text('Остаток после платежей по датам')
        expect(page.locator('#liquidity-payments input[type=number]')).to_have_value('50000')
        assert not errors,errors
        print(width, 'both themes, variants, search, portfolio, backup and offline OK')
        page.close()
    browser.close()
