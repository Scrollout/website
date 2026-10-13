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


def edit(old, new, name='preview.yml', count=1):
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
        self.assertIn('ok   preview.yml rules', out)

    # (a) deployment_environment must be the literal preview
    def test_templated_environment(self):
        self.fails(edit('deployment_environment: preview', 'deployment_environment: ${{ steps.token.outputs.value }}'), text='literal deployment_environment')

    def test_empty_environment(self):
        self.fails(edit('deployment_environment: preview', 'deployment_environment: ""'), text='literal deployment_environment')

    # (b) deploy job runs only from main
    def test_missing_if(self):
        self.fails(edit("    if: github.ref == 'refs/heads/main'\n", ''), text="github.ref == 'refs/heads/main'")

    def test_changed_if(self):
        self.fails(edit("if: github.ref == 'refs/heads/main'", "if: github.ref != 'refs/heads/dev'"), text="github.ref == 'refs/heads/main'")

    # (c) exactly one SWA deploy step
    def test_second_deploy_step(self):
        step = ('      - uses: Azure/static-web-apps-deploy@1a947af9992250f3bc2e68ad0754c0b0c11566c9 # v1\n'
                '        with:\n          azure_static_web_apps_api_token: x\n          action: upload\n          app_location: preview-dist\n')
        self.fails(edit('      - name: Smoke-check the preview', step + '      - name: Smoke-check the preview'), text='exactly one SWA deploy step')

    # (d) inputs only in the build job's source checkout with.ref
    def test_input_in_run_line(self):
        self.fails(edit('make live-check URLS="$URL"', 'echo ${{ inputs.source_ref }}; make live-check URLS="$URL"'), text='outside the source checkout ref')

    def test_event_inputs_in_env(self):
        self.fails(edit('          URL: ${{ steps.deploy.outputs.static_web_app_url }}\n        run: |\n          echo',
                        '          URL: ${{ steps.deploy.outputs.static_web_app_url }}\n          X: ${{ github.event.inputs.source_ref }}\n        run: |\n          echo'),
                   text='outside the source checkout ref')

    def test_tojson_inputs(self):
        self.fails(edit('          URL: ${{ steps.deploy.outputs.static_web_app_url }}\n        run: |\n          echo',
                        '          URL: ${{ steps.deploy.outputs.static_web_app_url }}\n          X: ${{ toJSON(inputs) }}\n        run: |\n          echo'),
                   text='outside the source checkout ref')

    def test_input_in_another_checkout(self):
        # the deploy job's checkout must never take the input
        self.fails(edit('      # main\'s own scripts and Makefile, never the previewed ref\n      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4\n        with:\n',
                        '      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4\n        with:\n          ref: ${{ inputs.source_ref }}\n'),
                   text='outside the source checkout ref')

    # (e) no job may use environment:
    def test_environment_key(self):
        self.fails(edit('  deploy:\n    needs: build\n', '  deploy:\n    environment: preview\n    needs: build\n'), text='uses environment:')

    # (f) a .yaml file is scanned too
    def test_yaml_extension_scanned(self):
        text = 'name: x\non: workflow_dispatch\npermissions:\n  contents: read\njobs:\n  j:\n    environment: x\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo hi\n'
        self.fails(extra={'other.yaml': text}, text='other.yaml')


if __name__ == '__main__':
    unittest.main(verbosity=2)
