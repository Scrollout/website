#!/usr/bin/env python3
"""Two checks on .github/workflows (DR-002).
1. Fail if a reusable workflow asks for more GITHUB_TOKEN permissions than the job that calls it grants.
GitHub rejects such a call when the workflow loads (the run never starts), so this catches it before a push.
2. Preview rules: no job uses `environment:`; preview.yml is workflow_dispatch only, never mentions the live
   environment, grants exactly contents:read (workflow and build job) and id-token:write + contents:read (deploy job),
   runs the deploy job only on main with the literal deployment_environment: preview, and references inputs only in the
   build job's source checkout `with.ref` (any other use, also via github.event.inputs or toJSON(inputs), fails).
Usage: check-workflow-perms.py [dir]   (default .github/workflows)"""
import sys, glob, os, re
import yaml

LEVEL = {None: 0, 'none': 0, 'read': 1, 'write': 2}
SCOPES = ['actions', 'attestations', 'checks', 'contents', 'deployments', 'id-token', 'issues', 'models',
          'discussions', 'packages', 'pages', 'pull-requests', 'repository-projects', 'security-events', 'statuses']


def expand(p):
    """-> {scope: level}; None (not set) means the repository default, which we treat as unknown."""
    if p is None:
        return None
    if p == 'read-all':
        return {s: 1 for s in SCOPES}
    if p == 'write-all':
        return {s: 2 for s in SCOPES}
    return {s: LEVEL[(p or {}).get(s)] for s in SCOPES}


def strings(node, path=()):
    """Yield (path, string) for every string value in a parsed YAML tree."""
    if isinstance(node, str):
        yield path, node
    elif isinstance(node, dict):
        for k, v in node.items():
            yield from strings(k, path + ('<key>',)) if isinstance(k, str) else ()
            yield from strings(v, path + (k,))
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from strings(v, path + (i,))


INPUT_REF = re.compile(r'\binputs\b|github\.event\.inputs|toJSON\(\s*inputs')


def preview_rules(d, wfs):
    bad = 0

    def fail(msg):
        nonlocal bad
        print(f'FAIL {msg}'); bad += 1

    for name, y in wfs.items():
        for jid, job in (y.get('jobs') or {}).items():
            if 'environment' in job:
                fail(f'{name} job {jid} uses environment: (no credential subject may be bound to an environment, DR-002)')
    path = os.path.join(d, 'preview.yml')
    if not os.path.exists(path):
        return bad
    text = open(path).read()
    y = yaml.safe_load(text)
    if 'production' in text.lower():
        fail('preview.yml mentions the live environment (the word must not appear)')
    triggers = y.get(True, y.get('on'))
    if set(triggers or {}) != {'workflow_dispatch'}:
        fail(f'preview.yml triggers must be workflow_dispatch only, got {sorted(triggers or {})}')
    if y.get('permissions') != {'contents': 'read'}:
        fail('preview.yml top-level permissions must be exactly contents: read')
    jobs = y.get('jobs') or {}
    if set(jobs) != {'build', 'deploy'}:
        fail(f'preview.yml jobs must be build and deploy, got {sorted(jobs)}')
    build, deploy = jobs.get('build') or {}, jobs.get('deploy') or {}
    if build.get('permissions') != {'contents': 'read'}:
        fail('preview.yml build job permissions must be exactly contents: read')
    if deploy.get('permissions') != {'id-token': 'write', 'contents': 'read'}:
        fail('preview.yml deploy job permissions must be exactly id-token: write, contents: read')
    if deploy.get('if') != "github.ref == 'refs/heads/main'":
        fail("preview.yml deploy job must have if: github.ref == 'refs/heads/main'")
    steps = [st for st in (deploy.get('steps') or []) if str(st.get('uses', '')).startswith('Azure/static-web-apps-deploy@')]
    if len(steps) != 1 or (steps[0].get('with') or {}).get('deployment_environment') != 'preview':
        fail('preview.yml must have exactly one SWA deploy step with the literal deployment_environment: preview')
    # the only place user input may appear: the source checkout in the build job, as with.ref
    ok_steps = [i for i, st in enumerate(build.get('steps') or [])
                if str(st.get('uses', '')).startswith('actions/checkout@') and (st.get('with') or {}).get('ref') == '${{ inputs.source_ref }}']
    if len(ok_steps) != 1:
        fail('preview.yml build job must have exactly one checkout with ref: ${{ inputs.source_ref }}')
    for p, v in strings({k: val for k, val in y.items() if k not in ('on', True)}):
        if INPUT_REF.search(v):
            allowed = len(ok_steps) == 1 and p == ('jobs', 'build', 'steps', ok_steps[0], 'with', 'ref') and v == '${{ inputs.source_ref }}'
            if not allowed:
                fail(f'preview.yml: input reference outside the source checkout ref at {"/".join(map(str, p))}: {v!r}')
    if bad == 0:
        print('ok   preview.yml rules')
    return bad


def main(d):
    wfs = {}
    for f in sorted(glob.glob(os.path.join(d, '*.yml')) + glob.glob(os.path.join(d, '*.yaml'))):
        with open(f) as fh:
            y = yaml.safe_load(fh)
        wfs['./.github/workflows/' + os.path.basename(f)] = y  # keyed as a caller writes `uses:`, whatever dir is scanned
    bad = 0
    for name, y in sorted(wfs.items()):
        top = y.get('permissions')
        for jid, job in (y.get('jobs') or {}).items():
            uses = job.get('uses', '')
            if not uses.startswith('./'):
                continue
            callee = wfs.get(uses)
            if callee is None:
                print(f'FAIL {name} job {jid}: {uses} not found'); bad += 1; continue
            granted = expand(job.get('permissions', top))
            ctop = callee.get('permissions')
            for cjid, cjob in (callee.get('jobs') or {}).items():
                asked = expand(cjob.get('permissions', ctop))
                if asked is None:
                    asked = {}
                if granted is None:
                    granted = {s: 2 for s in SCOPES}  # no explicit grant: repository default
                over = [f'{s}: {k} > {v}' for s, k in asked.items() for v in [granted[s]] if k > v]
                label = f'{name} {jid} -> {uses} {cjid}'
                if over:
                    print(f'FAIL {label}: asks {", ".join(over)}'); bad += 1
                else:
                    print(f'ok   {label}')
    bad += preview_rules(d, wfs)
    sys.exit(1 if bad else 0)


main(sys.argv[1] if len(sys.argv) > 1 else '.github/workflows')
