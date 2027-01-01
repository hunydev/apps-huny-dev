import hashlib
import json
import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch

from PIL import Image, ImageDraw
import discover
import refresh


class TestCatalog(unittest.TestCase):
    def setUp(self):
        self.host, self.app, self.path = next(refresh.projects())
        with Image.open(self.path) as original:
            self.old = original.convert("RGB")
        self.new = Image.new("RGB", self.old.size, "#282324")
        ImageDraw.Draw(self.new).rectangle((0,0,600,900),fill="#fff5de")
        self.info = {"title":self.app["title"], "text":"A public project with a real interface and navigation."}

    def test_week(self):
        entries = list(refresh.projects())
        batches = [[h for h,_,_ in entries if refresh.weekday(h)==day] for day in range(7)]
        self.assertEqual(sorted(sum(batches,[])), sorted(set(h for h,_,_ in entries)))
        self.assertTrue(all(batches))

    def test_clock(self):
        app = {"url":"https://clock.huny.dev/", "title":"골드버그 시계", "en":{"title":"Rube Goldberg Clock"}}
        time = {"title":"09:49 골드버그 시계", "text":"현재 시각 9시 49분"}
        self.assertTrue(refresh.usable(app,time,self.new))
        self.assertFalse(refresh.usable(app,{**time,"text":"현재 시각 25시 70분"},self.new))
        self.assertFalse(refresh.usable(app,time,Image.new("RGB",self.new.size)))
        self.assertFalse(refresh.usable(self.app,time,self.new))

    def test_capture(self):
        minor = self.old.copy()
        ImageDraw.Draw(minor).rectangle((8,8,160,60),fill="red")
        normal = (self.info,self.new)
        for samples,expected in [
            ([None],"unavailable or unverified"),
            ([({**self.info,"title":"Just a moment..."},self.new)],"unavailable or unverified"),
            ([(self.info, Image.new("RGB",self.new.size))],"unavailable or unverified"),
            ([(self.info,minor)],"unchanged"),
            ([normal,None],"unavailable or unverified"),
            ([normal,(self.info,self.new.transpose(Image.Transpose.FLIP_LEFT_RIGHT))],"unstable"),
            ([normal,normal],"changed"),
        ]:
            capture = Mock(side_effect=samples)
            reason, shot = refresh.inspect(None,self.app,self.old,capture)
            self.assertEqual(reason,expected)
            self.assertEqual(shot is not None,expected=="changed")
            capture.assert_called_with(None,self.host,listed_url=self.app["url"])

    def test_apply_and_stale_result(self):
        with TemporaryDirectory() as tmp, patch.dict(os.environ,RUNNER_TEMP=tmp):
            inbox = Path(tmp)/"catalog-refresh"
            inbox.mkdir()
            dest = Path(tmp)/"original.webp"
            dest.write_bytes(self.path.read_bytes())
            before = hashlib.sha256(dest.read_bytes()).hexdigest()
            self.new.save(inbox/(self.host+".webp"))
            manifest = inbox/"manifest.json"
            manifest.write_text(json.dumps({self.host:dict(url=self.app["url"],before=before)}))
            with patch.object(refresh,"projects",return_value=[(self.host,self.app,dest)]), patch("builtins.print"):
                refresh.apply()
                self.assertEqual(dest.read_bytes(),(inbox/(self.host+".webp")).read_bytes())
                dest.write_bytes(b"manual update")
                refresh.apply()
                self.assertEqual(dest.read_bytes(),b"manual update")
                manifest.write_text('{"../../other": {}}')
                with self.assertRaises(ValueError):
                    refresh.apply()

    def test_dns_failure(self):
        with patch.dict(os.environ,CF_DNS_READ_TOKEN="",GITHUB_STEP_SUMMARY=""), \
                patch.object(discover,"directory_hosts",side_effect=OSError("403")), \
                patch.object(discover,"gallery_hosts",return_value={"design.huny.dev","other.com"}), \
                patch.object(discover,"repo_hosts",return_value={"tips.huny.dev"}), patch("builtins.print"):
            self.assertEqual(discover.inventory(),({"design.huny.dev","tips.huny.dev"},"fallback"))


if __name__=="__main__":
    unittest.main()
