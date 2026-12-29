#!/usr/bin/env python3
"""Negative tests for check-workflow-perms.py: copy the real workflows to a temp dir, break one thing, expect FAIL.
Run: python3 scripts/test-check-workflow-perms.py   (no dependencies beyond PyYAML)"""
import glob, os, shutil, subprocess, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
CHECK = os.path.join(HERE, 'check-workflow-perms.py')
REAL = os.path.join(os.path.dirname(HERE), '.github', 'workflows')


def run(mutate=None, extra=None):
    """Copy the workflows, apply mutate(dir) or add the extra {name: text} files, run the checker -> (rc, output)."""
    with tempfile.TemporaryDirectory() as d:
        for f in glob.glob(os.path.join(REAL, '*.y*ml')):
            shutil.copy(f, d)
        if mutate:
            mutate(d)
        for name, text in (extra or {}).items():
            with open(os.path.join(d, name), 'w') as fh:
                fh.write(text)
        p = subprocess.run([sys.executable, CHECK, d], capture_output=True, text=True)
        return p.returncode, p.stdout + p.stderr


def edit(old, new, name='deploy.yml', count=1):
    def f(d):
        path = os.path.join(d, name)
        with open(path) as fh:
            s = fh.read()
        assert old in s, f'{old!r} not found in {name}: the test is out of date'
        with open(path, 'w') as fh:
            fh.write(s.replace(old, new, count))
    return f


class Checker(unittest.TestCase):
    def fails(self, mutate=None, extra=None, text=None):
        rc, out = run(mutate, extra)
        self.assertEqual(rc, 1, out)
        self.assertIn('FAIL', out)
        if text:
            self.assertIn(text, out)

    def test_real_workflows_pass(self):
        rc, out = run()
        self.assertEqual(rc, 0, out)

    # no job may use environment:
    def test_environment_key(self):
        self.fails(edit('  deploy:\n    needs: ci\n', '  deploy:\n    environment: x\n    needs: ci\n'), text='uses environment:')

    # a .yaml file is scanned too
    def test_yaml_extension_scanned(self):
        text = 'name: x\non: workflow_dispatch\npermissions:\n  contents: read\njobs:\n  j:\n    environment: x\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo hi\n'
        self.fails(extra={'other.yaml': text}, text='other.yaml')


if __name__ == '__main__':
    unittest.main(verbosity=2)
