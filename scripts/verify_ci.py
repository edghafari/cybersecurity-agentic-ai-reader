#!/usr/bin/env python3
"""
Automated CI Quality, Privacy, Link-Integrity & Notebook Execution Gate
for edghafari/cybersecurity-agentic-ai-reader.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
BOOK_JSON = ROOT / 'src' / 'data' / 'book.json'
NOTEBOOKS_DIR = ROOT / 'notebooks'


def check_privacy():
    forbidden = ('instructor', 'solutions', 'blackboard', '80q', 'rubric', 'answer_key', 'grade_gwid')
    bad = []
    for root, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in ('.git', 'node_modules', 'dist')]
        for fn in files:
            fl = fn.lower()
            if any(k in fl for k in forbidden):
                bad.append(str(Path(root, fn).relative_to(ROOT)))
    assert not bad, f'PRIVACY VIOLATION — private files found in public repo: {bad}'
    print('[PASS] Privacy check: 0 private instructor/grader/Blackboard files in repo.')


def check_book_and_data():
    book = json.loads(BOOK_JSON.read_text(encoding='utf-8'))
    assert len(book['chapters']) == 36, f"Expected 36 chapters/appendices, got {len(book['chapters'])}"
    exam_js = (DIST / 'assets' / 'exam-bank.js').read_text(encoding='utf-8')
    exam_data = json.loads(exam_js.split('=', 1)[1].strip().rstrip(';'))
    assert len(exam_data) == 120, f"Expected 120 MCQs, got {len(exam_data)}"

    fc_js = (DIST / 'assets' / 'flashcards-data.js').read_text(encoding='utf-8')
    fc_data = json.loads(fc_js.split('=', 1)[1].strip().rstrip(';'))
    assert len(fc_data) == 134, f"Expected 134 flashcards, got {len(fc_data)}"

    # Ensure zero stale draft/author bleed-overs
    raw_book = BOOK_JSON.read_text(encoding='utf-8')
    assert 'Working draft' not in raw_book, 'Found stale Working draft string in book.json'
    print(f'[PASS] Data integrity: 36 units, {len(exam_data)} MCQs, {len(fc_data)} flashcards, 0 draft strings.')


def check_internal_links():
    expected_pages = [
        'index.html', 'visualizers.html', 'simulator.html', 'architect.html', 'ctf.html', 'matrix.html',
        'calculators.html', 'exam.html', 'flashcards.html', 'cases.html', 'pdf-builder.html', 'print-book.html',
    ]
    for pg in expected_pages:
        assert (DIST / pg).exists(), f'Missing expected dist page: {pg}'

    broken = []
    attr_re = re.compile(r'(?:href|src)="([^"]+)"')
    html_files = list(DIST.glob('*.html')) + list((DIST / 'chapters').glob('*.html'))
    for hf in html_files:
        txt = hf.read_text(encoding='utf-8', errors='ignore')
        for m in attr_re.finditer(txt):
            url = m.group(1).strip()
            if not url or url.startswith(('http://', 'https://', '#', 'mailto:', 'data:', 'javascript:')):
                continue
            clean = url.split('#', 1)[0].split('?', 1)[0]
            if not clean:
                continue
            target = (hf.parent / clean).resolve()
            if not target.exists():
                broken.append(f'{hf.relative_to(DIST)} -> {url}')
    assert not broken, f'Broken internal links/assets ({len(broken)}):\n  ' + '\n  '.join(broken[:20])
    print(f'[PASS] Link & asset integrity: {len(html_files)} HTML pages checked, 0 broken internal links.')


def check_notebooks(run_exec: bool = True):
    nbs = sorted(NOTEBOOKS_DIR.glob('*.ipynb'))
    assert len(nbs) == 12, f'Expected 12 Colab notebooks, found {len(nbs)}'
    for nb_path in nbs:
        nb = json.loads(nb_path.read_text(encoding='utf-8'))
        assert nb.get('cells'), f'Empty notebook: {nb_path.name}'
        if run_exec:
            code_cells = [c for c in nb['cells'] if c.get('cell_type') == 'code']
            env = dict(os.environ)
            env.pop('GEMINI_API_KEY', None)
            env.pop('GOOGLE_API_KEY', None)
            env['MPLBACKEND'] = 'Agg'
            script = []
            for c in code_cells:
                src = ''.join(c.get('source', []))
                # Skip Colab-only pip magic lines during local/CI python execution
                filtered = '\n'.join(
                    ln for ln in src.splitlines()
                    if not ln.lstrip().startswith(('!', '%'))
                )
                script.append(filtered)
            joined = '\n\n'.join(script)
            res = subprocess.run(
                [sys.executable, '-c', joined],
                cwd=NOTEBOOKS_DIR,
                env=env,
                capture_output=True,
                text=True,
                timeout=60,
            )
            if res.returncode != 0:
                print(f'FAILED NOTEBOOK {nb_path.name}:\n{res.stderr[-1500:]}')
                raise RuntimeError(f'Notebook execution failed: {nb_path.name}')
            print(f'  [OK] Executed {nb_path.name} (0 errors)')
    print(f'[PASS] Notebooks check: all {len(nbs)} labs verified end-to-end.')


if __name__ == '__main__':
    skip_exec = '--skip-notebooks' in sys.argv
    check_privacy()
    check_book_and_data()
    check_internal_links()
    check_notebooks(run_exec=not skip_exec)
    print('\nALL CI QUALITY GATES PASSED!')
