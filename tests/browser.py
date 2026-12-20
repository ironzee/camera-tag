"""Camera smoke test. Requires Playwright, Pillow, ffmpeg and Node dependencies."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlsplit
import json
import os
import subprocess
import sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright, expect

root, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
out.mkdir(parents=True, exist_ok=True)
repo = Path(__file__).resolve().parents[1]

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

with TemporaryDirectory() as folder, ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root)) as server:
    d=Path(folder)
    # Use the same code generator and payload as the shipped SVG, then put that
    # printed card on a simulated flat tabletop. No tap or tracking state mocked.
    subprocess.run(['node','--input-type=module','-e',
        "import q from 'qrcode'; import {CARD} from './src/game.mjs'; await q.toFile(process.argv[1],CARD,{scale:8,margin:4,errorCorrectionLevel:'M'})",str(d/'mark.png')],cwd=repo,check=True)
    clear=Image.new('RGB',(480,640),'#524b43');dt=ImageDraw.Draw(clear);dt.rectangle((0,425,480,640),fill='#735e46');dt.line((0,426,480,426),fill='#ca9d68',width=2)
    station=clear.copy();img=Image.open(d/'mark.png').convert('RGB');station.paste(img,((480-img.width)//2,(640-img.height)//2))
    script=d/'camera.y4m';blank=d/'blank.png';card=d/'card.png';clear.save(blank);station.save(card)
    manifest=d/'sources.txt';manifest.write_text(f"file {card}\nduration 3.5\nfile {blank}\nduration 1.1\nfile {card}\nduration 3.5\nfile {blank}\nduration 1.1\nfile {blank}\n")
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',str(manifest),'-vf','fps=15','-pix_fmt','yuv420p',str(script)],check=True)
    Thread(target=server.serve_forever,daemon=True).start()
    url=os.environ.get('QA_PREVIEW_URL',f'http://127.0.0.1:{server.server_port}/')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox','--use-fake-device-for-media-stream',f'--use-file-for-fake-video-capture={script}','--use-fake-ui-for-media-stream'])
        c=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,permissions=['camera'])
        p=c.new_page();errors=[];requests=[]
        p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:requests.append(r.url));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        p.add_init_script('''window.cameraRequests=[];const orig=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async constraints=>{window.cameraRequests.push(constraints);const stream=await orig(constraints);window.testStream=stream;return stream;};''')
        p.goto(url);expect(p.get_by_text('b0.1 · Solo')).to_be_visible();assert p.evaluate('cameraRequests.length')==0
        p.screenshot(path=str(out/'camera-tag-b0.1-title.png'))
        p.get_by_role('button',name='Start camera').tap();expect(p.locator('#overlay')).to_be_visible(timeout=10000)
        assert p.evaluate('cameraRequests[0].audio') is False and p.evaluate('cameraRequests[0].video.facingMode.ideal')=='environment'
        box=p.locator('#stage').bounding_box();mid=(box['x']+box['width']/2,box['y']+box['height']/2)
        p.touchscreen.tap(box['x']+8,box['y']+8);expect(p.locator('#score')).to_have_text('0')
        p.touchscreen.tap(*mid);expect(p.locator('#score')).to_have_text('1');expect(p.locator('#feedback')).to_have_text('+1 · Station 01 tagged')
        p.screenshot(path=str(out/'camera-tag-b0.1-point.png'))
        p.touchscreen.tap(*mid);expect(p.locator('#score')).to_have_text('1');expect(p.locator('#feedback')).to_contain_text('Already tagged')
        expect(p.locator('#overlay')).to_be_hidden(timeout=6500)
        expect(p.locator('#overlay[data-scored="false"]')).to_be_visible(timeout=5000)
        p.touchscreen.tap(*mid);expect(p.locator('#score')).to_have_text('2')
        p.get_by_role('button',name='Reset score').tap();expect(p.locator('#score')).to_have_text('0')
        p.get_by_role('button',name='Stop camera').tap();expect(p.get_by_role('button',name='Start camera')).to_be_visible()
        assert p.evaluate('testStream.getTracks().every(track=>track.readyState==="ended")') and p.evaluate('document.querySelector("video").srcObject') is None
        with p.expect_popup() as card_event:p.get_by_role('link',name='Print station card').tap()
        cardpage=card_event.value;expect(cardpage.get_by_role('heading',name='Station 01')).to_be_visible();assert cardpage.locator('img').evaluate('img=>img.complete&&img.naturalWidth>0')
        cardpage.screenshot(path=str(out/'camera-tag-b0.1-print.png'))
        assert not [r for r in requests if urlsplit(r).scheme in ('http','https') and urlsplit(r).netloc!=urlsplit(url).netloc],requests
        assert not errors,errors
        deny=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True).new_page()
        deny.add_init_script("navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Test denial','NotAllowedError')}")
        deny.goto(url);deny.get_by_role('button',name='Start camera').tap();expect(deny.get_by_role('alert')).to_contain_text('Camera access was not granted')
        print('Native Chromium fake camera: no early request or audio; exact card -> 0/1/1/2; reset, stopped tracks, denial recovery, and no remote requests.')
        browser.close()
