#!/usr/bin/env python3
"""[INPUT]: SSH 强制命令只接受 publish 或 rollback 与本次发布编号。
[OUTPUT]: 校验普通文件后原子更新 current。回退只作用于当前发布。
[POS]: 由无 sudo 权限的站点账号运行。程序与 SSH 授权由管理员维护。
[PROTOCOL]: Update this header on change, then check AGENTS.md
"""
import fcntl
import os
from pathlib import Path
import re
import shutil
import sys
import tarfile
import tempfile

ROOT = Path('/var/www/qm-sites/sip')
ID = r'[0-9a-f]{40}-[0-9]+-[0-9]+'
REQUIRED = ('index.html', 'en/index.html', 'release.json', 'sw.js', 'styles.css',
            'site.js', '.well-known/api-catalog', 'img/hero-workspace-800.webp')


def unpack(stream, folder):
    remaining = 64 * 1024 * 1024
    with tarfile.open(fileobj=stream, mode='r|gz') as archive:
        for count, item in enumerate(archive):
            path = Path(item.name)
            if count >= 2048 or path.is_absolute() or '..' in path.parts:
                raise ValueError('非法路径或文件数量超限')
            if item.isdir():
                continue
            remaining -= item.size
            if not item.isfile() or item.size < 0 or remaining < 0:
                raise ValueError('仅接受限额内的普通文件')
            dest = folder / path
            dest.parent.mkdir(parents=True, exist_ok=True)
            with archive.extractfile(item) as src, dest.open('xb') as out:
                shutil.copyfileobj(src, out)
    if not all((folder / name).is_file() and (folder / name).stat().st_size for name in REQUIRED):
        raise ValueError('官网文件不完整')


def switch(link, target):
    temp = link.with_suffix('.next')
    temp.unlink(missing_ok=True)
    temp.symlink_to(Path('releases') / target.name)
    temp.replace(link)


def receive(root, command, stream):
    match = re.fullmatch(r'(publish|rollback) (' + ID + ')', command)
    if not match:
        raise ValueError('未知发布命令')
    action, version = match.groups()
    releases = root / 'releases'
    current, previous = root / 'current', root / 'previous'
    dest = releases / version
    with (root / '.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        active = current.resolve(strict=True)
        if active.parent != releases:
            raise ValueError('当前版本目录异常')
        if action == 'rollback':
            backup = previous.resolve(strict=True)
            if active != dest or backup.parent != releases or backup == active:
                raise ValueError('已切换版本，拒绝过期回退')
            switch(current, backup)
            return
        with tempfile.TemporaryDirectory(dir=releases) as stage:
            folder = Path(stage) / 'dist'
            folder.mkdir()
            unpack(stream, folder)
            folder.rename(dest)
        # 仅轮换本脚本创建的旧版。保留当前版与五份历史版本。
        history = sorted((p for p in releases.iterdir() if re.fullmatch(ID, p.name)
                          and p not in (active, dest)), key=lambda p: p.stat().st_mtime, reverse=True)
        for old in history[4:]:
            shutil.rmtree(old)
        switch(previous, active)
        switch(current, dest)


if __name__ == '__main__':
    os.umask(0o022)
    receive(ROOT, os.environ.get('SSH_ORIGINAL_COMMAND', ''), sys.stdin.buffer)
