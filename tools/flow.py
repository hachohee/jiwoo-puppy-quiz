import threading, http.server, socketserver, functools, pathlib
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/jiwoo-puppy-quiz'
PORT = 8793
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

out = pathlib.Path(ROOT) / 'screenshots' / 'dev'
out.mkdir(exist_ok=True)
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    pg.wait_for_timeout(500)
    pg.click('#btn-category'); pg.wait_for_timeout(300)
    pg.click('.cat-card[data-cat="math"]'); pg.wait_for_timeout(700)
    pg.screenshot(path=str(out / 'encounter.png'))
    pg.click('#btn-enc-start'); pg.wait_for_timeout(500)
    pg.screenshot(path=str(out / 'quiz.png'))
    # 정답 고르기
    ans = pg.evaluate("() => window.__jiwooGame.session.current.a")
    print("answer:", ans)
    pg.click(f'.opt[data-val="{ans}"]')
    pg.wait_for_timeout(700)
    pg.screenshot(path=str(out / 'quiz_feedback.png'))
    pg.click('#btn-next'); pg.wait_for_timeout(500)
    ans = pg.evaluate("() => window.__jiwooGame.session.current.a")
    pg.click(f'.opt[data-val="{ans}"]')
    pg.wait_for_timeout(400)
    pg.click('#btn-next'); pg.wait_for_timeout(1200)
    pg.screenshot(path=str(out / 'result.png'))
    print("session mode:", pg.evaluate("() => window.__jiwooGame.session.mode"), "correct:", pg.evaluate("() => window.__jiwooGame.session.correct"))
    print("ERRORS:", errors)
    b.close()
httpd.shutdown()
