"""Run against backend/server.py with a temporary database."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.getenv('AI_SYSTEMS_TEST_URL', 'http://127.0.0.1:8795/').rstrip('/') + '/'
screens = os.getenv('AI_SYSTEMS_SCREENSHOTS')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (390, 800, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 850}, has_touch=width < 1000,
                                service_workers='block')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(6000)
        page.goto(base)
        page.wait_for_function('server === true')
        page.evaluate("localStorage.setItem('bankflow:v1.1:activity','[null,{}]')")
        targets = set()
        for theme in ('dark', 'light'):
            expect(page.locator('html')).to_have_attribute('data-theme', theme)
            page.evaluate('document.fonts.ready')
            if screens:
                page.screenshot(path=str(Path(screens) / f'home-{theme}-{width}.png'))
            page.locator('#globalSearch').click()
            expect(page.locator('#findText')).to_be_focused()
            page.keyboard.press('Escape')
            cards = page.locator('.directory-entry')
            expect(cards).to_have_count(3)
            assert cards.evaluate_all('cards=>cards.map(card=>card.hash)') == ['#/study','#/module-brokerage','#/module-banking']
            expect(page.locator('.workspace-examples, #contextGuide')).to_have_count(0)
            for i in range(3):
                card = cards.nth(i)
                route = card.get_attribute('href')
                card.click()
                page.wait_for_url('**/' + route)
                page.wait_for_selector('.module-directory, .subject-card')
                assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth"), route
                targets.update(page.locator('a.directory-item').evaluate_all('links=>links.map(a=>a.hash)'))
                page.go_back()
                expect(cards.first).to_be_visible()
            page.locator('#shellTheme').click()
        for route in sorted(targets):
            page.goto(base + route)
            page.wait_for_function('hash=>location.hash===hash && !document.querySelector(".module-directory,.workspace-directory")', arg=route)
            assert page.locator('#main').inner_text().strip(), route
            assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth"), (width,route)
        page.goto(base + '#/iis/demo/0')
        expect(page.locator('.work-downloads')).to_be_visible()
        page.goto(base + '#/liquidity')
        page.locator('[name=title]').fill('План на март')
        page.locator('#liquidity-save').click()
        page.goto(base + '#/library')
        page.reload()
        expect(page.locator('a.library-item').first).to_be_visible()
        page.locator('[data-library-case]').first.click()
        expect(page.locator('[name=title]')).to_have_value('План на март')
        page.route('**/api/requests', lambda route: route.abort())
        page.goto(base + '#/workspace')
        expect(page.locator('#workMode')).to_contain_text('только чтение')
        expect(page.locator('#requestForm button[type=submit]')).to_be_disabled()
        page.locator('[data-status="Закрыто"]').click()
        expect(page.locator('#workFilter')).to_have_value('Закрыто')
        expect(page.locator('[data-req-id]').first).to_be_disabled()
        assert not errors, errors
        print(width, len(targets), 'destinations, both themes, history, library, SQLite outage OK')
        page.close()
    browser.close()
