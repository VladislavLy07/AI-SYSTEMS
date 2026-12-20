"""Build and run the test suites against an isolated local release candidate."""
from concurrent.futures import ThreadPoolExecutor
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
TESTS = ROOT / 'tests'


def run_browser(test, env):
    return subprocess.run(
        [sys.executable, str(test)], cwd=ROOT, env=env,
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=180,
    )


def main():
    subprocess.run([sys.executable, 'src/build.py'], cwd=ROOT, check=True)
    for test in sorted(TESTS.glob('test_*.js')):
        subprocess.run(['node', str(test)], cwd=ROOT, check=True)

    with tempfile.TemporaryDirectory() as temp:
        server = subprocess.Popen(
            [sys.executable, 'backend/server.py', '--port', '0',
             '--db', str(Path(temp) / 'verify.sqlite3')],
            cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
        )
        try:
            prefix = 'AI SYSTEMS: '
            startup = server.stdout.readline().strip()
            if not startup.startswith(prefix):
                raise RuntimeError(f'Could not start the test server: {startup or server.poll()}')
            env = dict(os.environ, AI_SYSTEMS_TEST_URL=startup[len(prefix):])
            tests = sorted(TESTS.glob('test_*.py'))
            failed = False
            with ThreadPoolExecutor(max_workers=3) as executor:
                jobs = {test: executor.submit(run_browser, test, env) for test in tests}
                for test, job in jobs.items():
                    result = job.result()
                    print(f'{test.name}: {"PASS" if result.returncode == 0 else "FAIL"}', flush=True)
                    print(result.stdout.strip(), flush=True)
                    failed |= result.returncode != 0
            return int(failed)
        finally:
            server.terminate()
            try:
                server.wait(timeout=5)
            except subprocess.TimeoutExpired:
                server.kill()
                server.wait()


if __name__ == '__main__':
    raise SystemExit(main())
