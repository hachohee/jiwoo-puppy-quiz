"""전체 동작 테스트: 퀴즈 흐름 · 포획 · 도감 · 오답 복습 · 저장 · 오프라인 · 반응형"""
import threading, http.server, socketserver, functools, pathlib, json, time, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path('/workspace/work/jiwoo-puppy-quiz')
PORT = 8796
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

SHOT = ROOT / 'screenshots'
SHOT.mkdir(exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/index.html"
fails, logs = [], []


def check(cond, msg):
    print(('✅' if cond else '❌'), msg)
    if not cond:
        fails.append(msg)


def make_page(b, w, h, mobile=True):
    ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2,
                        is_mobile=mobile, has_touch=mobile)
    pg = ctx.new_page()
    pg.on("console", lambda m: (logs.append((m.type, m.text)), fails.append('console: ' + m.text)) if m.type == "error" else None)
    pg.on("pageerror", lambda e: fails.append('pageerror: ' + str(e)))
    return ctx, pg


def current_answer(pg):
    """화면에 보이는 문제를 DATA에서 찾아 정답을 얻는다 (앱 로직을 믿지 않고 데이터로 확인)"""
    text = pg.inner_text('#q-text')
    return pg.evaluate("t => { const q = DATA.QUESTIONS.find(x => x.q === t); return q ? q.a : null; }", text)


def wrong_answer(pg):
    text = pg.inner_text('#q-text')
    return pg.evaluate("t => { const q = DATA.QUESTIONS.find(x => x.q === t); if (!q) return null; return q.opts.find(o => o !== q.a); }", text)


def answer_click(pg, correct=True):
    text = pg.inner_text('#q-text')
    target = (current_answer(pg) if correct else wrong_answer(pg))
    assert target, '문제를 찾지 못함'
    idx = pg.evaluate("t => [...document.querySelectorAll('.opt')].findIndex(b => b.dataset.val === t)", target)
    assert idx >= 0, f'보기를 찾지 못함: {target}'
    pg.locator('.opt').nth(idx).click()
    pg.wait_for_timeout(450)
    return target


