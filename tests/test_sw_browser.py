"""Verify an interrupted service-worker update over HTTP in Chromium."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

template = (Path(__file__).resolve().parents[1] / 'src/sw.template.js').read_text()
state = {'version': 'one', 'missing': False}
workspace = (Path(__file__).resolve().parents[1] / 'src/workspace.js').read_text()
offline_boot = workspace[workspace.index('async function initOffline()'):]



class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        if self.path == '/sw.js':
            body = template.replace('__VERSION__', state['version']).replace(
                '__ASSETS__', '["./", "./index.html", "./required.js"]')
            content_type = 'text/javascript'
        elif self.path == '/required.js':
            if state['missing']:
                self.send_error(404)
                return
            body = f'window.build = "{state["version"]}";'
            content_type = 'text/javascript'
        elif self.path == '/dgtu.html':
            body = '<!doctype html><script>window.build='+repr(state['version'])+';</script>'
            content_type = 'text/html; charset=utf-8'
        else:
            body = ('<!doctype html><main><input aria-label="Заметка"><span id="offlineState"></span></main>'
                    '<script src="/required.js"></script><script>const $=selector=>document.querySelector(selector);'
                    + offline_boot + ';initOffline();</script>')
            content_type = 'text/html; charset=utf-8'
        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        try:
            self.wfile.write(body.encode())
        except BrokenPipeError:
            pass  # A page may reload while Chromium is reading the superseded response.


with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
            context = browser.new_context()
            page = context.new_page()
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.evaluate("navigator.serviceWorker.register('/sw.js').then(() => true)")
            page.wait_for_function('!!navigator.serviceWorker.controller')
            state.update(version='two', missing=True)
            result = page.evaluate("""async () => {
                const reg = await navigator.serviceWorker.ready;
                const installed = new Promise(resolve => {
                    reg.addEventListener('updatefound', () => {
                        const worker = reg.installing;
                        worker.addEventListener('statechange', () => {
                            if (worker.state === 'redundant' || worker.state === 'activated') resolve(worker.state);
                        });
                    }, {once: true});
                });
                await reg.update();
                return installed;
            }""")
            assert result == 'redundant', result
            page.context.set_offline(True)
            page.reload()
            assert page.evaluate('window.build') == 'one'
            page.context.set_offline(False)
            state.update(version='three', missing=False)
            # This URL was never in the old cache and uses a coherent inline bundle.
            alternate = page.context.new_page()
            alternate.goto(f'http://127.0.0.1:{server.server_port}/dgtu.html')
            assert alternate.evaluate('window.build') == 'three'
            alternate.evaluate("navigator.serviceWorker.ready.then(reg=>reg.update())")
            alternate.close()
            # Navigation requests an update. The original, untouched tab reloads itself.
            page.wait_for_function("window.build === 'three'")
            page.get_by_role('textbox', name='Заметка').fill('Работа в процессе')
            state.update(version='four', missing=False)
            page.evaluate("void navigator.serviceWorker.ready.then(reg => reg.update())")
            page.get_by_role('button', name='Обновить страницу').wait_for()
            assert page.evaluate('window.build') == 'three'
            assert page.get_by_role('textbox', name='Заметка').input_value() == 'Работа в процессе'
            page.get_by_role('button', name='Обновить страницу').click()
            page.wait_for_function("window.build === 'four'")
            page.context.set_offline(True)
            page.reload()
            assert page.evaluate('window.build') == 'four'
            print('Chromium: partial update rejected, fresh URL bypasses stale shell, automatic and manual upgrades preserve the offline build')
            browser.close()
    finally:
        server.shutdown()
