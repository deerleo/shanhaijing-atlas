/* 山海经异兽图鉴 · 主逻辑 */
(function () {
  'use strict';

  const state = {
    beasts: [], groups: [], byId: {},
    view: 'atlas',           // atlas | mountains
    fNat: '全部', fCat: '全部', fJing: '全部', q: '',
    group: 0, mount: 0,
  };

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 数据加载 ----------
  async function load() {
    try {
      const [b, m] = await Promise.all([
        fetch('data/beasts.json').then(r => r.json()),
        fetch('data/mountains.json').then(r => r.json()),
      ]);
      state.beasts = b.beasts; state.groups = m.groups;
      state.beasts.forEach(x => state.byId[x.id] = x);
      $('#stats').textContent = `收录 ${b.meta.count} 条 · 山川 ${m.meta.mountain_count} · 五藏四海`;
      renderFilters(); renderGrid(); renderMountainPanel(); bind();
    } catch (e) {
      $('#grid').innerHTML = `<p class="load-err">数据加载失败：${esc(e.message)}</p>`;
      throw e;
    }
  }

  // ---------- 图鉴筛选 ----------
  const NATS = ['全部', '瑞', '吉', '凶', '平'];
  const CATS = ['全部', '兽', '鸟', '鱼', '蛇', '龙', '龟', '马', '虫', '神', '木', '草', '石'];
  const JINGS = ['全部', '南山经', '西山经', '北山经', '东山经', '中山经', '四海异览'];

  function chip(label, val, cur, kind) {
    const on = val === cur ? ' on' : '';
    return `<button class="chip${on}" data-kind="${kind}" data-val="${label}">${label}</button>`;
  }

  function renderFilters() {
    $('#nat-chips').innerHTML = NATS.map(n => chip(n, n, state.fNat, 'nat')).join('');
    $('#cat-chips').innerHTML = CATS.map(c => chip(c, c, state.fCat, 'cat')).join('');
    $('#jing-chips').innerHTML = JINGS.map(j => chip(j, j, state.fJing, 'jing')).join('');
  }

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return state.beasts.filter(b => {
      if (state.fNat !== '全部' && b.nat !== state.fNat) return false;
      if (state.fCat !== '全部' && b.cat !== state.fCat) return false;
      if (state.fJing !== '全部' && b.jing !== state.fJing) return false;
      if (q) {
        const hay = [b.name, b.py, b.desc, b.text, b.tr, (b.aka || []).join(' ')].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function natBadge(nat) {
    return `<span class="badge nat-${nat}">${nat}</span>`;
  }

  function fxChips(b, n) {
    if (!b.fx || !b.fx.length) return '';
    return `<div class="fx">${b.fx.slice(0, n || 2).map(f => `<span class="fx-chip">${esc(f)}</span>`).join('')}</div>`;
  }

  function renderGrid() {
    const list = filtered();
    $('#count').textContent = list.length ? `共 ${list.length} 条` : '';
    $('#grid').innerHTML = list.map(b => `
      <article class="card" data-kind="open" data-val="${b.id}" tabindex="0" role="button" aria-label="查看${esc(b.name)}">
        <div class="card-art">${window.SHJ_TOTEM(b, { size: 150 })}</div>
        <h3 class="card-name">${esc(b.name)}<span class="card-py">${esc(b.py)}</span></h3>
        <p class="card-desc">${esc(b.desc)}</p>
        <div class="card-foot"><span class="badge cat">${esc(b.cat)}</span>${natBadge(b.nat)}</div>
        ${fxChips(b, 1)}
      </article>`).join('')
      || `<p class="empty">未检索到条目，换个关键词试试。</p>`;
  }

  // ---------- 山川序列 ----------
  function renderMountainPanel() {
    const g = state.groups[state.group];
    const mountList = g.mounts;
    if (state.mount >= mountList.length) state.mount = 0;
    const m = mountList[state.mount];
    $('#group-chips').innerHTML = state.groups.map((gg, i) =>
      `<button class="chip${i === state.group ? ' on' : ''}" data-kind="group" data-val="${i}">${esc(gg.name.replace(/·.*$/, ''))}${gg.full ? '' : ' <i>节选</i>'}</button>`).join('');
    $('#mt-list').innerHTML = mountList.map((mm, i) => `
      <button class="mt-item${i === state.mount ? ' on' : ''}" data-kind="mt" data-val="${i}">
        <span class="mt-seq">${i + 1}</span><span class="mt-name">${esc(mm.name)}</span></button>`).join('');
    const beastCards = (m.beasts || []).map(id => {
      const b = state.byId[id]; if (!b) return '';
      return `<button class="mini-card" data-kind="open" data-val="${b.id}"><span class="mini-art">${window.SHJ_TOTEM(b, { size: 74, deco: false })}</span><span class="mini-name">${esc(b.name)}</span></button>`;
    }).join('');
    const plantChips = (m.plants || []).map(id => {
      const b = state.byId[id]; if (!b) return '';
      return `<button class="raw-chip" data-kind="open" data-val="${b.id}">${esc(b.name)} · ${esc(b.cat)}</button>`;
    }).join('');
    const mineralChips = (m.minerals || []).map(id => {
      const b = state.byId[id]; if (!b) return '';
      return `<button class="raw-chip" data-kind="open" data-val="${b.id}">${esc(b.name)} · ${esc(b.cat)}</button>`;
    }).join('');
    const rawChips = (m.raw || []).map(t => `<span class="raw-chip plain">${esc(t)}</span>`).join('');
    const idxLine = `<div class="mt-idx">第 ${state.mount + 1} / ${mountList.length} 山 · ${esc(g.full ? '完整序列' : '节选序列')}</div>`;
    $('#mt-panel').innerHTML = `
      <div class="mt-head">
        <span class="mt-step">${esc(m.step)}</span>
        <h2 class="mt-name-lg">${esc(m.name)}</h2>
        ${idxLine}
      </div>
      <blockquote class="mt-text">${esc(m.text)}</blockquote>
      ${m.note ? `<p class="mt-note">◈ ${esc(m.note)}</p>` : ''}
      ${beastCards ? `<div class="mt-sec"><h4>异兽神祇</h4><div class="mini-grid">${beastCards}</div></div>` : ''}
      ${plantChips ? `<div class="mt-sec"><h4>草木</h4><div class="raw-grid">${plantChips}</div></div>` : ''}
      ${mineralChips ? `<div class="mt-sec"><h4>金石</h4><div class="raw-grid">${mineralChips}</div></div>` : ''}
      ${rawChips ? `<div class="mt-sec"><h4>亦有</h4><div class="raw-grid">${rawChips}</div></div>` : ''}
      <div class="mt-nav">
        <button class="btn-nav" data-kind="nav" data-val="-1">← 上一山</button>
        <span class="mt-god">${esc(g.god || '')}</span>
        <button class="btn-nav" data-kind="nav" data-val="1">下一山 →</button>
      </div>`;
  }

  // ---------- 详情弹层 ----------
  function openDetail(id) {
    const b = state.byId[id]; if (!b) return;
    let related = '';
    for (const g of state.groups) {
      const m = g.mounts.find(mm => mm.id === b.mt);
      if (m) {
        const ids = (m.beasts || []).concat(m.plants || [], m.minerals || []).filter(x => x !== id);
        if (ids.length) related = `<div class="rel"><h4>同出${esc(m.name)}</h4><div class="raw-grid">${
          ids.map(x => { const rb = state.byId[x]; return rb ? `<button class="raw-chip" data-kind="open" data-val="${rb.id}">${esc(rb.name)}</button>` : ''; }).join('')
        }<button class="raw-chip" data-kind="goto-mt" data-val="${g.id}|${m.id}">⌲ 前往山川</button></div></div>`;
        break;
      }
    }
    $('#modal-body').innerHTML = `
      <div class="d-art">${window.SHJ_TOTEM(b, { size: 240 })}</div>
      <div class="d-main">
        <h2 class="d-name">${esc(b.name)}<span class="d-py">${esc(b.py)}</span></h2>
        <div class="d-badges"><span class="badge cat">${esc(b.cat)}</span>${natBadge(b.nat)}<span class="badge src">${esc(b.jing)} · ${esc(b.mt)}</span></div>
        ${fxChips(b, 4)}
        <blockquote class="d-text">「${esc(b.text)}」</blockquote>
        <p class="d-tr">${esc(b.tr)}</p>
        ${(b.aka && b.aka.length) ? `<p class="d-aka">别名 / 异文：${b.aka.map(a => esc(a)).join('　')}</p>` : ''}
        ${related}
      </div>`;
    $('#modal').classList.add('open');
    $('#modal-close').focus();
  }
  function closeDetail() { $('#modal').classList.remove('open'); }

  function gotoMountain(groupId, mtId) {
    const gi = state.groups.findIndex(g => g.id === groupId);
    if (gi < 0) return;
    const mi = state.groups[gi].mounts.findIndex(m => m.id === mtId);
    state.group = gi; state.mount = Math.max(0, mi);
    setView('mountains'); renderMountainPanel();
    closeDetail();
  }

  function setView(v) {
    state.view = v;
    $('#view-atlas').hidden = v !== 'atlas';
    $('#view-mountains').hidden = v !== 'mountains';
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.view === v));
  }

  // ---------- 事件 ----------
  function bind() {
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-kind]');
      if (!el) return;
      const k = el.dataset.kind, v = el.dataset.val;
      if (k === 'nat' || k === 'cat' || k === 'jing') {
        state[k === 'nat' ? 'fNat' : k === 'cat' ? 'fCat' : 'fJing'] = v;
        renderFilters(); renderGrid();
      } else if (k === 'tab') setView(el.dataset.view);
      else if (k === 'group') { state.group = +v; state.mount = 0; renderMountainPanel(); }
      else if (k === 'mt') { state.mount = +v; renderMountainPanel(); }
      else if (k === 'nav') {
        const n = state.mount + (+v);
        if (n < 0) { if (state.group > 0) { state.group--; state.mount = state.groups[state.group].mounts.length - 1; } }
        else if (n >= state.groups[state.group].mounts.length) { if (state.group < state.groups.length - 1) { state.group++; state.mount = 0; } }
        else state.mount = n;
        renderMountainPanel();
        $('#mt-panel').scrollIntoView({ block: 'nearest' });
      }
      else if (k === 'open') openDetail(v);
      else if (k === 'goto-mt') { const [g, m] = v.split('|'); gotoMountain(g, m); }
      else if (k === 'close') closeDetail();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeDetail();
      if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('card')) openDetail(e.target.dataset.id);
    });
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeDetail(); });
    $('#search').addEventListener('input', e => {
      state.q = e.target.value;
      if (state.q && state.view !== 'atlas') setView('atlas');
      renderGrid();
    });
  }

  load();
})();
