"""Serve only the public manifest under the project prefix and exercise offline reload."""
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
        page = browser.new_page(viewport={'width': 1280, 'height': 850})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base + '#/deposits')
        page.wait_for_function('navigator.serviceWorker.controller !== null')
        assert page.evaluate('navigator.serviceWorker.ready.then(r=>r.scope)') == base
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
        page.goto(base + '#/study')
        expect(page.locator('.subject-card')).to_have_count(8)
        assert not errors, errors
        browser.close()
        server.shutdown()
    if os.getenv('AI_SYSTEMS_PAGES_ZIP'):
        shutil.make_archive(os.environ['AI_SYSTEMS_PAGES_ZIP'], 'zip', site)
    print(len(public), 'manifest files, scoped worker, offline comparison, CRM demo and subjects OK')
