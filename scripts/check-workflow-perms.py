#!/usr/bin/env python3
"""Fail if a reusable workflow asks for more GITHUB_TOKEN permissions than the job that calls it grants.
GitHub rejects such a call when the workflow loads (the run never starts), so this catches it before a push.
Usage: check-workflow-perms.py [dir]   (default .github/workflows)"""
import sys, glob, os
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


def main(d):
    wfs = {}
    for f in glob.glob(os.path.join(d, '*.yml')):
        y = yaml.safe_load(open(f))
        wfs['./' + f.replace(os.sep, '/')] = y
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
    sys.exit(1 if bad else 0)


main(sys.argv[1] if len(sys.argv) > 1 else '.github/workflows')
