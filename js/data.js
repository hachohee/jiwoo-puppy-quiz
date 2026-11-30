/* 📚 강아지 도감 데이터 + 초1 검증 퀴즈 은행 */
(function (global) {
  'use strict';

  const CATEGORIES = [
    { id: 'math', name: '수학', emoji: '🔢', color: '#FF9C86', soft: '#FFE1D8', desc: '덧셈·뺄셈·시계·도형' },
    { id: 'english', name: '영어', emoji: '🔤', color: '#6FB6E8', soft: '#DCEFFC', desc: '알파벳·색깔·숫자·인사' },
    { id: 'hanja', name: '한자', emoji: '🀄', color: '#E5A64B', soft: '#FFEFD4', desc: '一~十 · 日月火水木山川' },
    { id: 'manners', name: '예쁘게 말하기', emoji: '💕', color: '#A98BEF', soft: '#EDE4FF', desc: '고운 말 · 안전 · 자연 상식' }
  ];

  const RARITY = {
    common: { name: '보통', stars: '★', need: 2, color: '#7FC8A9', soft: '#E4F7EE' },
    special: { name: '특별', stars: '★★', need: 2, color: '#6FA8E8', soft: '#E1EEFC' },
    legend: { name: '전설', stars: '★★★', need: 1, color: '#E8A81B', soft: '#FFF4D2' }
  };

  /* ---------------- 🐶 강아지 34마리 ---------------- */
  const PUPPIES = [
    {
      id: 'maltese', name: '말티즈', en: 'Maltese', rarity: 'common', bg: '#FFF1E6',
      personality: '새침한 애교쟁이',
      desc: '하얀 솜털이 복슬복슬해요. 무릎에 올라와 조용히 앉아 있는 걸 제일 좋아해요.',
      hello: '멍멍! 나는 하얀 솜사탕 말티즈야. 같이 놀자!',
      art: { fur: '#FFFFFF', fur2: '#F6EDE4', ear: 'long', head: 'round', mark: 'none', tongue: true, acc: 'bow', accColor: '#FFC2D1', muzzle: '#FFFFFF' }
    },
    {
      id: 'poodle', name: '토이푸들', en: 'Toy Poodle', rarity: 'common', bg: '#FFF6EC',
      personality: '곱슬곱슬 재주꾼',
      desc: '머리카락이 곱슬곱슬해서 구름 같아요. 공놀이와 재주 부리기를 아주 좋아해요.',
      hello: '안녕! 나는 곱슬곱슬 토이푸들이야. 공 던져 줄래?',
      art: { fur: '#F7E2CA', fur2: '#EFD2B2', ear: 'long', head: 'round', mark: 'none', tongue: true, topknot: true, acc: 'collar', accColor: '#FF9C86', muzzle: '#FFF6EC' }
    },
    {
      id: 'bichon', name: '비숑프리제', en: 'Bichon Frise', rarity: 'common', bg: '#F3FAF6',
      personality: '솜사탕 웃음꾼',
      desc: '동글동글한 머리가 솜사탕 같아요. 사람을 웃게 만드는 걸 잘해요.',
      hello: '히히! 나는 솜사탕 비숑이야. 너를 만나서 신나!',
      art: { fur: '#FFFAF4', fur2: '#F1E6DA', ear: 'round', head: 'round', mark: 'none', tongue: true, acc: 'flower', muzzle: '#FFFFFF' }
    },
    {
      id: 'pomeranian', name: '포메라니안', en: 'Pomeranian', rarity: 'common', bg: '#FFF4E8',
      personality: '작은 사자',
      desc: '목 주변 털이 사자 갈기 같아요. 작지만 아주 씩씩해요.',
      hello: '왈왈! 나는 작은 사자 포메라니안이야. 안 무서워!',
      art: { fur: '#FFBE7E', fur2: '#F5A85E', ear: 'point', head: 'round', mark: 'none', tongue: true, acc: 'bandana', accColor: '#FF9C86', muzzle: '#FFF3E2' }
    },
    {
      id: 'corgi', name: '웰시코기', en: 'Welsh Corgi', rarity: 'common', bg: '#FFF6E8',
      personality: '짧은 다리 달리기 왕',
      desc: '다리가 짧아서 엉덩이가 실룩실룩해요. 달리기를 아주 좋아해요.',
      hello: '안녕! 나는 짧은 다리 웰시코기야. 같이 달리자!',
      art: { fur: '#F0A95F', fur2: '#DE9145', ear: 'point', head: 'wide', mark: 'cheek', spot: '#FFF6EC', blaze: true, tongue: true, acc: 'bandana', accColor: '#FFD75E', muzzle: '#FFF6EC', tail: 'none' }
    },
    {
      id: 'shiba', name: '시바견', en: 'Shiba Inu', rarity: 'common', bg: '#FFF2E2',
      personality: '도도한 츤데레',
      desc: '표정이 도도하지만 사실은 사람이 제일 좋아요. 혼자 있는 척을 잘해요.',
      hello: '...흥. 나는 시바견이야. 간식 있으면 같이 놀아 줄게.',
      art: { fur: '#E89A50', fur2: '#DC8C40', ear: 'point', head: 'round', mark: 'cheek', spot: '#FFF6EC', tongue: false, acc: 'none', muzzle: '#FFF6EC', eyeStyle: 'normal', tail: 'curl' }
    },
    {
      id: 'jindo', name: '진돗개', en: 'Jindo', rarity: 'common', bg: '#FFF8EE',
      personality: '충직한 수호대장',
      desc: '한 번 마음을 주면 끝까지 지키는 의리파예요. 우리나라 토종 강아지예요.',
      hello: '안녕! 나는 의리 있는 진돗개야. 너를 꼭 지켜 줄게!',
      art: { fur: '#FFFBF4', fur2: '#F2E6D6', ear: 'point', head: 'wide', mark: 'tan', spot: '#EFCFA0', tongue: false, acc: 'collar', accColor: '#6FB6E8', muzzle: '#FFFFFF' }
    },
    {
      id: 'dachshund', name: '닥스훈트', en: 'Dachshund', rarity: 'common', bg: '#FFF3E8',
      personality: '소시지 몸통 탐정',
      desc: '몸이 길쭉해서 소시지 같아요. 코가 아주 좋아서 냄새를 잘 맡아요.',
      hello: '냄새가 나! 나는 소시지 닥스훈트야. 같이 찾아볼까?',
      art: { fur: '#B97A4B', fur2: '#A2663A', ear: 'long', head: 'long', mark: 'tan', spot: '#E0B078', tongue: true, acc: 'none', muzzle: '#D9A06E' }
    },
    {
      id: 'chihuahua', name: '치와와', en: 'Chihuahua', rarity: 'common', bg: '#FFF4EC',
      personality: '작은 몸 큰 용기',
      desc: '세상에서 제일 작은 강아지예요. 몸은 작아도 용기는 제일 커요.',
      hello: '왈! 나는 작아도 용감한 치와와야. 나랑 친구 하자!',
      art: { fur: '#EFCFA6', fur2: '#E2BC8E', ear: 'bat', head: 'apple', mark: 'none', tongue: true, acc: 'bow', accColor: '#FFC2D1', muzzle: '#FFF4E6' }
    },
    {
      id: 'yorkie', name: '요크셔테리어', en: 'Yorkshire Terrier', rarity: 'common', bg: '#FBF4EC',
      personality: '한복 입은 아가씨',
      desc: '머리카락이 길게 자라서 리본을 묶어 줘요. 아주 씩씩한 아가씨예요.',
      hello: '안녕하세요! 나는 리본이 잘 어울리는 요크셔테리어예요.',
      art: { fur: '#9C8874', fur2: '#8A7663', ear: 'semiup', head: 'round', mark: 'tan', spot: '#E2B57F', tongue: true, topknot: true, acc: 'bow', accColor: '#FFC2D1', muzzle: '#F2E2CE' }
    },
    {
      id: 'pug', name: '퍼그', en: 'Pug', rarity: 'common', bg: '#FFF3EA',
      personality: '낮잠 요정',
      desc: '동글동글 얼굴에 코웃음이 매력이에요. 낮잠 자는 걸 세상에서 제일 좋아해요.',
      hello: '쿨쿨... 어! 안녕, 나는 낮잠 요정 퍼그야.',
      art: { fur: '#E8D2BC', fur2: '#DCC2A8', ear: 'round', head: 'square', mark: 'mask', spot: '#6B5548', tongue: true, acc: 'none', muzzle: '#F5E4D4', snout: 'wide', eyeStyle: 'normal' }
    },
    {
      id: 'shihtzu', name: '시추', en: 'Shih Tzu', rarity: 'common', bg: '#FDF3F6',
      personality: '꽃보다 예쁜 왕비',
      desc: '옛날 중국 궁궐에서 살던 강아지예요. 털이 길고 아주 우아해요.',
      hello: '안녕! 나는 궁궐에서 온 시추야. 나랑 차 한잔 할래?',
      art: { fur: '#F2E2D2', fur2: '#E6D0BC', ear: 'long', head: 'wide', mark: 'none', tongue: true, acc: 'flower', muzzle: '#FFF8F0' }
    },
    {
      id: 'golden', name: '골든리트리버', en: 'Golden Retriever', rarity: 'special', bg: '#FFF6E2',
      personality: '다정한 포옹왕',
      desc: '금빛 털이 햇살 같아요. 사람을 안아 주는 걸 아주 좋아하는 다정한 친구예요.',
      hello: '안녕! 나는 다정한 골든리트리버야. 안아 줄게!',
      art: { fur: '#F0C078', fur2: '#E2AC5E', ear: 'drop', head: 'wide', mark: 'none', tongue: true, acc: 'bandana', accColor: '#A9D8F5', muzzle: '#FFF2DC' }
    },
    {
      id: 'samoyed', name: '사모예드', en: 'Samoyed', rarity: 'special', bg: '#EFF8FF',
      personality: '웃음이 멈추지 않는 눈송이',
      desc: '눈처럼 하얀 털과 웃는 얼굴이 매력이에요. 추운 겨울이 제일 신나요.',
      hello: '하하! 나는 눈송이 사모예드야. 같이 눈사람 만들까?',
      art: { fur: '#FFFDF9', fur2: '#F1EAE0', ear: 'point', head: 'round', mark: 'none', tongue: true, acc: 'scarf', accColor: '#A9D8F5', muzzle: '#FFFFFF' }
    },
    {
      id: 'dalmatian', name: '달마시안', en: 'Dalmatian', rarity: 'special', bg: '#F4F8FB',
      personality: '점박이 소방관',
      desc: '하얀 털에 까만 점이 콕콕 박혀 있어요. 옛날에는 소방차를 따라 달렸대요.',
      hello: '안녕! 나는 점박이 달마시안이야. 같이 달리면 재밌어!',
      art: { fur: '#FFFFFF', fur2: '#F3EDE7', ear: 'drop', head: 'round', mark: 'spots', spot: '#4A3A34', bodySpots: true, tongue: true, acc: 'collar', accColor: '#FF6F61', muzzle: '#FFFFFF' }
    },
    {
      id: 'bordercollie', name: '보더콜리', en: 'Border Collie', rarity: 'special', bg: '#F2F7F3',
      personality: '세상에서 제일 똑똑한 양치기',
      desc: '강아지 중에서 머리가 제일 좋대요. 양을 모으는 놀이를 잘해요.',
      hello: '안녕! 나는 똑똑한 보더콜리야. 문제 내 줄까?',
      art: { fur: '#FFFFFF', fur2: '#F0EAE2', earColor: '#3A3330', ear: 'drop', head: 'round', mark: 'mask', spot: '#3A3330', tongue: true, acc: 'none', muzzle: '#FFFFFF' }
    },
    {
      id: 'husky', name: '시베리안허스키', en: 'Siberian Husky', rarity: 'special', bg: '#EEF6FB',
      personality: '하울링 가수',
      desc: '춥고 눈 많은 곳에서 살아요. 노래하듯 울부짖는 하울링을 잘해요.',
      hello: '아우우~! 나는 노래하는 허스키야. 들어 볼래?',
      art: { fur: '#CDD8E0', fur2: '#BCC9D3', earColor: '#5D6672', ear: 'semiup', head: 'wide', mark: 'mask', spot: '#4A4E58', tongue: true, acc: 'scarf', accColor: '#9EE3C6', muzzle: '#FFFFFF' }
    },
    {
      id: 'frenchie', name: '프렌치불독', en: 'French Bulldog', rarity: 'special', bg: '#FFF3EC',
      personality: '박쥐 귀 시골 신사',
      desc: '박쥐처럼 생긴 큰 귀가 매력이에요. 조용하고 느긋한 편이에요.',
      hello: '안녕! 나는 큰 귀 프렌치불독이야. 천천히 놀자.',
      art: { fur: '#E5CDB4', fur2: '#D9BC9E', ear: 'bat', head: 'square', mark: 'none', tongue: true, acc: 'bandana', accColor: '#FF9C86', muzzle: '#F7E7D6', snout: 'wide', eyeStyle: 'normal' }
    },
    {
      id: 'schnauzer', name: '슈나우저', en: 'Schnauzer', rarity: 'special', bg: '#F3F5F4',
      personality: '수염 난 할아버지',
      desc: '입 주변에 멋진 수염이 있어서 할아버지 같아요. 아주 듬직해요.',
      hello: '호호! 나는 수염 난 슈나우저야. 나를 따라와!',
      art: { fur: '#A9A29B', fur2: '#8E8881', ear: 'semiup', head: 'square', mark: 'none', tongue: false, beard: true, acc: 'collar', accColor: '#E5A64B', muzzle: '#D6D0CA', snout: 'wide', brows: true }
    },
    {
      id: 'beagle', name: '비글', en: 'Beagle', rarity: 'special', bg: '#FFF7EE',
      personality: '냄새 탐정',
      desc: '코가 아주 예민해서 냄새를 잘 맡아요. 먹을 것을 찾아내는 탐정이에요.',
      hello: '킁킁! 맛있는 냄새가 나! 나는 탐정 비글이야.',
      art: { fur: '#FFF9F2', fur2: '#F0E6DA', earColor: '#C98A52', ear: 'long', head: 'round', mark: 'mask', spot: '#C98A52', tongue: true, acc: 'none', muzzle: '#FFF9F2' }
    },
    {
      id: 'spitz', name: '스피츠', en: 'Spitz', rarity: 'special', bg: '#F5FAFF',
      personality: '복슬복슬 눈꽃',
      desc: '하얀 털이 부풀어 올라 눈꽃 같아요. 쫑긋한 귀와 동글동글한 얼굴이 귀여워요.',
      hello: '안녕! 나는 눈꽃 스피츠야. 털 만져 볼래?',
      art: { fur: '#FFFDF6', fur2: '#F3ECDE', ear: 'point', head: 'round', mark: 'none', tongue: true, acc: 'collar', accColor: '#FF9C86', muzzle: '#FFFFFF' }
    },
    {
      id: 'labrador', name: '래브라도리트리버', en: 'Labrador Retriever', rarity: 'special', bg: '#FFF5E8',
      personality: '물놀이 짝꿍',
      desc: '물속에서 헤엄치는 걸 좋아해요. 온순하고 친구를 잘 챙겨요.',
      hello: '안녕! 나는 물놀이 친구 래브라도야. 수영하러 갈까?',
      art: { fur: '#E8C48E', fur2: '#D9B072', ear: 'drop', head: 'wide', mark: 'none', tongue: true, acc: 'none', muzzle: '#F7E2C2' }
    },
    {
      id: 'goldenlegend', name: '황금멍멍이', en: 'Golden Legend', rarity: 'legend', bg: '#FFF3C4',
      personality: '전설의 반짝이 왕',
      desc: '왕관을 쓴 전설의 강아지예요. 만나기 아주 어렵지만, 만나면 엄청난 행운을 나눠 줘요.',
      hello: '반가워! 나는 전설의 황금멍멍이야. 너를 오래 기다렸어!',
      art: { fur: '#FFD75E', fur2: '#FFE89A', ear: 'drop', head: 'wide', mark: 'none', tongue: true, acc: 'crown', muzzle: '#FFF3C4' }
    },
    {
      id: 'rainbow', name: '무지개멍멍이', en: 'Rainbow Legend', rarity: 'legend', bg: '#F7EDFF',
      personality: '무지개를 타고 오는 친구',
      desc: '비가 그친 뒤에만 나타나는 전설의 강아지예요. 무지개 털을 쓰다듬으면 소원이 이루어진대요.',
      hello: '안녕! 나는 무지개멍멍이야. 오늘 하늘에 무지개가 떴어!',
      art: { fur: '#F5E9FF', fur2: '#E9D8FB', ear: 'long', head: 'round', mark: 'none', tongue: true, rainbow: true, acc: 'bow', accColor: '#FFC2D1', muzzle: '#FFFFFF' }
    },
    {
      id: 'papillon', name: '파피용', en: 'Papillon', rarity: 'common', bg: '#FFF5EC',
      personality: '나비 귀 멋쟁이',
      desc: '나비 날개처럼 크고 예쁜 귀가 매력이에요. 똑똑하고 가볍게 폴짝폴짝 잘 뛰어요.',
      hello: '안녕! 내 귀가 나비 날개 같지? 나는 파피용이야!',
      art: { fur: '#FFFFFF', fur2: '#F3EAE0', earColor: '#C8854B', ear: 'bat', head: 'round', mark: 'mask', spot: '#C8854B', tongue: true, acc: 'bow', accColor: '#FFC2D1', muzzle: '#FFFFFF' }
    },
    {
      id: 'cocker', name: '코커스패니얼', en: 'Cocker Spaniel', rarity: 'common', bg: '#FFF4E6',
      personality: '찰랑귀 에너자이저',
      desc: '길고 복슬복슬한 귀를 흔들며 산책하는 걸 제일 좋아해요. 웃는 얼굴이 참 다정해요.',
      hello: '멍멍! 산책 갈 시간인가요? 나는 코커스패니얼이야!',
      art: { fur: '#E6A962', fur2: '#D4914A', earColor: '#C97B36', ear: 'long', head: 'round', mark: 'none', tongue: true, acc: 'collar', accColor: '#7FC8A9', muzzle: '#F9E6CD' }
    },
    {
      id: 'jackrussell', name: '잭러셀테리어', en: 'Jack Russell Terrier', rarity: 'common', bg: '#F4F9FF',
      personality: '폴짝폴짝 점프왕',
      desc: '몸집은 작아도 점프 실력이 대단해요. 공 던지기 놀이를 하면 하루 종일 지치지 않아요.',
      hello: '폴짝! 공 높이 던져 줄래? 나는 잭러셀테리어야!',
      art: { fur: '#FFFFFF', fur2: '#F2EAE0', earColor: '#C86F3C', ear: 'drop', head: 'round', mark: 'mask', spot: '#C86F3C', tongue: true, acc: 'bandana', accColor: '#6FB6E8', muzzle: '#FFFFFF' }
    },
    {
      id: 'minipin', name: '미니핀', en: 'Miniature Pinscher', rarity: 'common', bg: '#FFF2EE',
      personality: '씩씩한 작은 수호자',
      desc: '반짝이는 까만 털과 갈색 눈썹이 멋져요. 작은 사슴처럼 씩씩하게 걸어요.',
      hello: '안녕! 나는 날쌘돌이 미니핀이야. 같이 달릴까?',
      art: { fur: '#52433E', fur2: '#3E312D', ear: 'point', head: 'apple', mark: 'tan', spot: '#D98B48', tongue: false, brows: true, acc: 'collar', accColor: '#FF6F61', muzzle: '#D98B48' }
    },
    {
      id: 'basset', name: '바셋하운드', en: 'Basset Hound', rarity: 'common', bg: '#FBF5EC',
      personality: '느긋한 긴 귀 탐정',
      desc: '땅에 닿을 만큼 긴 귀와 순한 눈망울을 가졌어요. 서두르지 않고 천천히 산책해요.',
      hello: '어슬렁어슬렁~ 나는 긴 귀 바셋하운드야. 천천히 가자.',
      art: { fur: '#FFF8F0', fur2: '#EFE2D3', earColor: '#9C623B', ear: 'long', head: 'long', mark: 'mask', spot: '#B97848', tongue: false, brows: true, acc: 'none', muzzle: '#FFF8F0' }
    },
    {
      id: 'boston', name: '보스턴테리어', en: 'Boston Terrier', rarity: 'special', bg: '#F5F6FA',
      personality: '턱시도 입은 신사',
      desc: '까만 털과 하얀 무늬가 멋진 턱시도처럼 보여요. 예의 바르고 장난기가 넘쳐요.',
      hello: '반가워요! 턱시도가 잘 어울리는 보스턴테리어예요.',
      art: { fur: '#3C3736', fur2: '#2D2928', ear: 'bat', head: 'square', mark: 'cheek', spot: '#FFFFFF', blaze: true, tongue: true, acc: 'bow', accColor: '#FF9C86', muzzle: '#FFFFFF', snout: 'wide' }
    },
    {
      id: 'chowchow', name: '차우차우', en: 'Chow Chow', rarity: 'special', bg: '#FFF3E4',
      personality: '포근한 곰돌이 사자',
      desc: '사자 갈기처럼 풍성하고 폭신한 털을 가졌어요. 듬직하고 조용히 곁을 지켜 줘요.',
      hello: '안녕~ 곰돌이 같지만 나는 차우차우야. 안아 봐도 돼!',
      art: { fur: '#D98245', fur2: '#C46C32', ear: 'round', head: 'wide', mark: 'none', tongue: true, acc: 'scarf', accColor: '#FFD75E', muzzle: '#EAB07A' }
    },
    {
      id: 'afghan', name: '아프간하운드', en: 'Afghan Hound', rarity: 'special', bg: '#FCF6EC',
      personality: '비단결 머리 모델',
      desc: '길고 반짝이는 금빛 털이 바람에 휘날려요. 우아하게 걷는 모습이 모델 같아요.',
      hello: '안녕! 내 긴 머리카락 멋지지? 나는 아프간하운드야.',
      art: { fur: '#F5DFBA', fur2: '#E7CA98', earColor: '#8A674A', ear: 'long', head: 'long', mark: 'none', tongue: true, topknot: true, acc: 'flower', muzzle: '#FFF6E6' }
    },
    {
      id: 'coton', name: '꼬똥드툴레아', en: 'Coton de Tulear', rarity: 'special', bg: '#F4FBF8',
      personality: '목화솜 행복 요정',
      desc: '목화솜처럼 보송보송한 하얀 털을 가졌어요. 언제나 방긋 웃으며 기분을 좋게 해 줘요.',
      hello: '방긋! 나는 목화솜 강아지 꼬똥드툴레아야!',
      art: { fur: '#FFFCF8', fur2: '#F2EBE2', ear: 'drop', head: 'round', mark: 'none', tongue: true, acc: 'flower', muzzle: '#FFFFFF' }
    },
    {
      id: 'starlight', name: '별빛멍멍이', en: 'Starlight Legend', rarity: 'legend', bg: '#EEF4FF',
      personality: '밤하늘 반짝이 수호자',
      desc: '별이 빛나는 밤에만 만날 수 있는 전설의 강아지예요. 곁에 있으면 좋은 꿈을 꾸게 해 줘요.',
      hello: '반짝반짝! 밤하늘에서 온 전설의 별빛멍멍이야!',
      art: { fur: '#DCE8FF', fur2: '#C3D7FC', ear: 'point', head: 'round', mark: 'cheek', spot: '#FFFFFF', blaze: true, tongue: true, acc: 'crown', muzzle: '#FFFFFF', tail: 'curl' }
    }
  ];

  /* ---------------- ❓ 퀴즈 은행 (초1 1·2학기) ---------------- */
  const QUESTIONS = [
    /* ===== 🔢 수학 (24) ===== */
    { id: 'm01', cat: 'math', q: '3 + 4 = ?', opts: ['6', '7', '8', '9'], a: '7', why: '3에 4를 더하면 7이에요. 손가락 3개, 4개를 세어 보면 7개!' },
    { id: 'm02', cat: 'math', q: '8 + 5 = ?', opts: ['12', '13', '14', '15'], a: '13', why: '8에 2를 먼저 더해 10을 만들고, 남은 3을 더하면 13이 돼요.' },
    { id: 'm03', cat: 'math', q: '9 + 2 = ?', opts: ['10', '11', '12', '13'], a: '11', why: '9에 1을 더하면 10이고, 하나가 더 남아서 11이에요.' },
    { id: 'm04', cat: 'math', q: '12 + 6 = ?', opts: ['17', '18', '19', '20'], a: '18', why: '일의 자리 2 + 6 = 8, 앞에 10을 붙이면 18이에요.' },
    { id: 'm05', cat: 'math', q: '15 - 4 = ?', opts: ['9', '10', '11', '12'], a: '11', why: '15개 중에서 4개를 가져가면 11개가 남아요.' },
    { id: 'm06', cat: 'math', q: '10 - 7 = ?', opts: ['2', '3', '4', '5'], a: '3', why: '10에서 7을 빼면 3이에요. 7과 3은 합치면 10이 되는 짝꿍이지요.' },
    { id: 'm07', cat: 'math', q: '7 + 7 = ?', opts: ['12', '13', '14', '15'], a: '14', why: '7에서 3을 더해 10을 만들고, 남은 4를 더하면 14예요.' },
    { id: 'm08', cat: 'math', q: '6 + 6 = ?', opts: ['10', '11', '12', '13'], a: '12', why: '6이 두 개 모이면 12가 돼요. 6, 7, 8, ... 12!' },
    { id: 'm09', cat: 'math', q: '20 - 8 = ?', opts: ['11', '12', '13', '14'], a: '12', why: '10에서 8을 빼면 2, 남은 10과 2를 합하면 12예요.' },
    { id: 'm10', cat: 'math', q: '14 + 5 = ?', opts: ['18', '19', '20', '21'], a: '19', why: '일의 자리 4 + 5 = 9, 앞의 10과 합쳐 19예요.' },
    { id: 'm11', cat: 'math', q: '4 + □ = 10 에서 □는?', opts: ['5', '6', '7', '8'], a: '6', why: '4와 6을 합치면 10이에요. 4의 짝꿍은 6!' },
    { id: 'm12', cat: 'math', q: '7 + □ = 10 에서 □는?', opts: ['2', '3', '4', '5'], a: '3', why: '7의 짝꿍은 3이에요. 7 + 3 = 10!' },
    { id: 'm13', cat: 'math', q: '시계의 긴바늘이 12, 짧은바늘이 3을 가리켜요. 몇 시일까요?', opts: ['12시', '3시', '6시', '9시'], a: '3시', why: '짧은바늘이 시간을 알려 줘요. 3을 가리키고 긴바늘이 12에 있으면 3시예요.' },
    { id: 'm14', cat: 'math', q: '긴바늘이 6, 짧은바늘이 4를 가리켜요. 몇 시 몇 분일까요?', opts: ['4시', '6시', '4시 30분', '6시 30분'], a: '4시 30분', why: '긴바늘이 6에 있으면 30분이에요. 그래서 4시 30분!' },
    { id: 'm15', cat: 'math', q: '곧은 선이 4개 있고, 네 각의 크기가 모두 같아요. 이 도형은?', opts: ['삼각형', '정사각형', '동그라미', '별'], a: '정사각형', why: '네 각이 모두 똑같은 네모 모양은 정사각형이에요.' },
    { id: 'm16', cat: 'math', q: '동그라미는 어떻게 굴러갈까요?', opts: ['굴러가지 않아요', '어느 쪽으로나 굴러가요', '세모로 변해요', '네모가 돼요'], a: '어느 쪽으로나 굴러가요', why: '동그라미는 뾰족한 곳이 없어서 어느 쪽으로나 잘 굴러가요.' },
    { id: 'm17', cat: 'math', q: '5 + 5 + 5 = ?', opts: ['10', '12', '15', '20'], a: '15', why: '5가 세 개 모이면 15예요. 5, 10, 15 하고 세어 보세요.' },
    { id: 'm18', cat: 'math', q: '18 - 9 = ?', opts: ['8', '9', '10', '11'], a: '9', why: '9 + 9 = 18이니까, 18에서 9를 빼면 9예요.' },
    { id: 'm19', cat: 'math', q: '13 + 4 = ?', opts: ['16', '17', '18', '19'], a: '17', why: '3 + 4 = 7, 앞의 10과 합치면 17이에요.' },
    { id: 'm20', cat: 'math', q: '11 + 9 = ?', opts: ['18', '19', '20', '21'], a: '20', why: '11의 1과 9를 합쳐 10을 만들면 20이 돼요.' },
    { id: 'm21', cat: 'math', q: '사탕이 4개 있어요. 3개를 더 받으면 모두 몇 개일까요?', opts: ['6개', '7개', '8개', '9개'], a: '7개', why: '4개와 3개를 합하면 7개예요.' },
    { id: 'm22', cat: 'math', q: '사과 10개 중에서 3개를 먹었어요. 남은 사과는?', opts: ['6개', '7개', '8개', '13개'], a: '7개', why: '10에서 3을 빼면 7이에요.' },
    { id: 'm23', cat: 'math', q: '2, 4, 6, □ 처럼 2씩 커지고 있어요. □는?', opts: ['7', '8', '9', '10'], a: '8', why: '2씩 커지는 수예요. 6 다음은 8!' },
    { id: 'm24', cat: 'math', q: '5, 10, 15, □ 처럼 5씩 커지고 있어요. □는?', opts: ['16', '18', '20', '25'], a: '20', why: '5씩 커지는 수예요. 15 다음은 20!' },

    /* ===== 🔤 영어 (18) ===== */
    { id: 'e01', cat: 'english', q: "'A' 다음에 오는 알파벳은?", opts: ['A', 'B', 'C', 'D'], a: 'B', why: '알파벳은 A, B, C, D 순서예요. A 다음은 B!', speak: 'A, B, C' },
    { id: 'e02', cat: 'english', q: "'C' 다음에 오는 알파벳은?", opts: ['B', 'D', 'E', 'F'], a: 'D', why: 'A, B, C, D! C 다음은 D예요.', speak: 'A, B, C, D' },
    { id: 'e03', cat: 'english', q: '🍎 빨간색은 영어로?', opts: ['red', 'blue', 'green', 'yellow'], a: 'red', why: '빨간색은 red(레드)예요.', speak: 'red' },
    { id: 'e04', cat: 'english', q: '☁️ 하늘의 파란색은 영어로?', opts: ['red', 'blue', 'pink', 'brown'], a: 'blue', why: '파란색은 blue(블루)예요. 하늘은 blue!', speak: 'blue' },
    { id: 'e05', cat: 'english', q: '🍌 노란색은 영어로?', opts: ['yellow', 'purple', 'black', 'white'], a: 'yellow', why: '노란색은 yellow(옐로)예요.', speak: 'yellow' },
    { id: 'e06', cat: 'english', q: "'three'는 숫자 몇일까요?", opts: ['2', '3', '5', '7'], a: '3', why: 'one(1), two(2), three(3)! 셋은 three예요.', speak: 'one, two, three' },
    { id: 'e07', cat: 'english', q: "'five'는 숫자 몇일까요?", opts: ['4', '5', '6', '8'], a: '5', why: 'four(4), five(5), six(6). 다섯은 five예요.', speak: 'four, five, six' },
    { id: 'e08', cat: 'english', q: '🐶 강아지는 영어로?', opts: ['dog', 'cat', 'cow', 'pig'], a: 'dog', why: '강아지는 dog(도그)예요.', speak: 'dog' },
    { id: 'e09', cat: 'english', q: '🐱 고양이는 영어로?', opts: ['cat', 'dog', 'duck', 'bird'], a: 'cat', why: '고양이는 cat(캣)이에요.', speak: 'cat' },
    { id: 'e10', cat: 'english', q: '아침에 만나면 뭐라고 인사할까요?', opts: ['Good night', 'Good morning', 'Goodbye', 'Thank you'], a: 'Good morning', why: '아침 인사는 Good morning(굿 모닝)이에요.', speak: 'Good morning!' },
    { id: 'e11', cat: 'english', q: '고맙다고 말할 때는?', opts: ['Sorry', 'Thank you', 'Hello', 'Bye'], a: 'Thank you', why: '고마울 때는 Thank you(땡큐)라고 해요.', speak: 'Thank you!' },
    { id: 'e12', cat: 'english', q: '헤어질 때는 뭐라고 할까요?', opts: ['Hello', 'Goodbye', 'Good morning', 'Excuse me'], a: 'Goodbye', why: '헤어질 때는 Goodbye(굿바이)라고 해요.', speak: 'Goodbye!' },
    { id: 'e13', cat: 'english', q: '친구 이름을 물어볼 때는?', opts: ["How are you?", "What's your name?", 'Nice to meet you', 'See you later'], a: "What's your name?", why: '이름을 물을 때는 What\u2019s your name? 이라고 해요.', speak: "What's your name?" },
    { id: 'e14', cat: 'english', q: '가족 중 엄마는 영어로?', opts: ['dad', 'mom', 'sister', 'brother'], a: 'mom', why: '엄마는 mom(맘), 아빠는 dad(대드)예요.', speak: 'mom' },
    { id: 'e15', cat: 'english', q: '🍎 사과는 영어로?', opts: ['apple', 'banana', 'orange', 'grape'], a: 'apple', why: '사과는 apple(애플)이에요.', speak: 'apple' },
    { id: 'e16', cat: 'english', q: '💧 물은 영어로?', opts: ['milk', 'water', 'juice', 'bread'], a: 'water', why: '물은 water(워터)예요. 목마를 때 "I want water!"', speak: 'water' },
    { id: 'e17', cat: 'english', q: '기분이 아주 좋을 때 "I am ___." 에 들어갈 말은?', opts: ['sad', 'happy', 'angry', 'sleepy'], a: 'happy', why: 'happy는 기분이 좋다는 뜻이에요. I am happy = 나는 행복해요!', speak: 'I am happy.' },
    { id: 'e18', cat: 'english', q: "소문자 'a'와 모양이 같은 대문자는?", opts: ['A', 'B', 'E', 'Q'], a: 'A', why: '소문자 a의 짝꿍 대문자는 A예요.', speak: 'A, a' },

    /* ===== 🀄 한자 (20) ===== */
    { id: 'h01', cat: 'hanja', q: '一 이 뜻하는 것은?', opts: ['하나', '둘', '셋', '열'], a: '하나', why: '一(한 일)은 숫자 하나를 뜻해요. 선이 하나 그어진 모양이에요.' },
    { id: 'h02', cat: 'hanja', q: '二 이 뜻하는 것은?', opts: ['하나', '둘', '셋', '넷'], a: '둘', why: '二(두 이)는 선이 두 개, 그래서 둘이에요.' },
    { id: 'h03', cat: 'hanja', q: '三 이 뜻하는 것은?', opts: ['둘', '셋', '넷', '다섯'], a: '셋', why: '三(석 삼)은 선이 세 개, 셋이에요.' },
    { id: 'h04', cat: 'hanja', q: '五 이 뜻하는 것은?', opts: ['넷', '다섯', '여섯', '일곱'], a: '다섯', why: '五(다섯 오)는 다섯을 뜻해요.' },
    { id: 'h05', cat: 'hanja', q: '十 이 뜻하는 것은?', opts: ['다섯', '아홉', '열', '스물'], a: '열', why: '十(열 십)은 열을 뜻해요.' },
    { id: 'h06', cat: 'hanja', q: '日 이 뜻하는 것은?', opts: ['해', '달', '별', '구름'], a: '해', why: '日(날 일)은 해를 뜻해요. 해가 뜨는 낮을 그린 글자예요.' },
    { id: 'h07', cat: 'hanja', q: '月 이 뜻하는 것은?', opts: ['해', '달', '산', '물'], a: '달', why: '月(달 월)은 달이에요. 밤하늘의 달을 그린 글자예요.' },
    { id: 'h08', cat: 'hanja', q: '火 이 뜻하는 것은?', opts: ['물', '불', '나무', '바람'], a: '불', why: '火(불 화)는 불이에요. 타오르는 불꽃 모양이에요.' },
    { id: 'h09', cat: 'hanja', q: '水 이 뜻하는 것은?', opts: ['불', '물', '흙', '돌'], a: '물', why: '水(물 수)는 물이에요. 흐르는 물줄기 모양이에요.' },
    { id: 'h10', cat: 'hanja', q: '木 이 뜻하는 것은?', opts: ['나무', '풀', '꽃', '돌'], a: '나무', why: '木(나무 목)은 나무예요. 줄기와 가지가 뻗은 모양이에요.' },
    { id: 'h11', cat: 'hanja', q: '山 이 뜻하는 것은?', opts: ['산', '강', '바다', '들'], a: '산', why: '山(뫼 산)은 산이에요. 봉우리 세 개가 솟은 모양이에요.' },
    { id: 'h12', cat: 'hanja', q: '川 이 뜻하는 것은?', opts: ['산', '내(냇물)', '바다', '하늘'], a: '내(냇물)', why: '川(내 천)은 흐르는 냇물을 뜻해요. 물이 흐르는 모양이에요.' },
    { id: 'h13', cat: 'hanja', q: '人 이 뜻하는 것은?', opts: ['사람', '새', '집', '손'], a: '사람', why: '人(사람 인)은 사람이에요. 옆에서 본 사람 모양이에요.' },
    { id: 'h14', cat: 'hanja', q: '大 이 뜻하는 것은?', opts: ['작다', '크다', '많다', '적다'], a: '크다', why: '大(큰 대)는 크다는 뜻이에요. 팔을 활짝 벌린 사람 모양!' },
    { id: 'h15', cat: 'hanja', q: '小 이 뜻하는 것은?', opts: ['크다', '작다', '길다', '짧다'], a: '작다', why: '小(작을 소)는 작다는 뜻이에요.' },
    { id: 'h16', cat: 'hanja', q: '一 + 二 를 한자로 쓰면?', opts: ['二', '三', '十', '王'], a: '三', why: '하나(一)에 둘(二)을 더하면 셋, 한자로 三이에요.' },
    { id: 'h17', cat: 'hanja', q: '十 은 숫자 몇일까요?', opts: ['1', '5', '10', '100'], a: '10', why: '十은 열, 숫자 10이에요.' },
    { id: 'h18', cat: 'hanja', q: '上 이 뜻하는 것은?', opts: ['위', '아래', '가운데', '옆'], a: '위', why: '上(위 상)은 위를 뜻해요. 선 위에 표시가 있지요.' },
    { id: 'h19', cat: 'hanja', q: '下 이 뜻하는 것은?', opts: ['위', '아래', '왼쪽', '오른쪽'], a: '아래', why: '下(아래 하)는 아래를 뜻해요. 선 아래에 표시가 있어요.' },
    { id: 'h20', cat: 'hanja', q: '中 이 뜻하는 것은?', opts: ['가운데', '밖', '위', '아래'], a: '가운데', why: '中(가운데 중)은 가운데예요. 화살이 한가운데를 뚫는 모양!' },

    /* ===== 💕 예쁘게 말하기 & 상식 (18) ===== */
    { id: 'p01', cat: 'manners', q: '친구가 넘어졌어요. 어떻게 말할까요?', opts: ['"바보야, 왜 넘어져!"', '"괜찮아? 도와줄까?"', '"내가 먼저 갈게!"', '"재밌다!"'], a: '"괜찮아? 도와줄까?"', why: '친구가 다쳤을 땐 먼저 걱정해 주고 도와줘요. 그 한마디가 큰 힘이 돼요.' },
    { id: 'p02', cat: 'manners', q: '선물을 받았어요. 뭐라고 말할까요?', opts: ['"고마워요!"', '"내 거야!"', '"싫어!"', '"몰라!"'], a: '"고마워요!"', why: '고맙다고 말하면 준 사람도 기분이 좋아져요.' },
    { id: 'p03', cat: 'manners', q: '친구 장난감을 잠깐 빌리고 싶어요. 어떻게 할까요?', opts: ['그냥 가져간다', '"잠깐 빌려도 될까?"', '"내 거야!"', '몰래 가져간다'], a: '"잠깐 빌려도 될까?"', why: '빌릴 땐 먼저 물어보는 게 예의예요. 쓰고 나서는 "고마워!" 하고 돌려줘요.' },
    { id: 'p04', cat: 'manners', q: '길을 걷는데 모르는 사람이 계속 따라와요. 어떻게 할까요?', opts: ['큰 소리로 노래한다', '가게나 경찰서로 가서 어른에게 알린다', '숨바꼭질한다', '같이 간다'], a: '가게나 경찰서로 가서 어른에게 알린다', why: '아는 사람이 아니면 따라가지 말고, 사람이 많은 가게나 경찰서로 가서 꼭 어른에게 알려요.' },
    { id: 'p05', cat: 'manners', q: '횡단보도를 건널 때 올바른 행동은?', opts: ['빨간불일 때 빨리 건너요', '초록불일 때 손을 들고 건너요', '뛰어서 건너요', '눈을 감고 건너요'], a: '초록불일 때 손을 들고 건너요', why: '초록불이 되면 차가 멈춰요. 손을 들면 운전자가 우리를 잘 볼 수 있어요.' },
    { id: 'p06', cat: 'manners', q: '자동차를 탈 때 꼭 해야 하는 것은?', opts: ['창문을 활짝 열어요', '안전띠를 매요', '일어서서 놀아요', '운전을 해요'], a: '안전띠를 매요', why: '안전띠는 사고가 났을 때 우리 몸을 지켜 주는 고마운 띠예요.' },
    { id: 'p07', cat: 'manners', q: '밥을 먹기 전에 꼭 해야 하는 것은?', opts: ['손을 씻어요', 'TV를 켜요', '뛰어놀아요', '잠을 자요'], a: '손을 씻어요', why: '손에 있는 세균을 씻어야 배가 아프지 않아요. 비누로 20초 동안!' },
    { id: 'p08', cat: 'manners', q: '친구가 "안녕!" 하고 인사했어요. 나는 어떻게 할까요?', opts: ['모른 척해요', '나도 "안녕!" 하고 인사해요', '도망가요', '화를 내요'], a: '나도 "안녕!" 하고 인사해요', why: '인사는 나누면 나누는 사람 모두 기분이 좋아지는 마법이에요.' },
    { id: 'p09', cat: 'manners', q: '약속 시간에 늦을 것 같아요. 어떻게 할까요?', opts: ['그냥 안 가요', '미리 알려요', '거짓말해요', '늦어도 괜찮아요'], a: '미리 알려요', why: '늦을 것 같으면 미리 알려 주는 게 기다리는 사람을 배려하는 일이에요.' },
    { id: 'p10', cat: 'manners', q: '동생이 내 장난감을 빼앗았어요. 어떻게 할까요?', opts: ['때려요', '"돌려줘, 같이 놀자" 하고 말해요', '소리 질러요', '아무 말 없이 울어요'], a: '"돌려줘, 같이 놀자" 하고 말해요', why: '손으로 하지 않고 말로 하면 사이좋게 해결할 수 있어요.' },
    { id: 'p11', cat: 'manners', q: '강아지가 기분이 좋을 때 하는 행동은?', opts: ['꼬리를 흔들어요', '이빨을 보여요', '등을 돌려요', '숨을 숨겨요'], a: '꼬리를 흔들어요', why: '강아지가 꼬리를 살랑살랑 흔들면 "나 기분 좋아!"라는 뜻이에요.' },
    { id: 'p12', cat: 'manners', q: '무지개는 언제 볼 수 있을까요?', opts: ['밤에 달이 밝을 때', '비가 그친 뒤 햇살이 비칠 때', '눈이 올 때만', '겨울에만'], a: '비가 그친 뒤 햇살이 비칠 때', why: '하늘에 남은 물방울이 햇살을 받아 무지개가 만들어져요.' },
    { id: 'p13', cat: 'manners', q: '계절의 순서예요. 봄, 여름, 다음은 무엇일까요?', opts: ['겨울', '가을', '봄', '여름'], a: '가을', why: '봄 → 여름 → 가을 → 겨울 순서로 계절이 바뀌어요.' },
    { id: 'p14', cat: 'manners', q: '해는 어느 쪽으로 질까요?', opts: ['동쪽', '서쪽', '북쪽', '남쪽'], a: '서쪽', why: '해는 동쪽에서 떠서 하늘을 지나 서쪽으로 져요.' },
    { id: 'p15', cat: 'manners', q: '1년은 몇 달일까요?', opts: ['7달', '10달', '12달', '30달'], a: '12달', why: '1년은 1월부터 12월까지, 모두 12달이에요.' },
    { id: 'p16', cat: 'manners', q: '일주일은 며칠일까요?', opts: ['5일', '6일', '7일', '10일'], a: '7일', why: '월·화·수·목·금·토·일, 일주일은 7일이에요.' },
    { id: 'p17', cat: 'manners', q: '가위바위보에서 "보"를 이기는 것은?', opts: ['가위', '바위', '보', '모두'], a: '가위', why: '가위는 보를 이기고, 바위는 가위를, 보는 바위를 이겨요.' },
    { id: 'p18', cat: 'manners', q: '이를 안 닦으면 어떻게 될까요?', opts: ['키가 커져요', '충치가 생겨요', '머리카락이 자라요', '눈이 밝아져요'], a: '충치가 생겨요', why: '이에 붙은 음식물이 세균을 만들어 이를 썩게 해요. 아침저녁으로 꼭 닦아요!' },

    /* ===== 👑 전설의 보스 문제 (8) ===== */
    { id: 'b01', cat: 'math', q: '👑 8 + 7 = ?', opts: ['14', '15', '16', '17'], a: '15', why: '8에 2를 더해 10을 만들고, 남은 5를 더하면 15!', boss: true },
    { id: 'b02', cat: 'math', q: '👑 20 - 13 = ?', opts: ['6', '7', '8', '9'], a: '7', why: '20에서 10을 빼면 10, 거기서 3을 더 빼면 7이에요.', boss: true },
    { id: 'b03', cat: 'hanja', q: '👑 大 의 반대말 한자는?', opts: ['小', '中', '上', '人'], a: '小', why: '큰 대(大)의 반대는 작을 소(小)예요.', boss: true },
    { id: 'b04', cat: 'math', q: '👑 사탕 12개를 3명이 똑같이 나누면 한 명에 몇 개일까요?', opts: ['3개', '4개', '5개', '6개'], a: '4개', why: '12를 3으로 똑같이 나누면 4예요. 4개씩 세 명이면 12개!', boss: true },
    { id: 'b05', cat: 'math', q: '👑 긴바늘이 9, 짧은바늘이 6을 가리켜요. 몇 시 몇 분일까요?', opts: ['6시 45분', '9시 30분', '6시 9분', '9시 45분'], a: '6시 45분', why: '짧은바늘 6은 6시, 긴바늘 9는 45분. 그래서 6시 45분이에요.', boss: true },
    { id: 'b06', cat: 'manners', q: '👑 1월부터 3월까지는 모두 몇 달일까요?', opts: ['2달', '3달', '4달', '12달'], a: '3달', why: '1월, 2월, 3월! 모두 세 달이에요.', boss: true },
    { id: 'b07', cat: 'manners', q: '👑 물을 아주 차갑게 얼리면 어떻게 될까요?', opts: ['김이 돼요', '얼음이 돼요', '불이 돼요', '꽃이 돼요'], a: '얼음이 돼요', why: '물은 아주 차가워지면 얼음이 돼요. 겨울에 얼음이 언 것을 볼 수 있어요.', boss: true },
    { id: 'b08', cat: 'english', q: '👑 This is a ___. 🐱', opts: ['dog', 'cat', 'cow', 'duck'], a: 'cat', why: '고양이는 cat! This is a cat = 이것은 고양이예요.', speak: 'This is a cat.', boss: true }
  ];

  const BY_ID = {};
  QUESTIONS.forEach(q => { BY_ID[q.id] = q; });
  const PUPPY_BY_ID = {};
  PUPPIES.forEach(p => { PUPPY_BY_ID[p.id] = p; });

  global.DATA = { CATEGORIES, RARITY, PUPPIES, QUESTIONS, BY_ID, PUPPY_BY_ID };
})(window);
