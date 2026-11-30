"""Load and save the last successfully deployed Cloudflare Pages site."""
import argparse
import base64
import os
from pathlib import Path
import shutil
import subprocess

BRANCH = 'published-site'


def git(directory, token, *args, check=True):
    auth = base64.b64encode(('x-access-token:' + token).encode()).decode()
    env = {**os.environ, 'GIT_CONFIG_COUNT': '1',
           'GIT_CONFIG_KEY_0': 'http.https://github.com/.extraheader',
           'GIT_CONFIG_VALUE_0': 'AUTHORIZATION: basic ' + auth}
    return subprocess.run(['git', '-C', str(directory), *args], env=env,
                          check=check, capture_output=True, text=True).stdout.strip()


def open_state(directory, token, repo):
    directory.mkdir(parents=True, exist_ok=False)
    git(directory, token, 'init', '-b', BRANCH)
    git(directory, token, 'remote', 'add', 'origin', 'https://github.com/' + repo + '.git')
    refs = git(directory, token, 'ls-remote', '--heads', 'origin', 'refs/heads/' + BRANCH)
    if refs:
        git(directory, token, 'fetch', '--depth=1', 'origin', 'refs/heads/' + BRANCH)
        git(directory, token, 'checkout', '-B', BRANCH, 'FETCH_HEAD')


def load(source, destination, fallback):
    existing = source / 'site'
    candidate = existing if (existing / 'index.html').is_file() else fallback
    if candidate is None or not (candidate / 'index.html').is_file():
        raise ValueError('No successfully deployed site snapshot is available yet')
    if destination.exists():
        shutil.rmtree(destination)
    shutil.copytree(candidate, destination)


def save(source, state, token, repo):
    if not (source / 'index.html').is_file():
        raise ValueError('Refusing to save an incomplete deployed site')
    open_state(state, token, repo)
    site = state / 'site'
    if site.exists():
        shutil.rmtree(site)
    shutil.copytree(source, site)
    git(state, token, 'add', '--', 'site')
    if git(state, token, 'diff', '--cached', '--name-only'):
        git(state, token, '-c', 'user.name=github-actions[bot]', '-c',
            'user.email=41898282+github-actions[bot]@users.noreply.github.com',
            'commit', '-m', 'Save successfully deployed site')
        git(state, token, 'push', 'origin', 'HEAD:refs/heads/' + BRANCH)


def main():
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest='command', required=True)
    load_parser = subparsers.add_parser('load')
    load_parser.add_argument('state', type=Path)
    load_parser.add_argument('destination', type=Path)
    load_parser.add_argument('--fallback', type=Path)
    save_parser = subparsers.add_parser('save')
    save_parser.add_argument('source', type=Path)
    save_parser.add_argument('state', type=Path)
    args = parser.parse_args()
    if args.command == 'load':
        token = os.environ.get('GH_TOKEN', '')
        repo = os.environ.get('GITHUB_REPOSITORY', '')
        if token and repo:
            open_state(args.state, token, repo)
            load(args.state, args.destination, args.fallback)
        elif args.fallback:
            load(args.state, args.destination, args.fallback)
        else:
            raise ValueError('GitHub token and repository are required to load publication state')
    else:
        token = os.environ.get('GH_TOKEN', '')
        repo = os.environ.get('GITHUB_REPOSITORY', '')
        if not token or not repo:
            raise ValueError('GitHub token and repository are required to save publication state')
        save(args.source, args.state, token, repo)


if __name__ == '__main__':
    main()
