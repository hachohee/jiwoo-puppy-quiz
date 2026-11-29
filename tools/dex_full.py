import threading, http.server, socketserver, functools, pathlib, json
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/jiwoo-puppy-quiz'
PORT = 8794
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

out = pathlib.Path(ROOT) / 'screenshots' / 'dev'
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    ids = pg.evaluate("DATA.PUPPIES.map(p=>p.id)")
    caught = {pid: {"n": 1, "at": 1764300000000} for pid in ids}
    caught[ids[0]]["n"] = 3
    state = {"xp": 1520, "treats": 41, "caught": caught, "wrong": {}, "muted": True,
             "answered": 120, "correct": 108, "recent": [], "newIds": []}
    pg.evaluate("s => localStorage.setItem('jiwooPuppy.v1', JSON.stringify(s))", state)
    pg.reload(wait_until="networkidle")
    pg.wait_for_timeout(600)
    pg.click('#btn-dex')
    pg.wait_for_timeout(700)
    pg.screenshot(path=str(out / 'dex_full.png'), full_page=True)
    # 각 강아지 크게 보기
    pg.click('#btn-dex-home')
    pg.wait_for_timeout(200)
    b.close()
httpd.shutdown()
print('ok')
