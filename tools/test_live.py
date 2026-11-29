"""배포된 라이브 사이트 검증: https://hachohee.github.io/jiwoo-puppy-quiz/"""
import sys, pathlib
from playwright.sync_api import sync_playwright

URL = 'https://hachohee.github.io/jiwoo-puppy-quiz/'
ROOT = pathlib.Path('/workspace/work/jiwoo-puppy-quiz')
errors, fails = [], []


def check(c, m):
    print(('✅' if c else '❌'), m)
    if not c:
        fails.append(m)


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    resp = pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(1500)

    check(resp.status == 200, f'HTTP {resp.status}')
    check(pg.title() == '🐶 지우의 강아지 잡기', f'제목: {pg.title()}')
    check(pg.is_visible('#screen-home'), '홈 화면 표시')
    check(pg.evaluate("() => typeof DATA !== 'undefined' && DATA.QUESTIONS.length") == 88, '퀴즈 88문제 로드')
    check(pg.evaluate("() => typeof PupArt !== 'undefined'"), '그림 모듈 로드')
    pg.screenshot(path=str(ROOT / 'screenshots' / 'live_01_home.png'))

    # 퀴즈 → 포획
    pg.click('#btn-adventure'); pg.wait_for_timeout(600)
    pg.click('#btn-enc-start'); pg.wait_for_timeout(400)
    ans = pg.evaluate("() => window.__jiwooGame.session.current.a")
    i = pg.evaluate("v => [...document.querySelectorAll('.opt')].findIndex(b=>b.dataset.value===v || b.dataset.val===v)", ans)
    pg.locator('.opt').nth(i).click(); pg.wait_for_timeout(500)
    check(pg.is_visible('#feedback'), '정답 해설 표시')
    pg.screenshot(path=str(ROOT / 'screenshots' / 'live_02_quiz.png'))
    pg.click('#btn-next'); pg.wait_for_timeout(400)
    ans = pg.evaluate("() => window.__jiwooGame.session.current.a")
    i = pg.evaluate("v => [...document.querySelectorAll('.opt')].findIndex(b=>b.dataset.val===v)", ans)
    pg.locator('.opt').nth(i).click(); pg.wait_for_timeout(400)
    pg.click('#btn-next'); pg.wait_for_timeout(1400)
    check(pg.is_visible('#screen-result'), '포획 결과 화면')
    pg.screenshot(path=str(ROOT / 'screenshots' / 'live_03_catch.png'))
    pg.click('#btn-res-dex'); pg.wait_for_timeout(800)
    check(pg.locator('.dex-card').count() == 24, '도감 24칸')
    pg.screenshot(path=str(ROOT / 'screenshots' / 'live_04_dex.png'), full_page=True)

    # PWA
    sw = pg.evaluate("() => navigator.serviceWorker.getRegistration().then(r => r ? r.scope : null)")
    check(bool(sw), f'서비스 워커: {sw}')
    man = pg.evaluate("() => fetch('manifest.webmanifest').then(r => r.ok && r.json()).then(j => j.name).catch(() => null)")
    check(man == '지우의 강아지 잡기', f'매니페스트: {man}')
    icon = pg.evaluate("() => fetch('icons/icon-512.png').then(r => r.status)")
    check(icon == 200, f'512 아이콘 HTTP {icon}')

    check(len(errors) == 0, f'콘솔 오류 0 {errors[:3]}')
    b.close()

print('\n실패', len(fails))
for f in fails:
    print(' -', f)
sys.exit(1 if fails else 0)
