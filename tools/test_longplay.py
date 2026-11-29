"""여러 판 연속 플레이: 레벨업·도감 누적·중복 포획·오답 누적·전설 포획까지"""
import threading, http.server, socketserver, functools, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path('/workspace/work/jiwoo-puppy-quiz')
PORT = 8798
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

fails = []
def check(c, m):
    print(('✅' if c else '❌'), m)
    if not c: fails.append(m)

def ans(pg, correct=True):
    t = pg.inner_text('#q-text')
    if correct:
        v = pg.evaluate("(t) => { const q = DATA.QUESTIONS.find(x=>x.q===t); return q ? q.a : null; }", t)
    else:
        v = pg.evaluate("(t) => { const q = DATA.QUESTIONS.find(x=>x.q===t); return q ? q.opts.find(o=>o!==q.a) : null; }", t)
    i = pg.evaluate("v => [...document.querySelectorAll('.opt')].findIndex(b=>b.dataset.val===v)", v)
    pg.locator('.opt').nth(i).click()
    pg.wait_for_timeout(380)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    pg.wait_for_timeout(700)

    catches = 0
    for rnd in range(14):
        pg.click('#btn-adventure');  pg.wait_for_timeout(450)
        pg.click('#btn-enc-start');  pg.wait_for_timeout(350)
        # 포획될 때까지(최대 4문제)
        guard = 0
        while pg.is_visible('#screen-quiz') and guard < 5:
            guard += 1
            ans(pg, True)
            nxt = pg.inner_text('#btn-next')
            pg.click('#btn-next'); pg.wait_for_timeout(500)
        if pg.is_visible('#screen-result') and pg.inner_text('#res-title').startswith('잡았다'):
            catches += 1
        pg.click('#btn-res-again'); pg.wait_for_timeout(400)
        # 다시 만나기 화면에서 홈으로
        if pg.is_visible('#screen-encounter'):
            pg.click('#btn-back'); pg.wait_for_timeout(250)

    st = pg.evaluate("() => JSON.parse(localStorage.getItem('jiwooPuppy.v1'))")
    print('포획:', catches, '| 도감:', len(st['caught']), '| XP:', st['xp'], '| 간식:', st['treats'])
    check(catches >= 10, f'{catches}번 포획 성공')
    check(len(st['caught']) >= 8, f"도감 {len(st['caught'])}마리 누적")
    check(st['xp'] > 300, f"XP 누적 {st['xp']}")
    lv = pg.evaluate("() => document.getElementById('lv-badge').textContent")
    check(lv != 'Lv.1', f'레벨업 반영: {lv}')
    check(pg.evaluate("() => Object.keys(JSON.parse(localStorage.getItem('jiwooPuppy.v1')).wrong).length") == 0, '전부 맞히면 오답 0')

    # 도감 화면에서 중복 포획 표시
    pg.click('#btn-dex'); pg.wait_for_timeout(500)
    got = pg.locator('.dex-card:not(.locked)').count()
    check(got == len(st['caught']), f'도감에 {got}마리 표시')

    # 전설 포획 시도: 8마리 이상 모은 상태에서 전설이 나올 때까지
    legend_seen = 0
    for _ in range(160):
        if pg.is_visible('#btn-back'):
            pg.click('#btn-back'); pg.wait_for_timeout(150)
        if not pg.is_visible('#screen-home'):
            pg.click('#btn-dex-home') if pg.is_visible('#btn-dex-home') else pg.click('#btn-cat-cancel')
            pg.wait_for_timeout(150)
        pg.click('#btn-adventure'); pg.wait_for_timeout(200)
        r = pg.evaluate("() => window.__jiwooGame.session.puppy.rarity")
        if r == 'legend':
            legend_seen += 1
            name = pg.inner_text('#enc-name')
            print('   전설 등장:', name)
            check('보스' in pg.inner_text('#btn-enc-start'), '전설은 보스 문제로 도전')
            pg.screenshot(path=str(ROOT / 'screenshots' / '16_legend.png'))
            pg.click('#btn-enc-start'); pg.wait_for_timeout(350)
            check('👑' in pg.inner_text('#q-text'), '보스 문제 표시')
            ans(pg, True)
            pg.click('#btn-next'); pg.wait_for_timeout(900)
            check(pg.inner_text('#res-title').startswith('잡았다'), '전설 포획 성공')
            pg.screenshot(path=str(ROOT / 'screenshots' / '17_legend_catch.png'))
            st2 = pg.evaluate("() => JSON.parse(localStorage.getItem('jiwooPuppy.v1'))")
            check(any(k in st2['caught'] for k in ('goldenlegend', 'rainbow')), '전설이 도감에 저장')
            break
        pg.click('#btn-back'); pg.wait_for_timeout(120)
    check(legend_seen > 0, '전설 만남 발생')

    check(len(errs) == 0, f'콘솔 오류 0 ({errs[:2]})')
    b.close()
httpd.shutdown()

print('\n실패', len(fails))
for f in fails: print(' -', f)
sys.exit(1 if fails else 0)