with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------------------------------------------------------------- 모바일 흐름
    ctx, pg = make_page(b, 390, 844)
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(900)

    check(pg.title() == '🐶 지우의 강아지 잡기', '페이지 제목')
    check(pg.is_visible('#screen-home'), '홈 화면 표시')
    check('0/34' in pg.inner_text('#dex-pill'), '처음 도감 0/34')
    check(pg.locator('.dex-card').count() == 0, '도감 화면은 열기 전에는 비어 있음')
    pg.screenshot(path=str(SHOT / '01_home.png'))

    # 홈 구성
    check(pg.inner_text('#lv-badge') == 'Lv.1', '레벨 표시')
    check(pg.locator('#hero-art svg').count() == 1, '홈 마스코트 SVG')

    # 과목 화면
    pg.click('#btn-category'); pg.wait_for_timeout(400)
    check(pg.locator('.cat-card').count() == 4, '과목 카드 4개')
    check('24' in pg.inner_text('.cat-card[data-cat="math"]'), '수학 문제 수 표시')
    pg.screenshot(path=str(SHOT / '02_category.png'))

    # 수학 모험 시작
    pg.click('.cat-card[data-cat="math"]'); pg.wait_for_timeout(700)
    check(pg.is_visible('#screen-encounter'), '강아지 등장 화면')
    check(pg.locator('#enc-art svg').count() == 1, '강아지 그림 표시')
    pup_id = pg.evaluate("() => window.__jiwooGame.session.puppy.id")
    pup_name = pg.inner_text('#enc-name')
    check(bool(pup_name and pup_name != '???'), f'강아지 이름 표시: {pup_name}')
    pg.screenshot(path=str(SHOT / '03_encounter.png'))

    # 퀴즈 정답 2개 → 포획
    pg.click('#btn-enc-start'); pg.wait_for_timeout(500)
    check(pg.is_visible('#screen-quiz'), '퀴즈 화면 진입')
    q1 = pg.inner_text('#q-text')
    check(pg.locator('.opt').count() == 4, '보기 4개')
    check(pg.evaluate("t => DATA.QUESTIONS.find(x=>x.q===t).cat === 'math'", q1), '고른 과목(수학) 문제가 나옴')
    pg.screenshot(path=str(SHOT / '04_quiz.png'))

    answer_click(pg, True)
    check(pg.is_visible('#feedback'), '정답 뒤 해설 표시')
    check('정답' in pg.inner_text('#fb-title'), '정답 피드백 문구')
    check(pg.locator('#quiz-meter .seg.full').count() == 1, '친구 게이지 1칸 참')
    pg.screenshot(path=str(SHOT / '05_quiz_correct.png'))

    pg.click('#btn-next'); pg.wait_for_timeout(500)
    answer_click(pg, True)
    pg.click('#btn-next'); pg.wait_for_timeout(1400)
    check(pg.is_visible('#screen-result'), '포획 결과 화면')
    check(pg.inner_text('#res-title').startswith('잡았다'), '잡았다 문구')
    caught = pg.evaluate("() => JSON.parse(localStorage.getItem('jiwooPuppy.v1'))")
    check(pup_id in caught['caught'], f'도감 저장됨: {pup_id}')
    check(caught['xp'] >= 46, f"XP 적립: {caught['xp']}")
    check(caught['treats'] >= 4, f"간식 적립: {caught['treats']}")
    pg.screenshot(path=str(SHOT / '06_catch.png'))

    # 도감
    pg.click('#btn-res-dex'); pg.wait_for_timeout(600)
    check(pg.is_visible('#screen-dex'), '도감 화면')
    check(pg.locator('.dex-card').count() == 24, '도감 24칸')
    check(pg.locator('.dex-card.locked').count() == 23, '못 만난 강아지 23마리')
    check('1 / 24' in pg.inner_text('#dex-progress'), '도감 진행 1/24')
    pg.screenshot(path=str(SHOT / '07_dex.png'), full_page=True)

    # 상세 시트
    pg.click('.dex-card:not(.locked)'); pg.wait_for_timeout(500)
    check(not pg.get_attribute('#sheet', 'hidden') is not None, '상세 시트 열림')
    check(pup_name in pg.inner_text('#sheet-body'), '시트에 강아지 이름')
    pg.screenshot(path=str(SHOT / '08_dex_sheet.png'))
    pg.click('#sheet-close'); pg.wait_for_timeout(300)
    pg.click('#btn-dex-home'); pg.wait_for_timeout(300)

    # ---------------- 오답 흐름
    pg.click('#btn-adventure'); pg.wait_for_timeout(600)
    pg.click('#btn-enc-start'); pg.wait_for_timeout(400)
    answer_click(pg, False)
    check(pg.is_visible('#feedback'), '오답 해설 표시')
    txt = pg.inner_text('#fb-title')
    check('정답은' in txt, '오답이면 정답을 알려 줌')
    check(pg.locator('.opt.good').count() == 1, '정답 보기가 초록색으로 표시')
    st = pg.evaluate("() => JSON.parse(localStorage.getItem('jiwooPuppy.v1'))")
    check(len(st['wrong']) == 1, '오답 1개 저장')
    pg.screenshot(path=str(SHOT / '09_wrong.png'))

    # 계속 틀려서 부끄러움(실패) 화면까지
    for _ in range(4):
        if pg.is_visible('#screen-result'):
            break
        if pg.is_visible('#feedback'):
            pg.click('#btn-next')
        else:
            answer_click(pg, False)
    if pg.is_visible('#feedback'):
        pg.click('#btn-next')
    pg.wait_for_timeout(700)
    check(pg.is_visible('#screen-result'), '실패해도 결과 화면이 나옴(아이 성장)')
    check('도전' in pg.inner_text('#btn-res-again'), '재도전 버튼 제공')
    pg.screenshot(path=str(SHOT / '10_shy.png'))
    pg.click('#btn-res-again'); pg.wait_for_timeout(500)
    check(pg.is_visible('#screen-encounter'), '재도전 시 같은 강아지에게 다시 인사')

    # ---------------- 오답 복습
    pg.click('#btn-back'); pg.wait_for_timeout(300)
    check(pg.is_visible('#screen-home'), '뒤로 가기 → 홈')
    pg.click('#btn-review'); pg.wait_for_timeout(400)
    check(pg.is_visible('#screen-review'), '오답 화면')
    cnt = pg.locator('.review-item').count()
    check(cnt >= 1, f'오답 목록 {cnt}개')
    pg.screenshot(path=str(SHOT / '11_review.png'))
    pg.click('#btn-review-start'); pg.wait_for_timeout(500)
    check(pg.is_visible('#screen-quiz'), '오답 복습 퀴즈 시작')
    # 남은 오답을 모두 맞혀서 목록 비우기
    guard = 0
    while pg.is_visible('#screen-quiz') and guard < 12:
        guard += 1
        answer_click(pg, True)
        pg.click('#btn-next'); pg.wait_for_timeout(500)
    check(pg.is_visible('#screen-result'), '복습 결과 화면')
    left = pg.evaluate("() => Object.keys(JSON.parse(localStorage.getItem('jiwooPuppy.v1')).wrong).length")
    check(left == 0, f'복습으로 오답 모두 해결 (남은 {left})')

    # ---------------- 저장 유지
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(800)
    check('1/24' in pg.inner_text('#dex-pill'), '새로고침 후 도감 유지')
    check(pg.inner_text('#wrong-badge') == '0', '새로고침 후 오답 0')

    # ---------------- 소리 끄기
    pg.click('#btn-mute'); pg.wait_for_timeout(250)
    check(pg.inner_text('#btn-mute') == '🔇', '음소거 아이콘')
    check(pg.evaluate("() => JSON.parse(localStorage.getItem('jiwooPuppy.v1')).muted") is True, '음소거 저장')
    pg.click('#btn-mute'); pg.wait_for_timeout(200)

    # ---------------- 영어 발음 버튼
    pg.click('#btn-category'); pg.wait_for_timeout(300)
    pg.click('.cat-card[data-cat="english"]'); pg.wait_for_timeout(500)
    pg.click('#btn-enc-start'); pg.wait_for_timeout(500)
    if pg.is_hidden('#q-speak'):
        # 영어가 아닌 보스 문제가 나온 경우 → 다음 문제로
        answer_click(pg, True); pg.click('#btn-next'); pg.wait_for_timeout(400)
    check(pg.is_visible('#q-speak'), '영어 문제에 발음 버튼')
    pg.click('#q-speak'); pg.wait_for_timeout(400)
    check(True, '발음 버튼 클릭 시 오류 없음')
    pg.screenshot(path=str(SHOT / '12_english_tts.png'))

    # ---------------- 전설 등장 조건
    legend = pg.evaluate("""() => {
      const fresh = window.__jiwooGame;
      const save = JSON.parse(JSON.stringify(fresh.state.caught));
      const count = (n) => { let k = 0; for (let i = 0; i < n; i++) { if (fresh.pickPuppy(null).rarity === 'legend') k++; } return k; };
      // 0마리
      fresh.state.caught = {};
      const zero = count(1500);
      // 8마리
      fresh.state.caught = {};
      DATA.PUPPIES.slice(0, 8).forEach(p => fresh.state.caught[p.id] = { n: 1, at: Date.now() });
      const eight = count(1500);
      fresh.state.caught = save;
      return { zero, eight };
    }""")
    check(legend['zero'] == 0, f"0마리일 때 전설 안 나옴 ({legend['zero']}/1500)")
    check(legend['eight'] > 0, f"8마리 모으면 전설 등장 ({legend['eight']}/1500)")

    # ---------------- 서비스 워커 & 오프라인
    if pg.evaluate("() => 'serviceWorker' in navigator"):
        pg.wait_for_timeout(800)
        reg = pg.evaluate("() => navigator.serviceWorker.getRegistration().then(r => !!r)")
        check(reg, '서비스 워커 등록')
        pg.context.set_offline(True)
        try:
            pg.reload(wait_until="domcontentloaded")
        except Exception as e:
            print('   offline reload error:', e)
        pg.wait_for_timeout(900)
        check(pg.is_visible('#screen-home'), '오프라인에서도 홈이 열림')
        pg.screenshot(path=str(SHOT / '13_offline.png'))
        pg.context.set_offline(False)
    else:
        check(False, '서비스 워커 미지원')

    # ---------------- 작은 화면
    ctx2, pg2 = make_page(b, 360, 640)
    pg2.goto(URL, wait_until="networkidle"); pg2.wait_for_timeout(700)
    ov = pg2.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    check(ov <= 1, f'360px 화면 가로 넘침 없음 ({ov})')
    pg2.screenshot(path=str(SHOT / '14_small_phone.png'))
    # 터치 크기
    small = pg2.evaluate("""() => {
      const els = [...document.querySelectorAll('.big-btn, .mid-btn, .opt, .round-btn')];
      return els.filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height)).filter(h => h < 44);
    }""")
    check(len(small) == 0, f'모든 주요 버튼 높이 44px 이상 {small}')

    # ---------------- 데스크톱
    ctx3, pg3 = make_page(b, 1280, 900, mobile=False)
    pg3.goto(URL, wait_until="networkidle"); pg3.wait_for_timeout(700)
    ov = pg3.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    check(ov <= 1, f'데스크톱 가로 넘침 없음 ({ov})')
    pg3.screenshot(path=str(SHOT / '15_desktop.png'))

    b.close()
httpd.shutdown()

print()
if logs:
    print('콘솔 오류:', logs)
print('실패', len(fails))
for f in fails:
    print(' -', f)
sys.exit(1 if fails else 0)
