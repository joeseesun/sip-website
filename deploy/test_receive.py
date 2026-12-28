"""[INPUT]: 真实 dist/ 与临时站点根目录。
[OUTPUT]: 检查发布、坏包、过期回退及目录边界。
[POS]: 仅在本地和 CI 验证 receive.py，不连接服务器。
[PROTOCOL]: Update this header on change, then check AGENTS.md
"""
from io import BytesIO
from pathlib import Path
import tarfile
import tempfile
import unittest
from receive import receive


class Deployment(unittest.TestCase):
    def test_publish(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            old = root / 'releases' / 'initial'
            old.mkdir(parents=True)
            current = root / 'current'
            current.symlink_to('releases/initial')
            version = 'a' * 40 + '-123-1'
            package = BytesIO()
            with tarfile.open(fileobj=package, mode='w:gz') as archive:
                archive.add('dist', arcname='.')
            receive(root, 'publish ' + version, BytesIO(package.getvalue()))
            self.assertEqual((current / 'index.html').read_bytes(), Path('dist/index.html').read_bytes())
            with self.assertRaises(ValueError):
                receive(root, 'rollback ' + version + '0', None)
            for name, kind in (('../escape', tarfile.REGTYPE), ('link', tarfile.SYMTYPE),
                               ('incomplete', tarfile.REGTYPE)):
                bad = BytesIO()
                with tarfile.open(fileobj=bad, mode='w:gz') as archive:
                    item = tarfile.TarInfo(name)
                    item.type = kind
                    archive.addfile(item)
                with self.assertRaises(ValueError):
                    receive(root, 'publish ' + version + '2', BytesIO(bad.getvalue()))
                self.assertEqual(current.resolve().name, version)
            receive(root, 'rollback ' + version, None)
            self.assertEqual(current.resolve(), old)


if __name__ == '__main__':
    unittest.main()
