"""하위 경로(GitHub Pages 저장소 루트)에서 열어도 상대경로·서비스워커가 맞는지 확인"""
import threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work'          # 부모 디렉터리를 서비스 → /jiwoo-puppy-quiz/ 하위 경로로 열림
PORT = 8797
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 844})
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    url = f"http://127.0.0.1:{PORT}/jiwoo-puppy-quiz/index.html"
    pg.goto(url, wait_until="networkidle")
    pg.wait_for_timeout(1200)
    print("home visible:", pg.is_visible('#screen-home'))
    print("css applied:", pg.evaluate("getComputedStyle(document.querySelector('.big-btn')).borderRadius"))
    print("manifest:", pg.evaluate("document.querySelector('link[rel=manifest]').href"))
    print("sw scope:", pg.evaluate("navigator.serviceWorker.getRegistration().then(r => r ? r.scope : null)"))
    pg.click('#btn-adventure'); pg.wait_for_timeout(600)
    print("encounter:", pg.is_visible('#screen-encounter'))
    print("errors:", errors)
    b.close()
httpd.shutdown()
