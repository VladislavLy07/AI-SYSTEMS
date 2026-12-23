"""Serve only the public manifest under the project prefix and exercise offline reload."""
import hashlib
import json
import os
import shutil
import tempfile
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
screens = os.getenv('AI_SYSTEMS_SCREENSHOTS')


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_downloads(buttons):
    expect(buttons.first).to_be_visible()
    for button in buttons.all():
        path = button.get_attribute('data-file')
        digest = button.evaluate("""async link => {
            const response = await fetch(link.href);
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const bytes = await response.arrayBuffer();
            return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
                value => value.toString(16).padStart(2, '0')).join('');
        }""")
        assert digest == hashlib.sha256((root / path).read_bytes()).hexdigest(), path
    return buttons.count()


with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    site = Path(temp) / 'AI-SYSTEMS'
    public = json.loads((root / 'assets/public-files.json').read_text())
    for name in public + ['sw.js', '.nojekyll', 'assets/public-files.json']:
        assert not Path(name).is_absolute() and '..' not in Path(name).parts
        target = site / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(root / name, target)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Static, directory=temp)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/AI-SYSTEMS/'
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        context = browser.new_context(viewport={'width': 1280, 'height': 850})
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + '#/deposits')
        page.wait_for_function('navigator.serviceWorker.controller !== null')
        assert page.evaluate('navigator.serviceWorker.ready.then(r=>r.scope)') == base
        alternate = page.context.new_page()
        alternate.goto(base + 'dgtu.html')
        expect(alternate.locator('.subject-card')).to_have_count(8)
        alternate.close()
        page.context.set_offline(True)
        page.reload()
        page.locator('#deposit-add').click()
        page.locator('[name=rate2]').fill('9.5')
        page.locator('[name=exit2]').fill('2028-07-31')
        page.locator('#deposit-save').click()
        page.reload()
        expect(page.locator('.deposit-bar')).to_have_count(3)
        expect(page.locator('[name=rate2]')).to_have_value('9.5')
        if screens:
            page.locator('#deposit-result').screenshot(path=str(Path(screens) / 'deposits.png'))
        page.goto(base + '#/workspace')
        expect(page.locator('#workMode')).to_contain_text('Демо')
        page.goto(base)
        expect(page.locator('.subject-card')).to_have_count(8)
        page.set_viewport_size({'width': 390, 'height': 850})
        page.goto(base + '#/pilot')
        expect(page.locator('h1')).to_have_text('AI SYSTEMS на iPhone')
        with page.expect_download() as downloaded:
            page.get_by_role('button', name='Скачать HQV').click()
        assert downloaded.value.path().read_bytes() == (root / 'docs/HQV.txt').read_bytes()
        page.get_by_role('navigation',name='Быстрый старт').get_by_role('link', name='Предметы ДГТУ', exact=True).click()
        expect(page.locator('.subject-card')).to_have_count(8)
        page.locator('.subject-card[href="#/pe"]').click()
        expect(page.get_by_role('heading', name='Физическая культура (ОФП/СМГ)', exact=True)).to_be_visible()
        downloads = check_downloads(page.locator('#main [data-file="docs/08-physical-education.md"]'))
        expected_counts = {'db': 6, 'vmip': 1, 'iis': 1, 'isit': 4,
                           'design': 5, 'server': 9, 'std': 8}
        for subject, count in expected_counts.items():
            page.goto(base + f'#/{subject}/labs/0')
            links = page.locator('.course-works a')
            expect(links).to_have_count(count)
            subject_files = page.locator('#main [data-file]')
            if subject_files.count():
                page.get_by_text('Общий архив предмета', exact=True).click()
                downloads += check_downloads(subject_files)
            routes = links.evaluate_all('links=>links.map(link=>link.hash)')
            for route in routes:
                page.goto(base + route)
                downloads += check_downloads(page.locator('.work-downloads [data-file]'))
            assert page.evaluate("document.querySelector('.layout').scrollWidth <= innerWidth")
        page.goto(base + '#/db/demo/2')
        expect(page.locator('#engineering-output')).to_contain_text('Сохранённый результат')
        expect(page.get_by_role('button', name='Выполнить в SQLite')).to_be_disabled()
        with page.expect_download() as downloaded:
            page.locator('.work-downloads [data-file$="lr9-public.docx"]').click()
        assert downloaded.value.path().read_bytes() == (root / 'delivery/academic/db/lr9-public.docx').read_bytes()
        page.locator('#engineering-query').select_option('1')
        expect(page.locator('#engineering-output')).to_contain_text('Строк: 0')
        page.goto(base + '#/isit/demo/1')
        page.locator('#engineering-query').select_option('1')
        expect(page.locator('#engineering-output')).to_contain_text('35000.00')
        page.goto(base + '#/server/labs/0')
        page.locator('.course-works a').first.click()
        expect(page.get_by_role('heading', name='Лабораторная работа № 1 — Условия, строки', exact=True)).to_be_visible()
        page.get_by_role('button', name='К скачиванию').click()
        expect(page.locator('.work-downloads')).to_be_focused()
        expect(page.locator('.work-downloads a[data-file$="sit-1.docx"]')).to_be_visible()
        assert page.url.endswith('#/server/demo/0')
        page.wait_for_function('window.scrollY > 0 || document.querySelector(".layout").scrollTop > 0')
        page.evaluate("location.hash='#/server/demo/5'")
        expect(page.get_by_role('heading', name='Лабораторная работа № 6 — Коллекции', exact=True)).to_be_visible()
        page.wait_for_function('window.scrollY === 0 && document.querySelector(".layout").scrollTop === 0')
        page.locator('.skip').evaluate('link=>link.click()')
        assert page.url.endswith('#/server/demo/5')
        expect(page.locator('#main')).to_be_focused()
        page.goto(base + '#/iis/demo/0')
        with page.expect_download() as downloaded:
            page.locator('.work-downloads [data-file$=".ipynb"]').click()
        assert downloaded.value.path().read_bytes() == (root / 'modules/03-iis/BANKFLOW_LR1.ipynb').read_bytes()
        assert not errors, errors
        browser.close()
        server.shutdown()
    if os.getenv('AI_SYSTEMS_PAGES_ZIP'):
        shutil.make_archive(os.environ['AI_SYSTEMS_PAGES_ZIP'], 'zip', site)
    print(len(public), 'manifest files, scoped worker, offline comparison, CRM and downloads across eight subjects OK', downloads, 'files checked')
