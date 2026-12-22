"""Verify explicit SQL execution and exports with a synthetic local SQLite fixture."""
import csv
import hashlib
import io
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    temp = Path(temp)
    academic_db = temp / 'subjects.sqlite3'
    with sqlite3.connect(academic_db) as conn:
        conn.executescript('''
            CREATE TABLE SUBJECT (SUBJ_ID INTEGER, SUBJ_NAME TEXT, SEMESTER INTEGER, HOUR INTEGER);
            INSERT INTO SUBJECT VALUES (101, 'Синтетический предмет', 1, 24);
        ''')
    original = hashlib.sha256(academic_db.read_bytes()).digest()
    process = subprocess.Popen(
        [sys.executable, 'backend/server.py', '--port', '0',
         '--db', str(temp / 'requests.sqlite3'), '--academic-db', str(academic_db)],
        cwd=root, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
    )
    try:
        base = process.stdout.readline().strip().split()[-1]
        assert base.startswith('http://127.0.0.1:'), base
        with sync_playwright() as pw:
            with pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox']) as browser:
                page = browser.new_page(viewport={'width': 390, 'height': 850})
                page.goto(base + '#/db/demo/2')
                run = page.get_by_role('button', name='Выполнить в SQLite')
                expect(run).to_be_visible()
                expect(page.locator('#engineering-output')).to_contain_text('Сохранённый результат')
                expect(page.locator('#engineering-output')).not_to_contain_text('Синтетический предмет')
                with page.expect_download() as downloaded:
                    page.get_by_role('button', name='Скачать SQL · Access').click()
                assert downloaded.value.suggested_filename == 'db-9-9.1-access.sql'
                assert downloaded.value.path().read_text().startswith('SELECT SUBJ_ID')
                run.click()
                expect(page.locator('#engineering-output')).to_contain_text('Результат SQLite')
                expect(page.locator('#engineering-output')).to_contain_text('Синтетический предмет')
                with page.expect_download() as downloaded:
                    page.get_by_role('button', name='Скачать CSV').click()
                rows = list(csv.reader(io.StringIO(downloaded.value.path().read_text(encoding='utf-8-sig')), delimiter=';'))
                assert rows == [['SUBJ_ID', 'SUBJ_NAME', 'SEMESTER', 'HOUR'],
                                ['101', 'Синтетический предмет', '1', '24']], rows
                page.locator('#engineering-query').select_option('1')
                expect(page.locator('#engineering-output')).to_contain_text('Сохранённый результат')
                page.goto(base + '#/isit/demo/1')
                expect(run).to_be_hidden()
                with page.expect_download() as downloaded:
                    page.get_by_role('button', name='Скачать SQL · MySQL').click()
                assert downloaded.value.suggested_filename.endswith('-mysql.sql')
                assert 'CREATE TABLE employees' in downloaded.value.path().read_text()
        assert hashlib.sha256(academic_db.read_bytes()).digest() == original
        print('Local SQLite: explicit execution, saved/live separation, SQL/CSV export. MySQL: SQL export only')
    finally:
        process.terminate()
        process.wait(timeout=10)
