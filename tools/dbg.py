import threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/jiwoo-puppy-quiz'
PORT = 8792
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 844})
    pg.on("console", lambda m: print("CONSOLE", m.type, m.text))
    pg.on("pageerror", lambda e: print("PAGEERROR", e))
    pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    pg.wait_for_timeout(800)
    print("has DATA:", pg.evaluate("typeof window.DATA"))
    print("has PupArt:", pg.evaluate("typeof window.PupArt"))
    print("home active:", pg.evaluate("document.getElementById('screen-home').className"))
    b.close()
httpd.shutdown()
