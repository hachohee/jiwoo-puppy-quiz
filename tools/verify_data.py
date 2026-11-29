"""퀴즈 88문제 정답 독립 검증 — 손으로 쓴 정답표 + 산수 자동 계산 + 구조 검사"""
import threading, http.server, socketserver, functools, json, re, sys
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/jiwoo-puppy-quiz'
PORT = 8795
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    data = pg.evaluate("() => ({q: DATA.QUESTIONS, p: DATA.PUPPIES, c: DATA.CATEGORIES, r: DATA.RARITY})")
    b.close()
httpd.shutdown()

Q, P, C, R = data['q'], data['p'], data['c'], data['r']

# 손으로 다시 푼 정답표 (data.js를 보지 않고 문제만 보고 작성)
KEY = {
    'm01': '7', 'm02': '13', 'm03': '11', 'm04': '18', 'm05': '11', 'm06': '3',
    'm07': '14', 'm08': '12', 'm09': '12', 'm10': '19', 'm11': '6', 'm12': '3',
    'm13': '3시', 'm14': '4시 30분', 'm15': '정사각형', 'm16': '어느 쪽으로나 굴러가요',
    'm17': '15', 'm18': '9', 'm19': '17', 'm20': '20', 'm21': '7개', 'm22': '7개',
    'm23': '8', 'm24': '20',

    'e01': 'B', 'e02': 'D', 'e03': 'red', 'e04': 'blue', 'e05': 'yellow',
    'e06': '3', 'e07': '5', 'e08': 'dog', 'e09': 'cat', 'e10': 'Good morning',
    'e11': 'Thank you', 'e12': 'Goodbye', 'e13': "What's your name?", 'e14': 'mom',
    'e15': 'apple', 'e16': 'water', 'e17': 'happy', 'e18': 'A',

    'h01': '하나', 'h02': '둘', 'h03': '셋', 'h04': '다섯', 'h05': '열',
    'h06': '해', 'h07': '달', 'h08': '불', 'h09': '물', 'h10': '나무',
    'h11': '산', 'h12': '내(냇물)', 'h13': '사람', 'h14': '크다', 'h15': '작다',
    'h16': '三', 'h17': '10', 'h18': '위', 'h19': '아래', 'h20': '가운데',

    'p01': '"괜찮아? 도와줄까?"', 'p02': '"고마워요!"', 'p03': '"잠깐 빌려도 될까?"',
    'p04': '가게나 경찰서로 가서 어른에게 알린다', 'p05': '초록불일 때 손을 들고 건너요',
    'p06': '안전띠를 매요', 'p07': '손을 씻어요', 'p08': '나도 "안녕!" 하고 인사해요',
    'p09': '미리 알려요', 'p10': '"돌려줘, 같이 놀자" 하고 말해요', 'p11': '꼬리를 흔들어요',
    'p12': '비가 그친 뒤 햇살이 비칠 때', 'p13': '가을', 'p14': '서쪽', 'p15': '12달',
    'p16': '7일', 'p17': '가위', 'p18': '충치가 생겨요',

    'b01': '15', 'b02': '7', 'b03': '小', 'b04': '4개', 'b05': '6시 45분',
    'b06': '3달', 'b07': '얼음이 돼요', 'b08': 'cat',
}

errors, notes = [], []
ids = [q['id'] for q in Q]

# 1) 구조 검사
if len(ids) != len(set(ids)):
    errors.append('문제 id 중복')
if len(Q) < 60:
    errors.append(f'문제 수 부족: {len(Q)}')
cats = {c['id'] for c in C}
for q in Q:
    if q['cat'] not in cats:
        errors.append(f"{q['id']}: 알 수 없는 과목 {q['cat']}")
    if q['a'] not in q['opts']:
        errors.append(f"{q['id']}: 정답이 보기에 없음 ({q['a']})")
    if len(set(q['opts'])) != len(q['opts']):
        errors.append(f"{q['id']}: 보기 중복")
    if len(q['opts']) < 3:
        errors.append(f"{q['id']}: 보기가 3개 미만")
    if not q.get('why') or len(q['why']) < 10:
        errors.append(f"{q['id']}: 해설 부족")
    if q['q'].count('?') > 2:
        notes.append(f"{q['id']}: 물음표 여러 개")
