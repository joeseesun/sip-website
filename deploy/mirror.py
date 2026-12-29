#!/usr/bin/env python3
"""[INPUT]: 官网 release.json 中的安装包文件名与 SHA-256。
[OUTPUT]: 并行校验并原子写入各平台的公开安装包。每种格式保留两版。
[POS]: 两站定时读取官网清单。仅访问固定仓库。
[PROTOCOL]: Update this header on change, then check AGENTS.md
"""
from concurrent.futures import ThreadPoolExecutor
import fcntl
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time

PLATFORMS = {
    'macosArm64': 'macos-arm64.dmg', 'macosIntel': 'macos-x86_64.dmg',
    'windowsX64': 'windows-x86_64.zip', 'linuxX64': 'linux-x86_64.tar.gz',
    'linuxAppImageX64': 'linux-x86_64.AppImage', 'android': 'android-arm64.apk',
}
MANIFEST = 'https://sip.qiaomu.ai/release.json'
CURL = ['/usr/bin/curl', '-q', '-fsSL', '--proto', '=https', '--connect-timeout', '10',
        '--max-time', '300', '--retry', '2', '--retry-max-time', '140']


def packages(data):
    for key, suffix in PLATFORMS.items():
        mobile = key == 'android'
        item = data['android'] if mobile else data['downloads'].get(key)
        if key in ('linuxX64', 'linuxAppImageX64', 'windowsX64') and (
                item is None or not item.get('sha256')):
            continue
        version = (item if mobile else data)['version']
        name = f'Sip-{version}-{suffix}'
        repo = 'sip-android-releases' if mobile else 'sip'
        url = f'https://github.com/joeseesun/{repo}/releases/download/v{version}/{name}'
        if (not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version) or item['filename'] != name
                or item['url'] != url or not re.fullmatch('[a-f0-9]{64}', item['sha256'])):
            raise ValueError(f'安装包清单异常 {key}')
        yield name, url, item['sha256'], suffix


def digest(path):
    sha = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            sha.update(block)
    return sha.hexdigest()


def fetch(url, path):
    subprocess.run([*CURL, '--max-filesize', str(256 * 1024**2), '-o', str(path), url],
                   check=True, timeout=320)


def sync(root, data, download=fetch):
    items = list(packages(data))
    root.mkdir(parents=True, exist_ok=True)
    with (root / '.lock').open('a') as lock, tempfile.TemporaryDirectory(dir=root) as temp:
        fcntl.flock(lock, fcntl.LOCK_EX)

        # 分钟级同步只检查文件状态。文件变动或跨日时重算摘要。
        marker = root / '.verified'

        def fingerprint():
            files = []
            for name, _, sha, _ in items:
                path = root / name
                if not path.is_file():
                    return None
                stat = path.stat()
                files.append([name, sha, stat.st_size, stat.st_ctime_ns])
            return json.dumps([int(time.time() // 86400), files])

        if marker.is_file() and marker.read_text() == fingerprint():
            return

        def prepare(item):
            name, url, sha, _ = item
            target = root / name
            if target.is_file() and digest(target) == sha:
                return
            if shutil.disk_usage(root).free < 2 * 1024**3:
                raise OSError('镜像磁盘剩余空间低于 2 GiB')
            path = Path(temp) / name
            download(url, path)
            if digest(path) != sha:
                raise ValueError(f'SHA-256 不匹配 {name}')
            path.chmod(0o644)

        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(prepare, items))
        for name, _, _, suffix in items:
            staged = Path(temp) / name
            if staged.exists():
                staged.replace(root / name)
            old = [p for p in root.iterdir() if p.name != name and
                   re.fullmatch(r'Sip-[0-9]+\.[0-9]+\.[0-9]+-' + re.escape(suffix), p.name)]
            for path in sorted(old, key=lambda p: p.stat().st_mtime, reverse=True)[1:]:
                path.unlink()
        marker.write_text(fingerprint())


if __name__ == '__main__':
    raw = Path(sys.argv[2]).read_bytes() if len(sys.argv) == 3 else subprocess.check_output(
        [*CURL, '--max-filesize', '65536', MANIFEST + '?mirror=1'], timeout=60)
    sync(Path(sys.argv[1]), json.loads(raw))
