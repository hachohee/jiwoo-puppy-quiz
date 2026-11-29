"""빠른 확인: 홈 + 도감 화면 스크린샷 (모바일/데스크톱)"""
import threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
import pathlib

ROOT = '/workspace/work/jiwoo-puppy-quiz'
PORT = 8791
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    pg.wait_for_timeout(1200)
    print("TITLE:", pg.title())
    print("puppies:", pg.evaluate("DATA.PUPPIES.length"), "questions:", pg.evaluate("DATA.QUESTIONS.length"))
    out = pathlib.Path(ROOT) / 'screenshots' / 'dev'
    out.mkdir(exist_ok=True)
    pg.screenshot(path=str(out / 'home.png'))
    pg.click('#btn-dex')
    pg.wait_for_timeout(600)
    pg.screenshot(path=str(out / 'dex.png'), full_page=True)
    pg.click('#btn-dex-home')
    pg.click('#btn-category'); pg.wait_for_timeout(400)
    pg.screenshot(path=str(out / 'category.png'))
    print("ERRORS:", errors)
    b.close()
httpd.shutdown()
