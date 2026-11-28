/* 山海经异兽图鉴 · 图腾生成器
 * 拓片岩画风：鎏金线描，按 cls 选形，按 feats 加饰，按 id 播撒确定性随机变化。 */
(function () {
  'use strict';

  // 确定性伪随机（同一条目每次渲染一致）
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  const G = 'var(--gold)';          // 鎏金线色
  const S = 'var(--gold-dim)';      // 次级线色
  const SW = 2.1;                   // 主线宽
  const sw2 = 1.4;                  // 饰线宽

  function rndFor(id) {
    const r = mulberry32(hashStr(id || 'shj'));
    return { r, a: (min, max) => min + r() * (max - min), pick: arr => arr[Math.floor(r() * arr.length)] };
  }

  // ---- 基元 ----
  function body(x, y, w, h) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" />`; }
  function legs(pts) { return pts.map(p => `<path d="M${p[0]},${p[1]} L${p[2]},${p[3]}" />`).join(''); }
  function horn(x, y, flip) {
    const d = flip ? -1 : 1;
    return `<path d="M${x},${y} q${10 * d},${-16} ${20 * d},${-4}" class="orn"/>`;
  }
  function wings(x, y, n) {
    let s = '';
    for (let i = 0; i < (n || 2); i++) {
      const off = i * 9;
      s += `<path d="M${x - 18},${y + off} q18,${-20 + i * 6} 38,${-6 + i * 6}" class="orn"/>`;
    }
    return s;
  }
  function tails(x, y, n, len) {
    let s = '';
    for (let i = 0; i < (n || 1); i++) {
      const off = i * 7 - ((n - 1) * 3.5);
      s += `<path d="M${x},${y} q${-(len || 22)},${off} ${-(len || 22) + 6},${off * 2 - 10}" class="orn"/>`;
    }
    return s;
  }
  function face(x, y) { // 人面刻痕
    return `<circle cx="${x - 3.4}" cy="${y - 2}" r="1.1" class="dot"/><circle cx="${x + 3.4}" cy="${y - 2}" r="1.1" class="dot"/><path d="M${x - 3},${y + 2.6} q3,2.4 6,0" class="orn"/>`;
  }
  function eyeBack(x, y) {
    return `<circle cx="${x}" cy="${y}" r="4.4" class="orn"/><circle cx="${x}" cy="${y}" r="1.4" class="dot"/>`;
  }
  function head(x, y, f) {
    f = f || {};
    let s = `<circle cx="${x}" cy="${y}" r="8"/>`;
    const st = f.earStyle || 'round';
    if (st === 'point') s += `<path d="M${x - 7},${y - 5} l-3,-8 l7,2 M${x + 7},${y - 5} l3,-8 l-7,2" class="orn"/>`;
    else s += `<circle cx="${x - 7}" cy="${y - 6}" r="2.6" class="orn"/><circle cx="${x + 7}" cy="${y - 6}" r="2.6" class="orn"/>`;
    if (f.ears === 'white') s += `<circle cx="${x - 7}" cy="${y - 6}" r="3.2" class="halo"/><circle cx="${x + 7}" cy="${y - 6}" r="3.2" class="halo"/>`;
    if (f.ears === 'four') s += `<circle cx="${x - 8}" cy="${y - 4}" r="2.4" class="orn"/><circle cx="${x + 8}" cy="${y - 4}" r="2.4" class="orn"/><circle cx="${x - 7}" cy="${y + 5}" r="2.4" class="orn"/><circle cx="${x + 7}" cy="${y + 5}" r="2.4" class="orn"/>`;
    if (f.face === 'human') s += face(x, y - 1);
    if (f.horns) s += horn(x - 5, y - 7) + horn(x + 5, y - 7, true);
    if (f.head === 'white') s += `<circle cx="${x}" cy="${y - 5}" r="3" class="halo"/>`;
    if (f.snout) s += `<path d="M${x + 7},${y + 2} l9,1 l-8,4" class="orn"/>`;
    return s;
  }
  function stripes(x1, x2, y, n) {
    let s = '';
    for (let i = 0; i < (n || 3); i++) {
      const x = x1 + (i + 1) * (x2 - x1) / ((n || 3) + 1);
      s += `<path d="M${x},${y} q2.4,6 0,11" class="orn"/>`;
    }
    return s;
  }
  function ringDeco(cx, cy, r, seedA) { // 外圈星点
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" class="halo"/>`;
    const n = 3 + Math.floor(seedA * 4);
    for (let i = 0; i < n; i++) {
      const ang = seedA * 6.283 + i * 6.283 / n;
      const x = cx + Math.cos(ang) * (r + 5), y = cy + Math.sin(ang) * (r + 5);
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="0.9" class="dot"/>`;
    }
    return s;
  }

  // ---- 形库 ----
  // 四足兽通用侧影：脚落地、颈头上扬、耳尾齐备
  function quadShape(f, o) {
    f = f || {};
    const c = Object.assign({ bodyW: 52, bodyH: 18, legH: 20, tailLen: 22, earStyle: 'round' }, o || {});
    const x = 30, by = 82, ty = by - c.legH - c.bodyH, bx2 = x + c.bodyW;
    let s = body(x, ty, c.bodyW, c.bodyH)
      + legs([[x + 8, by - c.legH, x + 6, by], [x + 20, by - c.legH + 2, x + 19, by],
              [bx2 - 18, by - c.legH + 2, bx2 - 19, by], [bx2 - 8, by - c.legH, bx2 - 6, by]]);
    const hx = bx2 + 5, hy = ty - 13;
    s += neck(bx2 - 4, ty + 5, hx - 3, hy + 5) + head(hx, hy, Object.assign({ earStyle: c.earStyle }, f));
    s += tails(x + 2, ty + c.bodyH - 6, f.tails || 1, c.tailLen);
    if (c.mane) s += `<path d="M${hx - 7},${hy - 6} q-3,-8 0,-13 M${hx - 2},${hy - 8} q-2,-9 1,-14 M${hx + 3},${hy - 8} q0,-9 3,-13" class="orn"/>`;
    if (f.stripes) s += stripes(x + 8, bx2 - 8, ty + 5, 4);
    if (f.eyeBack) s += eyeBack(x + c.bodyW / 2 + 4, ty + 4);
    if (f.wings) s += wings(x + 22, ty - 6, 2);
    return s;
  }
  const SHAPES = {
    // 兽：四足侧面
    quad(f, A) { return quadShape(f, {}); },
    bovid(f, A) { return quadShape(Object.assign({ horns: true }, f), { bodyW: 58, bodyH: 24, legH: 18 }); },
    horse(f, A) { return quadShape(f, { bodyW: 58, bodyH: 15, legH: 27, tailLen: 30, earStyle: 'point', mane: true, snout: true }); },
    dog(f, A) { return quadShape(f, { bodyW: 46, bodyH: 16, legH: 19, tailLen: 20, earStyle: 'point', snout: true }); },
    pig(f, A) { return quadShape(f, { bodyW: 52, bodyH: 24, legH: 13, tailLen: 16, earStyle: 'point', snout: true }); },
    feline(f, A) { return quadShape(Object.assign({ stripes: true }, f), { bodyW: 54, bodyH: 18, legH: 21, tailLen: 30, earStyle: 'point' }); },
    rodent(f, A) { return quadShape(f, { bodyW: 38, bodyH: 14, legH: 11, tailLen: 24 }); },
    ape(f, A) {
      const y = 54;
      return `<path d="M36,${y + 14} q0,${-22} 20,${-24} q18,${-2} 20,14" />` + body(36, y + 8, 38, 18)
        + `<path d="M94,${y - 8} q8,10 ${-2},22" />` + legs([[44, y + 26, 42, 82], [66, y + 26, 66, 82]])
        + head(80, y - 16, Object.assign({ ears: 'round' }, f)) + neck(76, y + 6, 80, y - 10)
        + `<path d="M36,${y + 12} q-14,4 ${-16},16" class="orn"/>`;
    },
    // 鸟
    bird(f, A) {
      const y = 56;
      return `<ellipse cx="60" cy="${y}" rx="26" ry="18"/>`
        + head(84, y - 14, Object.assign({}, f)) + `<path d="M92,${y - 14} l12,3 l-12,4" class="orn"/>`
        + wings(56, y - 6, f.wings ? 3 : 1) + `<path d="M34,${y + 2} l-14,4 M34,${y + 6} l-12,8" class="orn"/>`
        + `<path d="M54,${y + 18} l-2,16 M66,${y + 18} l2,16"/>`;
    },
    waterfowl(f, A) {
      const y = 58;
      return `<ellipse cx="58" cy="${y}" rx="27" ry="16"/>` + head(83, y - 13, f)
        + `<path d="M91,${y - 13} l11,2 l-11,4 z" class="orn"/>` + `<path d="M50,${y - 10} q14,${-6} 26,2" class="orn"/>`
        + `<path d="M52,${y + 16} l${-2},14 M64,${y + 16} l2,14"/>` + tails(31, y + 2, 1, 16);
    },
    owl(f, A) {
      const y = 52;
      return `<ellipse cx="60" cy="${y + 8}" rx="22" ry="24"/>` + `<circle cx="60" cy="${y - 18}" r="14"/>`
        + `<circle cx="${54}" cy="${y - 20}" r="2" class="dot"/><circle cx="${66}" cy="${y - 20}" r="2" class="dot"/>`
        + (f && f.face === 'human' ? face(60, y - 18) : '') + `<path d="M58,${y - 14} l3,5 l3,${-5}" class="orn"/>`
        + `<path d="M44,${y - 30} l-4,0 M76,${y - 30} l4,0" class="orn"/>` + `<path d="M52,${y + 32} l${-2},8 M68,${y + 32} l2,8"/>`;
    },
    phoenix(f, A) {
      const y = 54;
      let s = `<ellipse cx="58" cy="${y}" rx="22" ry="15"/>` + head(80, y - 13, f)
        + `<path d="M87,${y - 15} l10,2 l${-9},4 z" class="orn"/><path d="M80,${y - 21} l3,${-9} M85,${y - 19} l6,${-7}" class="orn"/>`
        + `<path d="M48,${y - 8} q${-14},${-14} ${-30},${-8} M48,${y - 2} q${-16},${-6} ${-30},4" class="orn"/>`;
      for (let i = 0; i < 3; i++) s += `<path d="M38,${y + 6} q${-18},${4 + i * 5} ${-30},${14 + i * 6}" class="orn"/>`;
      return s + `<path d="M54,${y + 15} l${-2},14 M66,${y + 15} l2,14"/>`;
    },
    birdface(f, A) {
      const y = 56;
      return `<ellipse cx="58" cy="${y}" rx="24" ry="17"/>` + head(58, y - 24, Object.assign({ face: 'human' }, f))
        + wings(52, y - 4, 1) + `<path d="M50,${y + 17} l${-2},15 M68,${y + 17} l2,15"/>` + tails(34, y + 4, 1, 18);
    },
    // 鱼
    fish(f, A) {
      const y = 56;
      let s = `<path d="M26,${y} q26,-18 52,-6 l22,-9 l-7,15 l7,15 l-22,-9 q-26,12 -52,-6"/>`;
      s += `<circle cx="36" cy="${y - 4}" r="1.6" class="dot"/><path d="M46,${y - 12} q6,-6 14,-4 M46,${y + 12} q6,6 14,4" class="orn"/>`;
      if (f && f.wings) s += wings(58, y - 14, 1);
      if (f && f.legs) s += legs([[48, y + 12, 47, y + 24], [62, y + 10, 62, y + 22]]);
      return s;
    },
    fishbird(f, A) {
      const y = 60;
      let s = `<path d="M30,${y} q24,-16 48,-6 l18,-8 l-6,13 l6,13 l-18,8 q-24,10 -48,-12"/>`;
      s += `<circle cx="38" cy="${y - 4}" r="1.6" class="dot"/>` + wings(56, y - 16, 2);
      return s;
    },
    fishface(f, A) {
      const y = 56;
      return `<path d="M26,${y} q26,-18 52,-6 l22,-9 l-7,15 l7,15 l-22,-9 q-26,12 -52,-6"/>` + face(40, y - 5);
    },
    fishsnake(f, A) {
      const y = 58;
      return `<path d="M40,${y} q26,-16 48,-4 l20,-8 l-6,12 l6,12 l-20,-8 q-22,12 -48,-4"/>` + `<circle cx="36" cy="${y - 2}" r="6"/>`;
    },
    turtlefish(f, A) {
      const y = 58;
      return `<ellipse cx="56" cy="${y}" rx="26" ry="14"/>` + `<path d="M42,${y} q14,-10 30,0" class="orn"/>` + `<circle cx="30" cy="${y - 4}" r="5"/>`
        + legs([[40, y + 12, 39, y + 22], [72, y + 10, 72, y + 22]]);
    },
    octo(f, A) {
      const y = 50;
      let s = `<circle cx="58" cy="${y}" r="13"/>` + `<circle cx="${53}" cy="${y - 4}" r="1.6" class="dot"/><circle cx="${63}" cy="${y - 4}" r="1.6" class="dot"/>`;
      for (let i = 0; i < 5; i++) s += `<path d="M${46 + i * 6},${y + 10} q${-2 + i * 2},${14} ${-6 + i * 5},22" class="orn"/>`;
      return s;
    },
    // 蛇
    snake(f, A) {
      let s = `<path d="M24,74 q18,${-34} 36,${-14} q16,18 30,${-10} q8,${-14} 16,${-16}"/>` + `<circle cx="106" cy="44" r="8"/>`;
      s += `<path d="M112,44 l9,2 l${-9},3" class="orn"/>` + `<circle cx="${107}" cy="42" r="1.3" class="dot"/>`;
      if (f && f.wings) s += wings(52, 52, 2);
      if (f && f.legs) s += legs([[48, 68, 45, 80], [70, 52, 74, 62]]);
      if (f && f.bodies === 2) s += `<path d="M60,60 q22,${-6} 34,10" class="orn"/>`;
      return s;
    },
    serpent(f, A) {
      let s = `<path d="M20,78 q10,${-28} 28,${-26} q20,2 20,16 q0,14 ${-16},16 q20,4 30,${-6} M92,70 q18,${-2} 22,${-16}"/>`;
      return s + `<circle cx="104" cy="42" r="9"/>` + (f && f.horns ? horn(100, 35) + horn(108, 35, true) : '');
    },
    dragon(f, A) {
      let s = `<path d="M16,80 q6,${-24} 24,${-24} q22,0 22,14 q0,12 ${-14},14 M62,84 q24,4 34,${-8} M96,76 q14,${-4} 16,${-18}"/>`;
      s += `<circle cx="104" cy="50" r="10"/>` + horn(99, 42) + horn(109, 42, true)
        + legs([[40, 56, 36, 68], [58, 64, 56, 76]]);
      if (f && f.wings) s += wings(66, 60, 2);
      return s;
    },
    turtle(f, A) {
      const y = 58;
      let s = `<ellipse cx="60" cy="${y}" rx="30" ry="18"/>` + `<path d="M44,${y} q16,${-14} 32,0 M48,${y + 6} q12,${-8} 24,0" class="orn"/>`
        + `<circle cx="24" cy="${y - 4}" r="7"/>` + (f && f.legs === 3 ? '' : '') + tails(90, y + 8, 1, 14);
      s += legs([[40, y + 14, 38, y + 26], [56, y + 16, 55, y + 28], [74, y + 14, 72, y + 26], (f && f.legs === 3) ? [88, y + 10, 86, y + 22] : [88, y + 12, 86, y + 24]]);
      return s;
    },
    // 神
    god(f, A) {
      const y = 30;
      let s = `<circle cx="60" cy="${y}" r="11"/>` + face(60, y - 1)
        + `<path d="M60,${y + 11} L60,${y + 44}" />` + `<path d="M60,${y + 18} L44,${y + 30} M60,${y + 18} L76,${y + 30}"/>`
        + `<path d="M60,${y + 44} L48,${y + 66} M60,${y + 44} L72,${y + 66}"/>`;
      if (f && f.tail === 'leopard') s += `<path d="M64,${y + 50} q16,6 18,18" class="orn"/>`;
      if (f && f.tail === 'tiger') s += `<path d="M64,${y + 48} q14,8 16,20 M67,${y + 52} l5,2 M69,${y + 58} l5,1" class="orn"/>`;
      return s;
    },
    godwarrior(f, A) { // 刑天：无首，乳为目脐为口
      let s = `<path d="M46,26 h28 v40 q0,6 -6,6 h-16 q-6,0 -6,-6 z"/>`
        + `<circle cx="54" cy="36" r="2.6" class="dot"/><circle cx="66" cy="36" r="2.6" class="dot"/>`
        + `<path d="M56,52 q4,4 8,0" class="orn"/>`
        + `<path d="M46,34 L30,44 M74,34 L94,42"/>` + `<path d="M94,42 l${-8},${-8} M94,42 l10,${-4} M94,42 l2,10" class="orn"/>`
        + `<path d="M52,72 L46,92 M68,72 L74,92"/>`;
      return s;
    },
    godbeast(f, A) { // 虎身人面（陆吾/马腹/窫窳类神）
      return quadShape(Object.assign({ face: 'human' }, f), { bodyW: 56, bodyH: 20, legH: 20, tailLen: 24 });
    },
    horsegod(f, A) { // 马身人面（英招/孰湖）
      return quadShape(Object.assign({ face: 'human' }, f), { bodyW: 58, bodyH: 15, legH: 26, tailLen: 30, earStyle: 'point', snout: false, wings: true, mane: false });
    },
    godbird(f, A) {
      const y = 52;
      return `<ellipse cx="58" cy="${y + 8}" rx="24" ry="16"/>` + head(56, y - 16, Object.assign({ face: 'human' }, f))
        + wings(52, y - 4, 1) + `<path d="M46,${y + 24} l${-2},12 M70,${y + 24} l2,12"/>` + tails(34, y + 8, 1, 18);
    },
    goddragon(f, A) {
      let s = SHAPES.dragon(Object.assign({}, f), A);
      s += face(104, 50);
      return s;
    },
    godserpent(f, A) { // 人面蛇身（烛龙/相柳/延维/于儿）
      let s = `<path d="M92,72 q-4,16 -24,16 q-24,0 -24,-16 q0,-14 16,-14 q13,0 13,11 q0,9 -10,9 q-7,0 -7,-6"/>`
        + `<path d="M92,72 q16,-2 16,-14 q0,-12 -16,-12"/>`;
      // 人面头
      s += `<circle cx="100" cy="42" r="13"/>`;
      if (f && f.eyes === 'mythic') { // 直目正乘
        s += `<path d="M96,38 v8 M104,38 v8" />` + `<path d="M97,50 q3,2 6,0" class="orn"/>`;
      } else {
        s += face(100, 41);
      }
      if (f && f.heads === 9) for (let i = 0; i < 4; i++) s += `<circle cx="${76 - i * 13}" cy="${26 + (i % 2) * 9}" r="5" class="orn"/>`;
      if (f && f.heads === 2) s += `<circle cx="76" cy="34" r="9"/>` + face(76, 32);
      return s;
    },
    godinsect(f, A) {
      let s = `<circle cx="56" cy="40" r="12"/>` + face(56, 38) + `<ellipse cx="58" cy="66" rx="14" ry="16"/>`
        + `<path d="M48,52 L34,46 M68,52 L82,46" class="orn"/>` + `<path d="M52,82 L50,92 M64,82 L66,92"/>` + wings(50, 54, 2);
      return s;
    },
    blob(f, A) { // 帝江：黄囊六足四翼
      let s = `<ellipse cx="60" cy="56" rx="30" ry="22"/>`;
      for (let i = 0; i < 3; i++) s += legs([[42 + i * 12, 72, 40 + i * 12, 86]]);
      for (let i = 0; i < 2; i++) s += wings(58, 34 + i * 10, 1);
      s += `<path d="M50,52 q10,8 20,0" class="orn"/>`;
      return s;
    },
    insect(f, A) {
      let s = `<ellipse cx="60" cy="62" rx="13" ry="18"/>` + `<circle cx="60" cy="38" r="9"/>`
        + `<path d="M55,32 l-6,-7 M65,32 l6,-7" class="orn"/>` + wings(52, 52, 1)
        + `<path d="M60,80 q0,6 0,10" class="orn"/>`;
      return s;
    },
    // 草木石
    tree(f, A) {
      const sway = A.a(-6, 6) | 0;
      let s = `<path d="M60,88 L60,42" />` + `<path d="M60,60 q${-16},${-4} ${-22},${-16} M60,52 q14,${-6} 20,${-18}" />`;
      s += `<circle cx="60" cy="34" r="18" class="halo"/><circle cx="46" cy="40" r="9" class="orn"/><circle cx="74" cy="38" r="10" class="orn"/>`;
      s += `<circle cx="${60 + sway}" cy="26" r="2.2" class="dot"/>`;
      return s;
    },
    herb(f, A) {
      let s = `<path d="M60,88 L60,46 M60,66 q${-14},${-6} ${-18},-${-18} M60,60 q12,${-8} 16,${-20}" />`;
      s = `<path d="M60,88 L60,46 M60,66 q-14,-6 -18,-16 M60,60 q12,-8 16,-18"/>`;
      s += `<circle cx="60" cy="40" r="4" class="orn"/><circle cx="${41}" cy="46" r="2.4" class="dot"/><circle cx="${79}" cy="38" r="2.4" class="dot"/>`;
      return s;
    },
    gem(f, A) {
      let s = `<path d="M60,22 L84,50 L60,88 L36,50 Z" />` + `<path d="M60,22 L60,88 M36,50 L84,50" class="orn"/>`
        + `<path d="M48,36 L72,64 M72,36 L48,64" class="halo"/>` + `<circle cx="60" cy="50" r="3" class="dot"/>`;
      return s;
    },
    stone(f, A) {
      let s = `<path d="M34,74 q-6,${-18} 10,${-26} q14,${-8} 28,${-2} q16,6 14,22 q${-2},8 -12,10 q${-22},4 -40,${-4}"/>`;
      s = `<path d="M34,74 q-6,-18 10,-26 q14,-8 28,-2 q16,6 14,22 q-2,8 -12,10 q-22,4 -40,-4"/>`;
      s += `<path d="M44,56 q8,${-4} 16,2 M56,64 q8,2 14,${-2}" class="orn"/>`;
      return s;
    },
  };
  function neck(x1, y1, x2, y2) { return `<path d="M${x1},${y1} L${x2},${y2}" class="orn"/>`; }

  const CAT_FALLBACK = { 兽: 'quad', 鸟: 'bird', 鱼: 'fish', 蛇: 'snake', 龙: 'dragon', 龟: 'turtle', 马: 'horse', 虫: 'insect', 神: 'god', 人: 'god', 木: 'tree', 草: 'herb', 石: 'stone' };

  /**
   * 渲染异兽图腾 SVG
   * @param beast 条目对象 {id,name,cls,feats,cat}
   * @param opts {size, deco(是否外圈装饰)}
   */
  function totem(beast, opts) {
    opts = opts || {};
    const A = rndFor(beast.id);
    const f = beast.feats || {};
    const key = SHAPES[beast.cls] ? beast.cls : (CAT_FALLBACK[beast.cat] || 'quad');
    const inner = SHAPES[key](f, A);
    const rot = A.a(-5, 5).toFixed(1);
    const deco = opts.deco === false ? '' : ringDeco(60, 52, 40, A.r());
    const size = opts.size || 120;
    return `<svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size * 100 / 120)}" class="totem" role="img" aria-label="${beast.name}图腾">`
      + `<g transform="rotate(${rot} 60 50)">`
      + `<g fill="none" stroke="${G}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`
      + `</g>${deco}</svg>`;
  }

  window.SHJ_TOTEM = totem;
})();