texts = [q['q'] for q in Q]
if len(texts) != len(set(texts)):
    errors.append('문제 문장 중복')

# 2) 독립 정답표 대조
missing = [i for i in ids if i not in KEY]
extra = [i for i in KEY if i not in ids]
if missing:
    errors.append(f'정답표에 없는 문제: {missing}')
if extra:
    errors.append(f'없는 문제의 정답: {extra}')
for q in Q:
    exp = KEY.get(q['id'])
    if exp is not None and q['a'] != exp:
        errors.append(f"{q['id']}: 정답 불일치 — 데이터 {q['a']!r} vs 검산 {exp!r}")

# 3) 산수 문제는 실제로 계산해서 재확인
def parse_math(text):
    t = text.replace('👑', '').strip()
    m = re.fullmatch(r'(\d+)\s*([+\-])\s*(\d+)\s*=\s*\?', t)
    if m:
        a, op, b = int(m.group(1)), m.group(2), int(m.group(3))
        return str(a + b if op == '+' else a - b)
    m = re.fullmatch(r'(\d+)\s*\+\s*□\s*=\s*(\d+).*', t)
    if m:
        return str(int(m.group(2)) - int(m.group(1)))
    m = re.fullmatch(r'(\d+)\s*\+\s*(\d+)\s*\+\s*(\d+)\s*=\s*\?', t)
    if m:
        return str(sum(int(x) for x in m.groups()))
    return None

math_checked = 0
for q in Q:
    calc = parse_math(q['q'])
    if calc is not None:
        math_checked += 1
        if calc != q['a']:
            errors.append(f"{q['id']}: 산수 오류 {q['q']} → {calc}, 데이터 {q['a']}")
    # 보기에 정답과 같은 숫자가 또 들어 있는지 (예: '7개' vs '7')
    if q['cat'] == 'math':
        nums = [re.sub(r'[^0-9]', '', o) for o in q['opts'] if re.search(r'[0-9]', o)]
        if len(nums) >= 2 and len(set(nums)) != len(nums):
            errors.append(f"{q['id']}: 보기 숫자 중복 {q['opts']}")

# 4) 강아지 데이터
if len(P) != 24:
    errors.append(f'강아지 수 {len(P)} (24마리여야)')
pids = [p['id'] for p in P]
if len(pids) != len(set(pids)):
    errors.append('강아지 id 중복')
names = [p['name'] for p in P]
if len(names) != len(set(names)):
    errors.append('강아지 이름 중복')
for p in P:
    if p['rarity'] not in R:
        errors.append(f"{p['id']}: 알 수 없는 등급")
    for f in ('personality', 'desc', 'hello', 'bg'):
        if not p.get(f):
            errors.append(f"{p['id']}: {f} 없음")
    if not p.get('art') or 'fur' not in p['art']:
        errors.append(f"{p['id']}: art 설정 없음")

rarity_count = {}
for p in P:
    rarity_count[p['rarity']] = rarity_count.get(p['rarity'], 0) + 1

print('문제 수:', len(Q), '| 과목별:', {c['id']: sum(1 for q in Q if q['cat'] == c['id'] and not q.get('boss')) for c in C},
      '| 보스:', sum(1 for q in Q if q.get('boss')))
print('강아지:', len(P), rarity_count)
print('산수 자동 계산 검증:', math_checked, '문제')
print('보기 수 분포:', sorted({len(q['opts']) for q in Q}))
if not any(q.get('speak') for q in Q if q['cat'] == 'english'):
    errors.append('영어 문제에 발음(speak) 없음')
print('영어 발음 지원:', sum(1 for q in Q if q.get('speak')), '문제')
print()
if errors:
    print('❌ 실패', len(errors))
    for e in errors:
        print(' -', e)
    sys.exit(1)
print('✅ 모든 검사 통과 — 정답 88문제 일치, 구조 이상 없음')
