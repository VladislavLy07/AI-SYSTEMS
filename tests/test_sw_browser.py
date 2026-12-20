"""Verify an interrupted service-worker update over HTTP in Chromium."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

template = (Path(__file__).resolve().parents[1] / 'src/sw.template.js').read_text()
state = {'version': 'one', 'missing': False}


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
        else:
            body = '<!doctype html><script src="/required.js"></script>'
            content_type = 'text/html'
        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body.encode())


with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
            page = browser.new_page()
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
            page.evaluate("""async () => {
                const changed = new Promise(resolve => navigator.serviceWorker.addEventListener(
                    'controllerchange', resolve, {once:true}));
                await (await navigator.serviceWorker.ready).update();
                await changed;
            }""")
            page.context.set_offline(True)
            page.reload()
            assert page.evaluate('window.build') == 'three'
            print('Chromium: incomplete update rejected, previous bundle works offline, complete update activates')
            browser.close()
    finally:
        server.shutdown()
