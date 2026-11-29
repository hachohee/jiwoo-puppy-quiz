/* 🐶 강아지 그림 생성기 — 모든 강아지는 손으로 만든 SVG 부품 조합으로 그려요 */
(function (global) {
  'use strict';

  let uidSeq = 0;

  const INK = '#4A3A34';
  const EYE = '#3B2A23';

  function shade(hex, amt) {
    // hex -> 조금 어둡게/밝게
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r + amt)));
    g = Math.max(0, Math.min(255, Math.round(g + amt)));
    b = Math.max(0, Math.min(255, Math.round(b + amt)));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- 귀 ---------- */
  function ears(kind, fur, inner, id) {
    const d = shade(fur, -18);
    switch (kind) {
      case 'point': // 쫑긋 삼각 귀 (시바, 진돗개, 포메, 스피츠)
        return `
          <path d="M70 62 Q56 26 50 8 Q66 6 84 44 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M68 56 Q60 32 57 20 Q67 20 78 47 Z" fill="${inner}"/>
          <path d="M130 62 Q144 26 150 8 Q134 6 116 44 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M132 56 Q140 32 143 20 Q133 20 122 47 Z" fill="${inner}"/>`;
      case 'bat': // 박쥐 귀 (치와와, 프렌치불독)
        return `
          <path d="M80 58 Q62 22 48 12 Q78 16 94 46 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M78 54 Q66 28 58 21 Q77 26 88 46 Z" fill="${inner}"/>
          <path d="M120 58 Q138 22 152 12 Q122 16 106 46 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M122 54 Q134 28 142 21 Q123 26 112 46 Z" fill="${inner}"/>`;
      case 'round': // 동글 귀 (비숑, 사모예드, 퍼그)
        return `
          <circle cx="58" cy="62" r="22" fill="${fur}" stroke="${d}" stroke-width="3"/>
          <circle cx="58" cy="64" r="11" fill="${inner}"/>
          <circle cx="142" cy="62" r="22" fill="${fur}" stroke="${d}" stroke-width="3"/>
          <circle cx="142" cy="64" r="11" fill="${inner}"/>`;
      case 'long': // 길게 축 처진 귀 (말티즈, 푸들, 시추, 닥스훈트, 코커)
        return `
          <path d="M62 62 Q30 76 30 118 Q30 146 52 148 Q68 148 68 122 L68 70 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M138 62 Q170 76 170 118 Q170 146 148 148 Q132 148 132 122 L132 70 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`;
      case 'drop': // 짧게 접힌 귀 (골든, 래브라도, 보더콜리, 비글)
        return `
          <path d="M60 66 Q34 78 36 108 Q38 130 56 130 Q70 130 70 108 L70 72 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M140 66 Q166 78 164 108 Q162 130 144 130 Q130 130 130 108 L130 72 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>`;
      case 'semiup': // 반쯤 선 귀 (허스키, 슈나우저, 요크셔)
        return `
          <path d="M72 60 Q50 28 44 14 Q62 14 84 48 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M70 54 Q56 30 54 24 Q64 26 76 48 Z" fill="${inner}"/>
          <path d="M128 60 Q150 28 156 14 Q138 14 116 48 Z" fill="${fur}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M130 54 Q144 30 146 24 Q136 26 124 48 Z" fill="${inner}"/>`;
      default:
        return '';
    }
  }

  /* ---------- 머리 모양 ---------- */
  function headShape(kind, fur, dark) {
    switch (kind) {
      case 'square':
        return `<rect x="56" y="44" width="88" height="92" rx="34" fill="${fur}" stroke="${dark}" stroke-width="3"/>`;
      case 'wide':
        return `<ellipse cx="100" cy="90" rx="52" ry="45" fill="${fur}" stroke="${dark}" stroke-width="3"/>`;
      case 'apple':
        return `<circle cx="100" cy="86" r="42" fill="${fur}" stroke="${dark}" stroke-width="3"/>`;
      case 'long':
        return `<ellipse cx="100" cy="86" rx="42" ry="46" fill="${fur}" stroke="${dark}" stroke-width="3"/>`;
      default: // round
        return `<circle cx="100" cy="86" r="46" fill="${fur}" stroke="${dark}" stroke-width="3"/>`;
    }
  }

  function clipShape(kind) {
    switch (kind) {
      case 'square':
        return `<rect x="56" y="44" width="88" height="92" rx="34"/>`;
      case 'wide':
        return `<ellipse cx="100" cy="90" rx="52" ry="45"/>`;
      case 'apple':
        return `<circle cx="100" cy="86" r="42"/>`;
      case 'long':
        return `<ellipse cx="100" cy="86" rx="42" ry="46"/>`;
      default:
        return `<circle cx="100" cy="86" r="46"/>`;
    }
  }

  /* ---------- 무늬 ---------- */
  function markings(m, fur, spot, pink) {
    switch (m) {
      case 'mask': // 허스키·프렌치불독식 위쪽 진한 무늬
        return `<path d="M50 88 q0 -52 50 -52 q50 0 50 52 l0 -10 q-14 10 -25 0 q-12 10 -25 0 q-13 10 -25 0 q-12 10 -25 0 Z" fill="${spot}"/>
                <path d="M50 60 q50 -34 100 0 l0 -8 q0 -46 -50 -46 q-50 0 -50 46 Z" fill="${spot}"/>`;
      case 'saddle': // 보더콜리식 이마 무늬
        return `<path d="M68 44 q32 26 64 0 l0 -6 q-32 -22 -64 0 Z" fill="${spot}"/>`;
      case 'eye': // 한쪽 눈 주위 반점
        return `<ellipse cx="80" cy="82" rx="22" ry="20" fill="${spot}"/>`;
      case 'spots':
        return `<circle cx="66" cy="58" r="9" fill="${spot}"/>
                <circle cx="126" cy="54" r="7" fill="${spot}"/>
                <circle cx="142" cy="80" r="8" fill="${spot}"/>
                <circle cx="74" cy="112" r="6" fill="${spot}"/>
                <circle cx="128" cy="112" r="7" fill="${spot}"/>
                <circle cx="100" cy="48" r="6" fill="${spot}"/>`;
      case 'tan': // 눈썹 점 + 볼의 살구색
        return `<ellipse cx="80" cy="66" rx="9" ry="6" fill="${spot}"/>
                <ellipse cx="120" cy="66" rx="9" ry="6" fill="${spot}"/>
                <ellipse cx="66" cy="102" rx="14" ry="12" fill="${spot}"/>
                <ellipse cx="134" cy="102" rx="14" ry="12" fill="${spot}"/>`;
      case 'cheek':
        return `<ellipse cx="100" cy="120" rx="34" ry="24" fill="${spot}" opacity=".55"/>`;
      default:
        return '';
    }
  }

  /* ---------- 얼굴 ---------- */
  function face(o) {
    const eyes = o.eyeStyle === 'sleepy'
      ? `<path d="M72 84 q10 8 20 0" stroke="${EYE}" stroke-width="5" fill="none" stroke-linecap="round"/>
         <path d="M108 84 q10 8 20 0" stroke="${EYE}" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : `<g class="eyes">
           <ellipse cx="80" cy="82" rx="9.5" ry="11.5" fill="${EYE}"/>
           <ellipse cx="120" cy="82" rx="9.5" ry="11.5" fill="${EYE}"/>
           <circle cx="83.4" cy="77.6" r="3.6" fill="#fff"/>
           <circle cx="123.4" cy="77.6" r="3.6" fill="#fff"/>
           <circle cx="77.6" cy="86" r="1.9" fill="#fff" opacity=".85"/>
           <circle cx="117.6" cy="86" r="1.9" fill="#fff" opacity=".85"/>
         </g>`;

    const brows = o.brows
      ? `<path d="M70 64 q10 -6 20 -1" stroke="${shade(o.fur, -60)}" stroke-width="4" fill="none" stroke-linecap="round"/>
         <path d="M110 63 q10 -5 20 1" stroke="${shade(o.fur, -60)}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : '';

    const muzzleY = o.head === 'long' ? 116 : 108;
    const muzzle = `<ellipse cx="100" cy="${muzzleY}" rx="${o.snout === 'wide' ? 32 : 26}" ry="${o.snout === 'wide' ? 22 : 18}" fill="${o.muzzle || '#fff'}"/>`;
    const noseY = muzzleY - 6;
    const nose = `<path d="M100 ${noseY - 1} C107.5 ${noseY - 1} 111.5 ${noseY + 4} 111.5 ${noseY + 8} C111.5 ${noseY + 14} 106 ${noseY + 19} 100 ${noseY + 21} C94 ${noseY + 19} 88.5 ${noseY + 14} 88.5 ${noseY + 8} C88.5 ${noseY + 4} 92.5 ${noseY - 1} 100 ${noseY - 1} Z" fill="${INK}"/>
                <ellipse cx="96" cy="${noseY + 4}" rx="3.2" ry="2.2" fill="#fff" opacity=".55"/>`;

    const mouthTop = noseY + 21;
    const mouth = `<path d="M100 ${mouthTop} l0 5" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
                   <path d="M100 ${mouthTop + 5} q-9 9 -17 1" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
                   <path d="M100 ${mouthTop + 5} q9 9 17 1" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    const tongue = o.tongue
      ? `<path d="M92 ${mouthTop + 9} q8 14 16 0 q-2 12 -8 12 q-6 0 -8 -12 Z" fill="#FF8FA3" stroke="#E76F88" stroke-width="2"/>`
      : '';

    const blush = `<ellipse cx="64" cy="102" rx="10" ry="6.5" fill="#FF9C86" opacity=".5"/>
                   <ellipse cx="136" cy="102" rx="10" ry="6.5" fill="#FF9C86" opacity=".5"/>`;

    return `${blush}${brows}${eyes}${muzzle}${nose}${mouth}${tongue}`;
  }

  /* ---------- 액세서리 ---------- */
  function accessory(acc, color) {
    switch (acc) {
      case 'crown':
        return `<path d="M74 40 L80 12 L92 26 L100 8 L108 26 L120 12 L126 40 Z" fill="#FFD75E" stroke="#D9A21B" stroke-width="3" stroke-linejoin="round"/>
                <rect x="74" y="38" width="52" height="9" rx="4" fill="#FFE89A" stroke="#D9A21B" stroke-width="3"/>
                <circle cx="100" cy="20" r="3.6" fill="#FF6F91"/>
                <circle cx="86" cy="33" r="3" fill="#7FD1FF"/>
                <circle cx="114" cy="33" r="3" fill="#7FD1FF"/>`;
      case 'bow':
        return `<g transform="translate(66 40) rotate(-16)">
                  <path d="M0 0 q-16 -12 -18 2 q-2 14 18 6 Z" fill="${color}" stroke="${shade(color, -35)}" stroke-width="2.5"/>
                  <path d="M0 0 q16 -12 18 2 q2 14 -18 6 Z" fill="${color}" stroke="${shade(color, -35)}" stroke-width="2.5"/>
                  <circle cx="0" cy="4" r="5" fill="${shade(color, 18)}" stroke="${shade(color, -35)}" stroke-width="2"/>
                </g>`;
      case 'flower':
        return `<g transform="translate(140 46)">
                  <circle cx="0" cy="-7" r="6" fill="#FFD1DC"/><circle cx="7" cy="0" r="6" fill="#FFD1DC"/>
                  <circle cx="0" cy="7" r="6" fill="#FFD1DC"/><circle cx="-7" cy="0" r="6" fill="#FFD1DC"/>
                  <circle cx="0" cy="0" r="4.5" fill="#FFE066"/>
                </g>`;
      case 'collar':
        return `<path d="M64 132 q36 24 72 0" stroke="${color}" stroke-width="10" fill="none" stroke-linecap="round"/>
                <circle cx="100" cy="149" r="8" fill="#FFD75E" stroke="#D9A21B" stroke-width="2.5"/>
                <circle cx="100" cy="147" r="2.6" fill="#D9A21B"/>`;
      case 'bandana':
        return `<path d="M66 140 L134 140 L100 172 Z" fill="${color}" stroke="${shade(color, -35)}" stroke-width="2.5" stroke-linejoin="round"/>`;
      case 'scarf':
        return `<path d="M62 136 q38 26 76 0 q-4 16 -38 16 q-34 0 -38 -16 Z" fill="${color}" stroke="${shade(color, -35)}" stroke-width="2.5"/>`;
      default:
        return '';
    }
  }

  /* ---------- 메인 ---------- */
  function pupSVG(p, opts) {
    opts = opts || {};
    const src = p.art;
    const sil = !!opts.silhouette;
    const a = sil
      ? Object.assign({}, src, {
          fur: '#E6D1C0', fur2: '#DCC5B2', earColor: '#E6D1C0', spot: '#D6BBA6',
          inner: '#D6BBA6', muzzle: '#E6D1C0', tongue: false, acc: null, rainbow: false, eyeStyle: 'normal'
        })
      : src;
    const uid = 'p' + (++uidSeq);
    const dark = sil ? '#D6BBA6' : shade(a.fur, -34);
    const fur2 = a.fur2 || shade(a.fur, -12);
    const bg = opts.plain ? 'none' : (p.bg || '#FFF1E6');
    const glow = p.rarity === 'legend' && !sil;

    const sparkles = glow
      ? `<g opacity=".95">
           <path d="M42 52 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#FFE066"/>
           <path d="M160 96 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#FFF3B0"/>
           <path d="M148 36 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#FFF3B0"/>
         </g>`
      : '';

    const tail = a.tail === 'curl'
      ? `<path d="M146 168 q30 -4 24 -28 q-4 -14 -18 -10" stroke="${a.fur}" stroke-width="13" fill="none" stroke-linecap="round"/>
         <path d="M146 168 q30 -4 24 -28" stroke="${shade(a.fur, -12)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`
      : '';

    const collarOnBody = a.acc === 'collar' || a.acc === 'bandana' || a.acc === 'scarf';

    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="pup-svg" role="img" aria-label="${p.name}">
      <defs>
        <clipPath id="hc-${uid}">${clipShape(a.head)}</clipPath>
        <radialGradient id="bg-${uid}" cx="50%" cy="42%" r="70%">
          <stop offset="0%" stop-color="${shade(bg, 12)}"/><stop offset="100%" stop-color="${bg}"/>
        </radialGradient>
        <linearGradient id="rb-${uid}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FF9CB1"/><stop offset="25%" stop-color="#FFD75E"/>
          <stop offset="50%" stop-color="#9EE3C6"/><stop offset="75%" stop-color="#7FC2F2"/>
          <stop offset="100%" stop-color="#C4A7F5"/>
        </linearGradient>
      </defs>
      ${bg !== 'none' ? `<circle cx="100" cy="104" r="94" fill="url(#bg-${uid})"/>` : ''}
      ${glow ? `<circle cx="100" cy="104" r="92" fill="none" stroke="#FFD75E" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" opacity=".9"/>` : ''}
      ${sparkles}
      ${tail}
      <ellipse cx="100" cy="184" rx="56" ry="36" fill="${a.fur}" stroke="${dark}" stroke-width="2.5" stroke-opacity=".45"/>
      <ellipse cx="100" cy="190" rx="34" ry="26" fill="${fur2}" opacity=".9"/>
      ${a.bodySpots ? `<g fill="${a.spot || dark}">
        <circle cx="68" cy="172" r="7"/><circle cx="122" cy="168" r="5.5"/>
        <circle cx="138" cy="186" r="6.5"/><circle cx="62" cy="192" r="5"/>
        <circle cx="104" cy="196" r="6"/></g>` : ''}
      <ellipse cx="74" cy="198" rx="17" ry="12" fill="${fur2}" stroke="${dark}" stroke-width="2" stroke-opacity=".35"/>
      <ellipse cx="126" cy="198" rx="17" ry="12" fill="${fur2}" stroke="${dark}" stroke-width="2" stroke-opacity=".35"/>
      ${ears(a.ear, a.earColor || a.fur, a.inner || '#FFC2D1')}
      ${a.topknot ? `<g stroke="${dark}" stroke-width="3">
        <circle cx="86" cy="44" r="15" fill="${a.fur}"/>
        <circle cx="114" cy="44" r="15" fill="${a.fur}"/>
        <circle cx="100" cy="32" r="17" fill="${a.fur}"/>
      </g>` : ''}
      ${headShape(a.head, a.fur, dark)}
      <g clip-path="url(#hc-${uid})">
        ${markings(a.mark, a.fur, a.spot || dark, a.inner)}
        ${a.blaze ? `<path d="M100 40 q15 26 0 54 q-15 -28 0 -54 Z" fill="#FFFFFF" opacity=".95"/>` : ''}
        ${a.rainbow ? `<path d="M46 74 q54 -52 108 0 l0 -26 q-54 -46 -108 0 Z" fill="url(#rb-${uid})" opacity=".95"/>` : ''}
      </g>
      ${sil ? '' : `<ellipse cx="100" cy="132" rx="34" ry="9" fill="${dark}" opacity=".10"/>`}
      ${sil || !a.beard ? '' : `<path d="M78 120 q22 30 44 0 q-4 34 -22 34 q-18 0 -22 -34 Z" fill="${a.beardColor || '#F4F1EC'}" stroke="${dark}" stroke-width="2" stroke-opacity=".35"/>`}
      ${sil ? '' : face(a)}
      ${collarOnBody ? accessory(a.acc, a.accColor || '#FF9C86') : ''}
      ${!collarOnBody && a.acc ? accessory(a.acc, a.accColor || '#FF9C86') : ''}
      ${sil ? `<text x="100" y="104" text-anchor="middle" font-size="44" font-weight="800" fill="#C4A894" font-family="system-ui,sans-serif">?</text>` : ''}
    </svg>`;
  }

  /* 실루엣(아직 못 만난 강아지) */
  function pupSilhouette() {
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="pup-svg" aria-hidden="true">
      <circle cx="100" cy="104" r="94" fill="#F3E7DD"/>
      <circle cx="70" cy="128" r="13" fill="#E4D3C6"/><circle cx="86" cy="140" r="13" fill="#E4D3C6"/>
      <circle cx="118" cy="142" r="13" fill="#E4D3C6"/><circle cx="134" cy="128" r="13" fill="#E4D3C6"/>
      <ellipse cx="100" cy="184" rx="56" ry="36" fill="#DFCABB"/>
      <circle cx="58" cy="62" r="22" fill="#DFCABB"/><circle cx="142" cy="62" r="22" fill="#DFCABB"/>
      <circle cx="100" cy="86" r="46" fill="#DFCABB"/>
      <text x="100" y="100" text-anchor="middle" font-size="46" font-weight="800" fill="#C4A894" font-family="system-ui,sans-serif">?</text>
    </svg>`;
  }

  global.PupArt = { pupSVG, pupSilhouette };
})(window);
