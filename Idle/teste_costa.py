"""Confere os atlas sob demanda no HTML da web, com perfil local descartável."""
import base64
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

with TemporaryDirectory() as tmp:
    subprocess.run([sys.executable, 'build_liga.py', tmp], check=True)
    worker = (Path(tmp) / 'dist/server/index.js').read_text()
    assets, rest = worker.removeprefix('const MEDIA=').split(';const GAME=', 1)
    media = json.loads(assets)
    html, _ = json.JSONDecoder().raw_decode(rest)

origin = 'http://127.0.0.1:8081'
downloaded = set()

def local(route):
    path = route.request.url.removeprefix(origin)
    if path == '/':
        return route.fulfill(content_type='text/html; charset=utf-8', body=html)
    if path in media:
        mime, data = media[path]
        downloaded.add(path)
        return route.fulfill(content_type=mime, body=base64.b64decode(data))
    route.fulfill(status=404)

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)[:180]))
    page.route('**/*', local)
    page.goto(origin)
    page.click('#enter')
    page.fill('#avatarName', 'Nacar')
    page.click('#createAvatar')
    page.wait_for_selector('#huntOpen')
    page.wait_for_function('landscapes[0].naturalWidth && models.every(i=>i.naturalWidth)')
    maps = page.evaluate('landArt')
    assert downloaded.intersection(maps) == {maps[0]}
    assert page.evaluate("document.querySelector('#victim span').getClientRects().length===1")
    page.evaluate('scenes.forEach((_, i)=>terrain(i))')
    page.wait_for_function('landscapes.every(i=>i.naturalWidth)')
    assert set(maps).issubset(downloaded)
    assert not errors, errors
    print('OK • Costa na entrada, PV junto ao valor e sete atlas acessíveis')
    browser.close()
