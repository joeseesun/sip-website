"""[INPUT]: 真实官网安装清单与临时目录中的替代文件。
[OUTPUT]: 验证清单边界、版本更新、摘要失败、缓存和补传。
[POS]: 运行时不联网。与 test_receive.py 共同保护部署。
[PROTOCOL]: Update this header on change, then check AGENTS.md
"""
from hashlib import sha256
import json
from pathlib import Path
import tempfile
import unittest

from mirror import packages, sync


class Mirror(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(Path('dist/release.json').read_text())
        for item in [*self.data['downloads'].values(), self.data['android']]:
            if item.get('sha256') and 'filename' in item:
                item['sha256'] = sha256(item['url'].encode()).hexdigest()

    @staticmethod
    def download(url, file):
        file.write_bytes(url.encode())

    def test_rejects_untrusted_inputs(self):
        item = self.data['downloads']['macosArm64']
        for field, bad in [('filename', '../test'), ('url', 'https://example.org/a.dmg'), ('sha256', 'bad')]:
            original = item[field]
            item[field] = bad
            with self.assertRaises(ValueError):
                list(packages(self.data))
            item[field] = original

    def test_atomic(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            arm = root / self.data['downloads']['macosArm64']['filename']
            arm.write_bytes(b'old')
            def partial(url, file):
                self.download(url, file)
                if url.endswith('.apk'):
                    file.write_bytes(b'bad')
            with self.assertRaises(ValueError):
                sync(root, self.data, partial)
            self.assertEqual(arm.read_bytes(), b'old')
            self.assertEqual(list(root.glob('Sip-*')), [arm])
            sync(root, self.data, self.download)
            sync(root, self.data, lambda *_: self.fail('重复下载'))
            arm.write_bytes(b'broken')
            sync(root, self.data, self.download)
            for name, url, _, _ in packages(self.data):
                self.assertEqual((root / name).read_text(), url)

    def test_ota_uses_installer_version(self):
        expected = list(packages(self.data))
        self.data['tag'] += '-ota.123'
        self.assertEqual(expected, list(packages(self.data)))


if __name__ == '__main__':
    unittest.main()
