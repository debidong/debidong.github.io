// Interactive diagrams, vector Lightbox, and dual-theme Mermaid loader
// for /posts/from-graph-theory-to-leiden/
(function () {
  function typesetMath(rootEl) {
    const target = rootEl || document.querySelector('.prose');
    if (target && typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(target, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'svg', 'annotation'],
        ignoredClasses: ['katex'],
        throwOnError: false,
      });
    }
  }

  typesetMath();

  // ===========================================================================
  // 1. Fig 2: Vector-to-Graph Threshold Builder
  // ===========================================================================
  const w1Nodes = [
    { id: 1, x: 68,  y: 52,  lx: 68,  ly: 23,  label: '#1 Redis池耗尽',  group: 'a' },
    { id: 2, x: 68,  y: 234, lx: 68,  ly: 268, label: '#2 Redis取连超时', group: 'a' },
    { id: 3, x: 174, y: 143, lx: 182, ly: 114, label: '#3 Redis拒连',    group: 'a' },
    { id: 4, x: 280, y: 102, lx: 280, ly: 73,  label: '#4 下单慢(中间点)', group: 'mid' },
    { id: 5, x: 386, y: 143, lx: 378, ly: 114, label: '#5 网关上游504',  group: 'b' },
    { id: 6, x: 492, y: 52,  lx: 492, ly: 23,  label: '#6 Nginx 502',    group: 'b' },
    { id: 7, x: 492, y: 234, lx: 492, ly: 268, label: '#7 网关转发超时', group: 'b' },
  ];

  const w1Pairs = [
    { u: 1, v: 6, sim: 0.45, kind: 'noise',  t: 0.34 },
    { u: 2, v: 7, sim: 0.48, kind: 'noise',  t: 0.50 },
    { u: 3, v: 5, sim: 0.52, kind: 'noise',  t: 0.50 },
    { u: 2, v: 5, sim: 0.46, kind: 'noise',  t: 0.44 },
    { u: 3, v: 7, sim: 0.49, kind: 'noise',  t: 0.56 },
    { u: 1, v: 4, sim: 0.60, kind: 'weak',   t: 0.52 },
    { u: 4, v: 6, sim: 0.62, kind: 'weak',   t: 0.48 },
    { u: 3, v: 4, sim: 0.68, kind: 'bridge', t: 0.54 },
    { u: 4, v: 5, sim: 0.74, kind: 'bridge', t: 0.46 },
    { u: 1, v: 2, sim: 0.88, kind: 'core',   t: 0.50 },
    { u: 1, v: 3, sim: 0.85, kind: 'core',   t: 0.46 },
    { u: 2, v: 3, sim: 0.84, kind: 'core',   t: 0.46 },
    { u: 5, v: 6, sim: 0.87, kind: 'core',   t: 0.54 },
    { u: 5, v: 7, sim: 0.86, kind: 'core',   t: 0.54 },
    { u: 6, v: 7, sim: 0.83, kind: 'core',   t: 0.50 },
  ];

  const tauSlider = document.getElementById('tau-slider');
  const tauVal = document.getElementById('tau-val');
  const w1Svg = document.getElementById('w1-svg');
  const w1Caption = document.getElementById('w1-caption');

  function renderWidget1() {
    if (!tauSlider || !w1Svg || !w1Caption) return;
    const tau = parseFloat(tauSlider.value);
    tauVal.textContent = tau.toFixed(2);
    const activeEdges = w1Pairs.filter((e) => e.sim >= tau);
    const byId = Object.fromEntries(w1Nodes.map((n) => [n.id, n]));

    let linesHtml = '';
    let badgesHtml = '';
    for (const e of activeEdges) {
      const a = byId[e.u];
      const b = byId[e.v];
      const isNoise = e.kind === 'noise';
      const stroke = isNoise ? 'var(--faint)' : e.kind === 'core' ? 'var(--accent)' : 'var(--muted)';
      const width = isNoise ? 1.2 : 1.4 + (e.sim - 0.55) * 4.5;
      const dash = isNoise ? 'stroke-dasharray="3 3"' : '';
      linesHtml += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${width.toFixed(1)}" ${dash} />`;

      const mx = a.x + (b.x - a.x) * e.t;
      const my = a.y + (b.y - a.y) * e.t;
      const textCol = e.kind === 'core' ? 'var(--ink)' : isNoise ? 'var(--faint)' : 'var(--muted)';
      badgesHtml += `<rect x="${(mx - 14.5).toFixed(1)}" y="${(my - 7.5).toFixed(1)}" width="29" height="14.5" rx="2" fill="var(--paper)" stroke="var(--line)" />`;
      badgesHtml += `<text x="${mx.toFixed(1)}" y="${(my + 3.2).toFixed(1)}" text-anchor="middle" font-size="9.5" font-family="var(--font-mono)" fill="${textCol}">${e.sim.toFixed(2)}</text>`;
    }

    let nodesHtml = '';
    for (const n of w1Nodes) {
      const isB = n.group === 'b';
      const isMid = n.group === 'mid';
      const fill = isB ? 'var(--accent-tint)' : 'var(--paper-2)';
      const stroke = isB ? 'var(--accent)' : isMid ? 'var(--muted)' : 'var(--ink)';
      const dash = isMid ? 'stroke-dasharray="3 2"' : '';
      if (isB) {
        nodesHtml += `<circle cx="${n.x}" cy="${n.y}" r="17" fill="var(--paper)" />`;
      }
      nodesHtml += `<circle cx="${n.x}" cy="${n.y}" r="17" fill="${fill}" stroke="${stroke}" stroke-width="1.8" ${dash} />`;
      nodesHtml += `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="11" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">#${n.id}</text>`;
      nodesHtml += `<text x="${n.lx}" y="${n.ly}" text-anchor="middle" font-size="10.2" fill="var(--muted)" stroke="var(--paper)" stroke-width="3.5" paint-order="stroke">${n.label}</text>`;
    }
    w1Svg.innerHTML = linesHtml + badgesHtml + nodesHtml;

    if (tau <= 0.53) {
      w1Caption.innerHTML = `图 2：当前保留 <code>${activeEdges.length}</code> 条边。阈值偏低时，图中保留了多条 $0.45 \\sim 0.52$ 的通用词弱相似虚线，左侧的 Redis 故障与右侧的网关 502 故障因此连成一片。`;
    } else if (tau <= 0.76) {
      w1Caption.innerHTML = `图 2：当前保留 <code>${activeEdges.length}</code> 条边。背景弱连线已被滤除，左侧 <code>#1,#2,#3</code> 与右侧 <code>#5,#6,#7</code> 各自形成三角形结构，中间节点 <code>#4</code> 同时与两侧相连。`;
    } else {
      w1Caption.innerHTML = `图 2：当前仅剩 <code>${activeEdges.length}</code> 条边。阈值提高到 $${tau.toFixed(2)}$ 后，原本属于同一根因的 <code>#2-#3</code>（$0.84$）与 <code>#6-#7</code>（$0.83$）也被切断，同类故障开始被拆散。`;
    }
    typesetMath(w1Caption);
  }
  if (tauSlider) {
    tauSlider.addEventListener('input', renderWidget1);
    renderWidget1();
  }

  // ===========================================================================
  // 2. Fig 4: RB vs CPM & Gamma Move Calculator
  // ===========================================================================
  let w2Objective = 'rb';
  const btnRb = document.getElementById('mode-rb');
  const btnCpm = document.getElementById('mode-cpm');
  const gammaSlider = document.getElementById('gamma-slider');
  const gammaVal = document.getElementById('gamma-val');
  const hubToggle = document.getElementById('hub-toggle');
  const w2Tbody = document.getElementById('w2-tbody');
  const w2Caption = document.getElementById('w2-caption');

  function renderWidget2() {
    if (!gammaSlider || !w2Tbody || !w2Caption) return;
    const gamma = parseFloat(gammaSlider.value);
    gammaVal.textContent = gamma.toFixed(2);
    const isHub = hubToggle.checked;

    const wLeft = 0.68, wRight = 0.74;
    const s4 = 1, sLeft = 3, sRight = 3;
    const kLeft = 5.82, kRight = 5.86;
    const k4 = isHub ? 5.42 : 1.42;
    const twoM = isHub ? 21.10 : 13.10;

    const baseLeft = w2Objective === 'cpm' ? gamma * s4 * sLeft : (gamma * k4 * kLeft) / twoM;
    const baseRight = w2Objective === 'cpm' ? gamma * s4 * sRight : (gamma * k4 * kRight) / twoM;

    const netLeft = wLeft - baseLeft;
    const netRight = wRight - baseRight;
    const netAlone = 0.0;

    let winner = 'alone';
    if (netRight > netAlone + 1e-9 && netRight >= netLeft) winner = 'right';
    else if (netLeft > netAlone + 1e-9 && netLeft > netRight) winner = 'left';

    const rows = [
      { key: 'right', name: '并入网关组（$n_B = 3$）', expr: `$${wRight.toFixed(2)} - ${baseRight.toFixed(2)}$`, val: netRight },
      { key: 'left',  name: '并入 Redis 组（$n_B = 3$）', expr: `$${wLeft.toFixed(2)} - ${baseLeft.toFixed(2)}$`, val: netLeft },
      { key: 'alone', name: '保持独立成组（偶发故障）', expr: `$0.00 - 0.00$`, val: netAlone },
    ];

    w2Tbody.innerHTML = rows
      .map((r) => {
        const fmtVal = Math.abs(r.val) < 1e-9 ? '0.00' : (r.val > 0 ? `+${r.val.toFixed(2)}` : r.val.toFixed(2));
        return `<tr class="${r.key === winner ? 'is-win' : ''}">
          <td>${r.name}</td>
          <td>${r.expr}</td>
          <td>$${fmtVal}$</td>
        </tr>`;
      })
      .join('');
    typesetMath(w2Tbody);

    if (w2Objective === 'rb') {
      if (isHub) {
        w2Caption.innerHTML = `图 4：勾选宽泛报错后，<code>#4</code> 的度数从 $1.42$ 升至 $5.42$，RB 基准值随之升至 $${baseRight.toFixed(2)}$，净增益 $\\Delta Q = ${netRight.toFixed(2)}$，阻止它并入网关组。切到 CPM 模型可以看到，CPM 仅按节点个数 $n$ 计算基准值，勾选前后基准值不变。`;
      } else if (winner === 'right') {
        w2Caption.innerHTML = `图 4：当前 $\\gamma = ${gamma.toFixed(2)}$ 下，<code>#4</code> 与网关组的实际连线（$0.74$）高于随机期望基准值（$${baseRight.toFixed(2)}$），并入网关组净增益最高。将 $\\gamma$ 调至 $1.20$ 以上可观察它何时保持独立。`;
      } else {
        w2Caption.innerHTML = `图 4：当 $\\gamma = ${gamma.toFixed(2)}$ 时，基准值升至 $${baseRight.toFixed(2)}$，$0.74$ 的连线权重低于基准值，保持独立成组（$\\Delta Q = 0.00$）最优。`;
      }
    } else {
      w2Caption.innerHTML = `图 4：CPM 模型下目标组有 $3$ 个节点，基准值固定为 $3\\gamma = ${(3 * gamma).toFixed(2)}$。仅当 $\\gamma \\le 0.24$ 时并入网关组，$\\gamma \\ge 0.25$ 时保持独立。`;
    }
    typesetMath(w2Caption);
  }

  if (btnRb && btnCpm && gammaSlider && hubToggle) {
    btnRb.addEventListener('click', () => {
      w2Objective = 'rb';
      btnRb.classList.add('active');
      btnCpm.classList.remove('active');
      gammaSlider.value = '1.00';
      renderWidget2();
    });
    btnCpm.addEventListener('click', () => {
      w2Objective = 'cpm';
      btnCpm.classList.add('active');
      btnRb.classList.remove('active');
      gammaSlider.value = '0.22';
      renderWidget2();
    });
    gammaSlider.addEventListener('input', renderWidget2);
    hubToggle.addEventListener('change', renderWidget2);
    renderWidget2();
  }

  // ===========================================================================
  // 3. Minimalist Full-Execution Step Diagrams: Fig 7 (Louvain) & Fig 9 (Leiden)
  // ===========================================================================
  const basePos = {
    A1: { x: 162, y: 74 },
    A2: { x: 68,  y: 74 },
    A3: { x: 162, y: 234 },
    A4: { x: 68,  y: 234 },
    B0: { x: 266, y: 154 },
    C1: { x: 386, y: 88 },
    C2: { x: 484, y: 88 },
    C3: { x: 386, y: 220 },
    C4: { x: 484, y: 220 },
  };

  function escXml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function haloText(x, y, txt, col = 'var(--muted)', size = 9.8, weight = '400') {
    return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" font-family="var(--font-mono)" fill="${col}" stroke="var(--paper)" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${escXml(txt)}</text>`;
  }

  function svgStageBar(leftTag, rightTag) {
    return `
      <text x="40" y="18" text-anchor="start" font-size="9.6" font-family="var(--font-mono)" fill="var(--muted)">${escXml(leftTag)}</text>
      <text x="520" y="18" text-anchor="end" font-size="9.6" font-family="var(--font-mono)" fill="var(--faint)">${escXml(rightTag)}</text>
    `;
  }

  function drawSingletonRings(ids) {
    return ids
      .map((id) => {
        const p = basePos[id];
        return `<circle cx="${p.x}" cy="${p.y}" r="22" fill="none" stroke="var(--line)" stroke-width="1.1" stroke-dasharray="3 2" />`;
      })
      .join('');
  }

  function drawBaseEdges(highlightNode) {
    const edges = [
      ['A1', 'A2', '0.68', 'var(--ink)', 1.7],
      ['A3', 'A4', '0.68', 'var(--ink)', 1.7],
      ['A1', 'B0', '0.92', 'var(--muted)', 1.5],
      ['A3', 'B0', '0.92', 'var(--muted)', 1.5],
      ['A4', 'B0', '0.22', 'var(--faint)', 1.1],
      ['B0', 'C1', '0.78', 'var(--accent)', 1.4],
      ['B0', 'C2', '0.78', 'var(--accent)', 1.4],
      ['B0', 'C3', '0.78', 'var(--accent)', 1.4],
      ['B0', 'C4', '0.78', 'var(--accent)', 1.4],
      ['C1', 'C2', '0.95', 'var(--accent)', 1.7],
      ['C3', 'C4', '0.95', 'var(--accent)', 1.7],
      ['C1', 'C3', '0.95', 'var(--accent)', 1.7],
      ['C2', 'C4', '0.95', 'var(--accent)', 1.7],
      ['C1', 'C4', '0.95', 'var(--accent)', 1.3],
      ['C2', 'C3', '0.95', 'var(--accent)', 1.3],
    ];
    let s = '';
    for (const [u, v, w, col, sw] of edges) {
      const pu = basePos[u];
      const pv = basePos[v];
      const active = highlightNode && (u === highlightNode || v === highlightNode);
      const op = highlightNode ? (active ? 0.95 : 0.22) : 0.55;
      const dash = w === '0.22' ? 'stroke-dasharray="3 3"' : '';
      s += `<line x1="${pu.x}" y1="${pu.y}" x2="${pv.x}" y2="${pv.y}" stroke="${col}" stroke-width="${active ? sw + 0.5 : sw}" stroke-opacity="${op}" ${dash} />`;
    }
    const labels = [
      [115, 61, '0.68'],
      [115, 251, '0.68'],
      [214, 104, '0.92'],
      [214, 208, '0.92'],
      [204, 181, '0.22'],
      [324, 114, '0.78×4'],
      [435, 76, '0.95'],
    ];
    for (const [lx, ly, txt] of labels) {
      s += haloText(lx, ly, txt, 'var(--muted)', 9.5);
    }
    return s;
  }

  function draw9Nodes(styles, ringNode, clickableIds = []) {
    const map = {
      a:     { fill: 'var(--paper-2)',     stroke: 'var(--ink)' },
      b:     { fill: 'var(--accent-tint)', stroke: 'var(--accent)' },
      plain: { fill: 'var(--paper)',       stroke: 'var(--faint)' },
    };
    const clickSet = new Set(clickableIds);
    let s = '';
    for (const [id, p] of Object.entries(basePos)) {
      const st = map[styles[id] || 'plain'];
      const isClick = clickSet.has(id);
      const isSelected = ringNode === id;
      let inner = '';
      if (isSelected) {
        inner += `<circle cx="${p.x}" cy="${p.y}" r="21.5" fill="none" stroke="var(--accent)" stroke-width="1.5" />`;
      }
      if (st.fill === 'var(--accent-tint)') {
        inner += `<circle cx="${p.x}" cy="${p.y}" r="16.5" fill="var(--paper)" />`;
      }
      inner += `<circle cx="${p.x}" cy="${p.y}" r="16.5" fill="${st.fill}" stroke="${isSelected ? 'var(--accent)' : st.stroke}" stroke-width="1.6" />`;
      inner += `<text x="${p.x}" y="${p.y + 3.8}" text-anchor="middle" font-size="10.8" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">${id}</text>`;
      if (isClick) {
        s += `<g data-node="${id}" role="button" aria-label="选择节点 ${id}">${inner}</g>`;
      } else {
        s += inner;
      }
    }
    return s;
  }

  const probeSpecs = {
    A1: { partner: 'A2', pair: 'A1,A2', wToB: '0.92', netToB: '-0.16' },
    A2: { partner: 'A1', pair: 'A1,A2', wToB: '0.00', netToB: '-1.08' },
    A3: { partner: 'A4', pair: 'A3,A4', wToB: '0.92', netToB: '-0.16' },
    A4: { partner: 'A3', pair: 'A3,A4', wToB: '0.22', netToB: '-0.86' },
  };

  function renderProbeSwitch(activeId) {
    return `<span class="inline-node-switch">${['A1', 'A2', 'A3', 'A4']
      .map((id) => `<button type="button" class="plain-btn ${activeId === id ? 'active' : ''}" data-probe="${id}">${id}</button>`)
      .join('')}</span>`;
  }

  function mountStepper(cfg) {
    const svgEl = document.getElementById(cfg.svgId);
    const titleEl = document.getElementById(cfg.titleId);
    const capEl = document.getElementById(cfg.captionId);
    const prevBtn = document.getElementById(cfg.prevId);
    const nextBtn = document.getElementById(cfg.nextId);
    if (!svgEl || !titleEl || !capEl || !prevBtn || !nextBtn) return;
    let idx = 0;
    let probe = 'A1';

    function render(nextIdx) {
      idx = Math.max(0, Math.min(cfg.steps.length - 1, nextIdx));
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === cfg.steps.length - 1;
      const st = cfg.steps[idx];
      titleEl.textContent = st.label;
      svgEl.innerHTML = st.svg(probe);
      capEl.innerHTML = st.caption(probe);
      typesetMath(capEl);
    }

    prevBtn.addEventListener('click', () => render(idx - 1));
    nextBtn.addEventListener('click', () => render(idx + 1));
    capEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-probe]');
      if (btn) {
        probe = btn.dataset.probe;
        render(idx);
      }
    });
    svgEl.addEventListener('click', (e) => {
      const g = e.target.closest('g[data-node]');
      if (g && idx === cfg.probeStepIdx) {
        e.stopPropagation();
        probe = g.dataset.node;
        render(idx);
      }
    });
    render(0);
  }

  const lvSteps = [
    {
      label: '01 / 12 · 初始化：9 个单点各自成组',
      caption: () =>
        '图 7：对应图 6「初始化」框。输入初始图 $G_0$，9 个节点各自独立成组，扫描顺序固定为 <code>A1 → A3 → A2 → A4 → C1..C4 → B0</code>。',
      svg: () => `
        ${svgStageBar('level = 0（G0）', '组数: 9 / 节点数: 9')}
        ${drawSingletonRings(['A1', 'A2', 'A3', 'A4', 'B0', 'C1', 'C2', 'C3', 'C4'])}
        ${drawBaseEdges(null)}
        ${draw9Nodes({}, null)}
      `,
    },
    {
      label: '02 / 12 · 第 1 轮扫描：A1 并入 {B0}',
      caption: () =>
        '图 7：考察 <code>A1</code>：留原组 $\\Delta Q = 0$；并入 <code>{A2}</code>（$n_B=1$）得 $0.68 - 0.20\\times 1 = +0.48$；并入 <code>{B0}</code>（$n_B=1$）得 $0.92 - 0.20\\times 1 = +0.72$。取最大值，<code>A1</code> 移入甲组 <code>{B0, A1}</code>（$n=2$）。',
      svg: () => `
        ${svgStageBar('level = 0 · 扫描轮次: 1', '当前组数: 8')}
        <polygon points="136,46 192,46 192,124 294,124 294,184 236,184 236,104 136,104" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        ${drawBaseEdges('A1')}
        ${draw9Nodes({ B0: 'a', A1: 'a' }, 'A1')}
      `,
    },
    {
      label: '03 / 12 · 第 1 轮扫描：A3 经 B0 入甲组',
      caption: () =>
        '图 7：考察下方磁盘故障 <code>A3</code>（与 <code>A1</code> 连线为 $0$）：并入 <code>{A4}</code> 得 $0.68 - 0.20 = +0.48$；并入甲组 <code>{B0, A1}</code>（$n_B=2$）得 $0.92 - 0.20\\times 2 = +0.52$。$+0.52 &gt; +0.48$，<code>A3</code> 也被吸纳进甲组（$n=3$）。',
      svg: () => `
        ${svgStageBar('level = 0 · 扫描轮次: 1', '当前组数: 7')}
        <polygon points="136,46 192,46 192,120 294,120 294,188 192,188 192,262 136,262" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        ${drawBaseEdges('A3')}
        ${draw9Nodes({ B0: 'a', A1: 'a', A3: 'a' }, 'A3')}
      `,
    },
    {
      label: '04 / 12 · 第 1 轮扫描：A2 跟进并入甲组',
      caption: () =>
        '图 7：考察 <code>A2</code>。它唯一相连的 <code>A1</code> 已在 $3$ 点甲组中：并入甲组的 $\\Delta Q = 0.68 - 0.20\\times 1\\times 3 = +0.08 &gt; 0$，因此 <code>A2</code> 并入甲组 <code>{B0, A1, A3, A2}</code>（$n=4$）。',
      svg: () => `
        ${svgStageBar('level = 0 · 扫描轮次: 1', '当前组数: 6')}
        <polygon points="40,44 192,44 192,120 294,120 294,188 192,188 192,262 136,262 136,104 40,104" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        ${drawBaseEdges('A2')}
        ${draw9Nodes({ B0: 'a', A1: 'a', A3: 'a', A2: 'a' }, 'A2')}
      `,
    },
    {
      label: '05 / 12 · 第 1 轮扫描：A4 跟进（5 点甲组）',
      caption: () =>
        '图 7：考察 <code>A4</code>。它连向甲组内 <code>A3</code>（$0.68$）与 <code>B0</code>（$0.22$），跨组边总重 $0.90$：并入 $4$ 点甲组的 $\\Delta Q = 0.90 - 0.20\\times 4 = +0.10 &gt; 0$。此时甲组共 $5$ 点，上下两对故障仅靠 <code>B0</code> 桥接。',
      svg: () => `
        ${svgStageBar('level = 0 · 扫描轮次: 1', '当前组数: 5')}
        <polygon points="40,42 192,42 192,118 296,118 296,190 192,190 192,266 40,266" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        ${drawBaseEdges('A4')}
        ${haloText(115, 157, '经 B0 桥接', 'var(--muted)', 9.6)}
        ${draw9Nodes({ B0: 'a', A1: 'a', A2: 'a', A3: 'a', A4: 'a' }, 'A4')}
      `,
    },
    {
      label: '06 / 12 · 第 1 轮扫描：C1..C4 聚成乙组',
      caption: () =>
        '图 7：依次扫描右侧四条网关故障：<code>C1</code> 并入 <code>{C2}</code>（$0.95 - 0.20 = +0.75$），<code>C2</code> 留在组内，<code>C3</code> 并入 <code>{C1,C2}</code>（$1.90 - 0.40 = +1.50$），<code>C4</code> 并入 <code>{C1,C2,C3}</code>（$2.85 - 0.60 = +2.25$），聚成 $4$ 点乙组。',
      svg: () => `
        ${svgStageBar('level = 0 · 扫描轮次: 1', '当前组数: 2')}
        <polygon points="40,42 192,42 192,118 296,118 296,190 192,190 192,266 40,266" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <rect x="356" y="56" width="160" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2" />
        ${drawBaseEdges('C4')}
        ${draw9Nodes({ B0: 'a', A1: 'a', A2: 'a', A3: 'a', A4: 'a', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, 'C4')}
      `,
    },
    {
      label: '07 / 12 · 第 1 轮扫描：B0 移入乙组致断连',
      caption: () =>
        '图 7：第 1 轮末尾考察桥节点 <code>B0</code>。脱离甲组其余 $4$ 点变化为 $-2.06 + 0.20\\times 4 = -1.26$，并入右侧 $4$ 点乙组变化为 $+3.12 - 0.20\\times 4 = +2.32$，净增益 $\\Delta Q = +1.06 &gt; 0$。<code>B0</code> 移入乙组后甲组上下断成两截；因本轮发生了移动，步骤 1 开启第 2 轮全图扫描。',
      svg: () => `
        ${svgStageBar('level = 0 · 扫描轮次: 1', '本轮移动: 8 次')}
        <rect x="40" y="42" width="152" height="224" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="48" y1="154" x2="184" y2="154" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2" />
        ${drawBaseEdges('B0')}
        ${haloText(116, 157, '跨块连线 = 0', 'var(--ink)', 9.6)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, 'B0')}
      `,
    },
    {
      label: '08 / 12 · 第 2 轮扫描：A1..A4 单点被困',
      caption: (probe) => {
        const sp = probeSpecs[probe];
        return `图 7：第 2 轮扫描甲组 — 切换节点 ${renderProbeSwitch(probe)}：<code>${probe}</code> 单独脱离甲组会失去与 <code>${sp.partner}</code> 的 $0.68$ 连线（省下基准 $0.60$），$\\Delta Q = -0.68 + 0.60 = -0.08 &lt; 0$；移入 5 点乙组为 $-0.08 + (${sp.wToB} - 1.00) = ${sp.netToB} &lt; 0$，4 点均不移动。`;
      },
      svg: (probe) => `
        ${svgStageBar('level = 0 · 扫描轮次: 2', '点击左侧节点可切换')}
        <rect x="40" y="42" width="152" height="224" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="48" y1="154" x2="184" y2="154" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2" />
        ${drawBaseEdges(probe)}
        ${haloText(116, 157, '单点脱离 ΔQ = -0.08', 'var(--ink)', 9.6)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, probe, ['A1', 'A2', 'A3', 'A4'])}
      `,
    },
    {
      label: '09 / 12 · 第 2 轮扫描：整轮 0 移动收敛',
      caption: () =>
        '图 7：第 2 轮继续扫描乙组 <code>C1..C4</code>（脱离变化 $-3.63 + 0.80 = -2.83 &lt; 0$）与 <code>B0</code>（迁回甲组 $-1.06 &lt; 0$），同样不动。整轮全图扫描 0 个节点移动，步骤 1 结束并进入图 6 的菱形判断。',
      svg: () => `
        ${svgStageBar('level = 0 · 扫描轮次: 2', '本轮移动: 0 次')}
        <rect x="40" y="42" width="152" height="224" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="48" y1="154" x2="184" y2="154" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2" />
        ${drawBaseEdges(null)}
        ${haloText(116, 157, '跨块连线 = 0', 'var(--muted)', 9.6)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, null)}
      `,
    },
    {
      label: '10 / 12 · 菱形判断为「是」→ 步骤 2 缩图',
      caption: () =>
        '图 7：<code>当前组数 (2) &lt; 当前图节点数 (9)</code> 成立，执行步骤 2 缩图：不检查连通性，把甲组 4 点压为 1 个大节点（两条 $0.68$ 内部边转为 $1.36$ 自环），乙组 5 点压为 1 个大节点（自环 $8.82$），跨簇边总重 $0.92+0.92+0.22 = 2.06$，生成新图 $G_1$。',
      svg: () => `
        ${svgStageBar('level = 1（G1）', '组数: 2 / 大节点数: 2')}
        <line x1="210" y1="156" x2="350" y2="156" stroke="var(--muted)" stroke-width="1.6" />
        ${haloText(280, 159, '2.06', 'var(--muted)', 10)}

        <path d="M 148 120 C 130 74, 210 74, 192 120" fill="none" stroke="var(--ink)" stroke-width="1.6" />
        ${haloText(170, 74, '自环 1.36', 'var(--muted)', 9.8)}

        <path d="M 368 120 C 350 74, 430 74, 412 120" fill="none" stroke="var(--accent)" stroke-width="1.6" />
        ${haloText(390, 74, '自环 8.82', 'var(--accent)', 9.8)}

        <circle cx="170" cy="156" r="40" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.7" stroke-dasharray="4 3" />
        <text x="170" y="160" text-anchor="middle" font-size="11.2" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">甲组 (n=4)</text>
        <text x="170" y="215" text-anchor="middle" font-size="10.2" fill="var(--muted)">A1,A2 + A3,A4</text>

        <circle cx="390" cy="156" r="40" fill="var(--paper)" />
        <circle cx="390" cy="156" r="40" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.7" />
        <text x="390" y="160" text-anchor="middle" font-size="11.2" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">乙组 (n=5)</text>
        <text x="390" y="215" text-anchor="middle" font-size="10.2" fill="var(--muted)">B0 + C1..C4</text>
      `,
    },
    {
      label: '11 / 12 · level = 1 扫描大节点（0 移动）',
      caption: () =>
        '图 7：回到步骤 1 在 $G_1$ 上遍历 2 个大节点。考察 <code>甲组 (n=4)</code> 并入 <code>乙组 (n=5)</code>：$\\Delta Q = 2.06 - 0.20 \\times 4 \\times 5 = -1.94 &lt; 0$；考察 <code>乙组</code> 同样不合并。本层整轮 0 移动。',
      svg: () => `
        ${svgStageBar('level = 1 · 扫描轮次: 1', '本轮移动: 0 次')}
        <line x1="210" y1="156" x2="350" y2="156" stroke="var(--muted)" stroke-width="1.8" />
        ${haloText(280, 159, '2.06（ΔQ = -1.94）', 'var(--ink)', 9.6)}

        <path d="M 148 120 C 130 74, 210 74, 192 120" fill="none" stroke="var(--ink)" stroke-width="1.6" />
        ${haloText(170, 74, '自环 1.36', 'var(--muted)', 9.8)}

        <path d="M 368 120 C 350 74, 430 74, 412 120" fill="none" stroke="var(--accent)" stroke-width="1.6" />
        ${haloText(390, 74, '自环 8.82', 'var(--accent)', 9.8)}

        <circle cx="170" cy="156" r="46" fill="none" stroke="var(--accent)" stroke-width="1.4" />
        <circle cx="170" cy="156" r="40" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.7" stroke-dasharray="4 3" />
        <text x="170" y="160" text-anchor="middle" font-size="11.2" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">甲组 (n=4)</text>
        <text x="170" y="218" text-anchor="middle" font-size="10.2" fill="var(--muted)">A1,A2 + A3,A4</text>

        <circle cx="390" cy="156" r="40" fill="var(--paper)" />
        <circle cx="390" cy="156" r="40" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.7" />
        <text x="390" y="160" text-anchor="middle" font-size="11.2" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">乙组 (n=5)</text>
        <text x="390" y="218" text-anchor="middle" font-size="10.2" fill="var(--muted)">B0 + C1..C4</text>
      `,
    },
    {
      label: '12 / 12 · 菱形判断为「否」→ 算法终止',
      caption: () =>
        '图 7：再次检查图 6 菱形判断：<code>当前组数 (2) &lt; 当前图 G1 节点数 (2)</code> 不成立（$2 = 2$，走「否」分支）。Louvain 终止并输出 2 个簇，数据库死锁 <code>(A1,A2)</code> 与磁盘空间满 <code>(A3,A4)</code> 被固化在同一组中。',
      svg: () => `
        ${svgStageBar('level = 1 · 已终止', '输出簇数: 2')}
        <line x1="210" y1="156" x2="350" y2="156" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="3 3" />
        ${haloText(280, 159, '2.06', 'var(--faint)', 9.8)}

        <path d="M 148 120 C 130 74, 210 74, 192 120" fill="none" stroke="var(--ink)" stroke-width="1.6" />
        ${haloText(170, 74, '自环 1.36', 'var(--muted)', 9.8)}

        <path d="M 368 120 C 350 74, 430 74, 412 120" fill="none" stroke="var(--accent)" stroke-width="1.6" />
        ${haloText(390, 74, '自环 8.82', 'var(--accent)', 9.8)}

        <circle cx="170" cy="156" r="40" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.7" stroke-dasharray="4 3" />
        <text x="170" y="160" text-anchor="middle" font-size="11.2" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">簇 1 (n=4)</text>
        <text x="170" y="215" text-anchor="middle" font-size="10.2" fill="var(--ink)">死锁 + 磁盘满（内部断连）</text>

        <circle cx="390" cy="156" r="40" fill="var(--paper)" />
        <circle cx="390" cy="156" r="40" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.7" />
        <text x="390" y="160" text-anchor="middle" font-size="11.2" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">簇 2 (n=5)</text>
        <text x="390" y="215" text-anchor="middle" font-size="10.2" fill="var(--muted)">网关超时 · B0 + C1..C4</text>
      `,
    },
  ];

  const ldSteps = [
    {
      label: '01 / 12 · 第 1 轮顶层重置与初始队列',
      caption: () =>
        '图 9：对应图 8「顶层重置」（第 1 轮）。9 个单点各自成组，按初始顺序装入待评估队列 <code>[A1, A3, A2, A4, C1, C2, C3, C4, B0]</code>。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 0', '队列: [A1, A3, A2, A4, C1..C4, B0]')}
        ${drawSingletonRings(['A1', 'A2', 'A3', 'A4', 'B0', 'C1', 'C2', 'C3', 'C4'])}
        ${drawBaseEdges(null)}
        ${draw9Nodes({}, null)}
      `,
    },
    {
      label: '02 / 12 · Phase 1：弹出 A1..A4 入甲组',
      caption: () =>
        '图 9：依次从队首弹出 <code>A1, A3, A2, A4</code>。各步单点 $\\Delta Q$ 与图 7 一致，4 点先后并入 <code>B0</code> 所在的 5 点甲组；它们的非甲组邻居原本就在队列后部等待，不会重复入队。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 0', '队列: [C1, C2, C3, C4, B0]')}
        <polygon points="40,42 192,42 192,118 296,118 296,190 192,190 192,266 40,266" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        ${drawBaseEdges('A4')}
        ${haloText(115, 157, '经 B0 桥接', 'var(--muted)', 9.6)}
        ${draw9Nodes({ B0: 'a', A1: 'a', A2: 'a', A3: 'a', A4: 'a' }, 'A4')}
      `,
    },
    {
      label: '03 / 12 · Phase 1：弹出 C1..C4 聚成乙组',
      caption: () =>
        '图 9：继续从队首弹出 <code>C1..C4</code> 聚成右侧 4 点乙组。它们唯一的非乙组邻居 <code>B0</code> 已位于队尾，此时队列仅剩 <code>[B0]</code>。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 0', '队列: [B0]')}
        <polygon points="40,42 192,42 192,118 296,118 296,190 192,190 192,266 40,266" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <rect x="356" y="56" width="160" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2" />
        ${drawBaseEdges('C4')}
        ${draw9Nodes({ B0: 'a', A1: 'a', A2: 'a', A3: 'a', A4: 'a', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, 'C4')}
      `,
    },
    {
      label: '04 / 12 · Phase 1：B0 移组触发局部入队',
      caption: () =>
        '图 9：弹出队首 <code>B0</code> 并移入乙组（$\\Delta Q = +1.06$），甲组内部随之断成两截。<strong>与 Louvain 开启第 2 轮全图 9 点扫描不同</strong>，Leiden 仅将 <code>B0</code> 邻居中不在乙组内的 <code>A1, A3, A4</code> 推回队尾（不与 <code>B0</code> 相连的 <code>A2</code> 及乙组内部节点均不入队）。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 0', '队列: [A1, A3, A4]')}
        <rect x="40" y="42" width="152" height="224" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="48" y1="154" x2="184" y2="154" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2" />
        ${drawBaseEdges('B0')}
        ${haloText(116, 157, '跨块连线 = 0', 'var(--ink)', 9.6)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, 'B0')}
      `,
    },
    {
      label: '05 / 12 · Phase 1：复查入队邻居后排空',
      caption: (probe) => {
        const sp = probeSpecs[probe];
        const note = probe === 'A2'
          ? '<code>A2</code> 未与 <code>B0</code> 相连，本就不在队列中；即便单独核算'
          : `从队列弹出 <code>${probe}</code> 复查`;
        return `图 9：切换查看 ${renderProbeSwitch(probe)} — ${note}，单点脱离甲组 $\\Delta Q = -0.08 &lt; 0$，移入乙组为 $${sp.netToB} &lt; 0$。3 个队内节点均不移动，不再推入新邻居，队列排空进入 Phase 2。`;
      },
      svg: (probe) => `
        ${svgStageBar('第 1 轮 · level = 0', '队列: [] · 点击左侧节点可切换')}
        <rect x="40" y="42" width="152" height="224" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="48" y1="154" x2="184" y2="154" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2" />
        ${drawBaseEdges(probe)}
        ${haloText(116, 157, '跨块连线 = 0', 'var(--muted)', 9.6)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, probe, ['A1', 'A2', 'A3', 'A4'])}
      `,
    },
    {
      label: '06 / 12 · Phase 2（上）：粗组内退回单点',
      caption: () =>
        '图 9：进入 Phase 2 组内连通复查。算法不直接按粗分组缩图，而是把甲组（4 点）与乙组（5 点）内部全部退回 9 个单点细分组，同时保留原粗分组虚线框作为合并边界（后续重聚禁止跨出各自外框）。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 0', '粗分组: 2 · 细分子组: 9')}
        <rect x="40" y="42" width="152" height="224" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.1" stroke-dasharray="4 3" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="none" stroke="var(--accent)" stroke-width="1.1" stroke-dasharray="4 3" />
        ${drawSingletonRings(['A1', 'A2', 'A3', 'A4', 'B0', 'C1', 'C2', 'C3', 'C4'])}
        ${drawBaseEdges(null)}
        ${draw9Nodes({}, null)}
      `,
    },
    {
      label: '07 / 12 · Phase 2（下）：围栏内按真边重聚',
      caption: () =>
        '图 9：在甲组外框内按真实连线重聚：<code>A1, A2</code> 合并为细分子组 甲1（$0.68 - 0.20 = +0.48 &gt; 0$），<code>A3, A4</code> 合并为细分子组 甲2（$+0.48 &gt; 0$）；甲1 与 甲2 之间连线为 $0$（$\\Delta Q = -0.80 &lt; 0$），自然保持拆开。乙组外框内 5 点重聚为细分子组 乙1。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 0', '粗分组: 2 · 细分子组: 3')}
        <rect x="34" y="38" width="164" height="232" rx="8" fill="none" stroke="var(--line)" stroke-width="1" stroke-dasharray="4 3" />
        <rect x="42" y="46" width="148" height="68" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.4" />
        <rect x="42" y="196" width="148" height="66" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.4" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3" />
        ${drawBaseEdges(null)}
        ${haloText(116, 105, '细分子组 甲1', 'var(--ink)', 9.6)}
        ${haloText(116, 209, '细分子组 甲2', 'var(--ink)', 9.6)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, null)}
      `,
    },
    {
      label: '08 / 12 · Phase 3：双层记忆缩为 3 大节点',
      caption: () =>
        '图 9：内层菱形 <code>细分子组数 (3) &lt; 当前图节点数 (9)</code> 成立，进入 Phase 3：按 3 个细分子组缩为 3 个各自内部连通的大节点 <code>甲1 (n=2)</code>、<code>甲2 (n=2)</code>、<code>乙1 (n=5)</code>，并在新图 $G_1$ 的初始时刻让 <code>甲1</code> 与 <code>甲2</code> 暂时沿用原粗组号「甲组」（左侧虚线框）。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 1（G1）', '大节点数: 3 · 初始组数: 2')}
        <rect x="112" y="36" width="112" height="236" rx="8" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="203" y1="94" x2="353" y2="148" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="3 3" />
        <line x1="203" y1="214" x2="353" y2="160" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="3 3" />
        ${haloText(280, 121, '0.92', 'var(--faint)', 9.5)}
        ${haloText(280, 189, '1.14', 'var(--faint)', 9.5)}

        <path d="M 150 63 C 137 37, 199 37, 186 63" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <path d="M 150 183 C 137 157, 199 157, 186 183" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <path d="M 370 119 C 352 73, 432 73, 414 119" fill="none" stroke="var(--accent)" stroke-width="1.6" />

        <circle cx="168" cy="94" r="35" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.6" />
        <text x="168" y="98" text-anchor="middle" font-size="10.8" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">甲1 (n=2)</text>
        ${haloText(168, 147, '暂共用粗组号：甲组', 'var(--ink)', 9.4)}

        <circle cx="168" cy="214" r="35" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.6" />
        <text x="168" y="218" text-anchor="middle" font-size="10.8" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">甲2 (n=2)</text>

        <circle cx="392" cy="154" r="39" fill="var(--paper)" />
        <circle cx="392" cy="154" r="39" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.7" />
        <text x="392" y="158" text-anchor="middle" font-size="11" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">乙1 (n=5)</text>
        <text x="392" y="210" text-anchor="middle" font-size="10" fill="var(--muted)">B0 + C1..C4</text>
      `,
    },
    {
      label: '09 / 12 · level = 1 · Phase 1：甲1 整块脱离',
      caption: () =>
        '图 9：回到内层 Phase 1（队列 <code>[甲1, 甲2, 乙1]</code>）。弹出 <code>甲1 (n=2)</code>：它与同粗组的 <code>甲2 (n=2)</code> 连线为 $0$，<strong>整块脱离原粗组独立成组</strong>可省去基准值，获得 $\\Delta Q = 0 + 0.20\\times 2\\times 2 = +0.80 &gt; 0$（并入 <code>乙1</code> 为 $0.92 - 2.00 = -1.08$，连带脱离总计 $-0.28 &lt; 0$），一步拆为独立组。随后弹出 <code>甲2</code>（并入 <code>乙1</code> 为 $1.14 - 2.00 = -0.86 &lt; 0$）与 <code>乙1</code> 均不动，队列排空。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 1（G1）', '队列: [] · 当前组数: 3')}
        <line x1="203" y1="94" x2="353" y2="148" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="3 3" />
        <line x1="203" y1="214" x2="353" y2="160" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="3 3" />
        ${haloText(280, 121, '0.92', 'var(--faint)', 9.5)}
        ${haloText(280, 189, '1.14', 'var(--faint)', 9.5)}

        <path d="M 150 63 C 137 37, 199 37, 186 63" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <path d="M 150 183 C 137 157, 199 157, 186 183" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <path d="M 370 119 C 352 73, 432 73, 414 119" fill="none" stroke="var(--accent)" stroke-width="1.6" />

        <circle cx="168" cy="94" r="40" fill="none" stroke="var(--accent)" stroke-width="1.4" />
        <circle cx="168" cy="94" r="35" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.6" />
        <text x="168" y="98" text-anchor="middle" font-size="10.8" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">甲1 (n=2)</text>
        <text x="168" y="144" text-anchor="middle" font-size="9.8" fill="var(--accent)">独立成组（+0.80）</text>

        <circle cx="168" cy="214" r="35" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.6" />
        <text x="168" y="218" text-anchor="middle" font-size="10.8" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">甲2 (n=2)</text>
        <text x="168" y="263" text-anchor="middle" font-size="9.8" fill="var(--muted)">磁盘满 · A3,A4</text>

        <circle cx="392" cy="154" r="39" fill="var(--paper)" />
        <circle cx="392" cy="154" r="39" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.7" />
        <text x="392" y="158" text-anchor="middle" font-size="11" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">乙1 (n=5)</text>
        <text x="392" y="210" text-anchor="middle" font-size="10" fill="var(--muted)">网关 · B0+C1..C4</text>
      `,
    },
    {
      label: '10 / 12 · level = 1 复查：已缩到底跳出内层',
      caption: () =>
        '图 9：在 $G_1$ 上执行 Phase 2，3 个大节点各自独占一组，复查后仍为 3 个细分子组。内层菱形 <code>细分子组数 (3) &lt; 当前图 G1 节点数 (3)</code> 不成立（$3 = 3$，走「否」分支），跳出内层缩图循环。',
      svg: () => `
        ${svgStageBar('第 1 轮 · level = 1（G1）', '细分子组: 3 / 大节点数: 3')}
        <line x1="203" y1="94" x2="353" y2="148" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="3 3" />
        <line x1="203" y1="214" x2="353" y2="160" stroke="var(--line)" stroke-width="1.3" stroke-dasharray="3 3" />
        ${haloText(280, 121, '0.92', 'var(--faint)', 9.5)}
        ${haloText(280, 189, '1.14', 'var(--faint)', 9.5)}

        <path d="M 150 63 C 137 37, 199 37, 186 63" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <path d="M 150 183 C 137 157, 199 157, 186 183" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <path d="M 370 119 C 352 73, 432 73, 414 119" fill="none" stroke="var(--accent)" stroke-width="1.6" />

        <circle cx="168" cy="94" r="35" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.6" />
        <text x="168" y="98" text-anchor="middle" font-size="10.8" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">组 1 (n=2)</text>
        <text x="168" y="143" text-anchor="middle" font-size="9.8" fill="var(--muted)">死锁 · A1,A2</text>

        <circle cx="168" cy="214" r="35" fill="var(--paper-2)" stroke="var(--ink)" stroke-width="1.6" />
        <text x="168" y="218" text-anchor="middle" font-size="10.8" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">组 2 (n=2)</text>
        <text x="168" y="263" text-anchor="middle" font-size="9.8" fill="var(--muted)">磁盘满 · A3,A4</text>

        <circle cx="392" cy="154" r="39" fill="var(--paper)" />
        <circle cx="392" cy="154" r="39" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.7" />
        <text x="392" y="158" text-anchor="middle" font-size="11" font-family="var(--font-mono)" font-weight="500" fill="var(--ink)">组 3 (n=5)</text>
        <text x="392" y="210" text-anchor="middle" font-size="10" fill="var(--muted)">网关 · B0+C1..C4</text>
      `,
    },
    {
      label: '11 / 12 · 外层回边：展开回单点图（第 2 轮）',
      caption: () =>
        '图 9：外层菱形 <code>已完成 2 轮顶层迭代？</code> 为「否」（刚完成第 1 轮），沿图 8 右侧回边回到「顶层重置」：把图结构展开回最初的 9 个单点图 $G_0$，继承第 1 轮得到的 3 组编号作为初始归属，将 9 个单点重新装入队列微调边界。',
      svg: () => `
        ${svgStageBar('第 2 轮 · level = 0（G0）', '队列: [A1..C4, B0] · 初始组数: 3')}
        <rect x="42" y="46" width="148" height="68" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.3" />
        <rect x="42" y="196" width="148" height="66" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.3" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3" />
        ${drawBaseEdges(null)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, null)}
      `,
    },
    {
      label: '12 / 12 · 第 2 轮核验无移动 → 终止输出',
      caption: () =>
        '图 9：第 2 轮 Phase 1 队列逐点复查边界单点（如 <code>A1</code> 移去组 3 为 $(-0.68+0.20)+(0.92-1.00) = -0.56 &lt; 0$，<code>B0</code> 移去组 2 为 $-1.58 &lt; 0$），9 点均不移动；经 Phase 2、Phase 3 缩为 3 个大节点到底后，外层判断 <code>已完成 2 轮 = 是</code>，输出 3 个内部连通且边界稳定的主题。',
      svg: () => `
        ${svgStageBar('第 2 轮 · 已终止', '输出簇数: 3')}
        <rect x="42" y="46" width="148" height="68" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <rect x="42" y="196" width="148" height="66" rx="6" fill="none" stroke="var(--ink)" stroke-width="1.5" />
        <rect x="236" y="56" width="280" height="196" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.5" />
        ${drawBaseEdges(null)}
        ${haloText(116, 105, '主题 1 · 数据库死锁', 'var(--ink)', 9.6)}
        ${haloText(116, 209, '主题 2 · 磁盘空间满', 'var(--ink)', 9.6)}
        ${haloText(384, 240, '主题 3 · 网关超时', 'var(--accent)', 9.6)}
        ${draw9Nodes({ A1: 'a', A2: 'a', A3: 'a', A4: 'a', B0: 'b', C1: 'b', C2: 'b', C3: 'b', C4: 'b' }, null)}
      `,
    },
  ];

  mountStepper({
    svgId: 'lv-svg',
    titleId: 'lv-step-title',
    captionId: 'lv-caption',
    prevId: 'lv-prev',
    nextId: 'lv-next',
    probeStepIdx: 7,
    steps: lvSteps,
  });

  mountStepper({
    svgId: 'ld-svg',
    titleId: 'ld-step-title',
    captionId: 'ld-caption',
    prevId: 'ld-prev',
    nextId: 'ld-next',
    probeStepIdx: 4,
    steps: ldSteps,
  });

  // ===========================================================================
  // 4. Click-to-Zoom Vector Lightbox
  // ===========================================================================
  const dlg = document.getElementById('sfLightbox');
  const stage = document.getElementById('sfLightboxStage');
  const content = document.getElementById('sfLightboxContent');
  const capEl = document.getElementById('sfLightboxCaption');
  const zoomLbl = document.getElementById('sfZoomLabel');
  const btnIn = document.getElementById('sfZoomIn');
  const btnOut = document.getElementById('sfZoomOut');
  const btnClose = document.getElementById('sfZoomClose');

  if (dlg && stage && content && capEl && zoomLbl && btnIn && btnOut && btnClose) {
    if (dlg.parentElement !== document.body) {
      document.body.appendChild(dlg);
    }

    let baseWidth = 640;
    let scale = 1.45;
    let activeSourceEl = null;

    function isolateSvgIds(svgEl) {
      const prefix = 'sfz-' + Math.random().toString(36).slice(2, 7) + '-';
      let raw = svgEl.outerHTML;
      const ids = [];
      svgEl.querySelectorAll('[id]').forEach((n) => {
        if (n.id) ids.push(n.id);
      });
      for (const id of ids) {
        const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        raw = raw
          .replace(new RegExp(`id="${esc}"`, 'g'), `id="${prefix}${id}"`)
          .replace(new RegExp(`url\\(#${esc}\\)`, 'g'), `url(#${prefix}${id})`)
          .replace(new RegExp(`href="#${esc}"`, 'g'), `href="#${prefix}${id}"`);
      }
      return raw;
    }

    function measureNaturalWidth(svgEl) {
      const vb = svgEl.getAttribute('viewBox');
      if (vb) {
        const parts = vb.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0) return parts[2];
      }
      const rect = svgEl.getBoundingClientRect();
      return rect.width > 0 ? rect.width : 640;
    }

    function applyScale() {
      const svg = content.querySelector('svg');
      if (!svg) return;
      const targetPx = Math.round(baseWidth * scale);
      svg.style.width = targetPx + 'px';
      svg.style.maxWidth = 'none';
      zoomLbl.textContent = Math.round(scale * 100) + '%';
    }

    function loadFromSource(sourceEl) {
      const svg = sourceEl.tagName.toLowerCase() === 'svg' ? sourceEl : sourceEl.querySelector('svg');
      if (!svg) return false;
      baseWidth = measureNaturalWidth(svg);
      content.innerHTML = isolateSvgIds(svg);
      const cloned = content.querySelector('svg');
      cloned.removeAttribute('width');
      cloned.removeAttribute('height');

      const fig = sourceEl.closest('figure');
      const cap = fig && fig.querySelector('figcaption');
      capEl.innerHTML = cap ? cap.innerHTML : '图示放大预览';

      const maxInitial = Math.max(320, window.innerWidth - 72);
      const preferred = 1.5;
      scale = Math.min(preferred, Math.max(1.0, maxInitial / baseWidth));
      applyScale();
      return true;
    }

    window.__sfRefreshLightbox = function () {
      if (dlg.open && activeSourceEl) {
        const prevScale = scale;
        if (loadFromSource(activeSourceEl)) {
          scale = prevScale;
          applyScale();
        }
      }
    };

    function openLightbox(sourceEl) {
      activeSourceEl = sourceEl;
      if (!loadFromSource(sourceEl)) return;
      document.documentElement.style.overflow = 'hidden';
      dlg.showModal();
      stage.focus({ preventScroll: true });
      stage.scrollTop = 0;
      stage.scrollLeft = 0;
    }

    function closeLightbox() {
      if (dlg.open) dlg.close();
    }

    dlg.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
      content.innerHTML = '';
      activeSourceEl = null;
    });

    btnClose.addEventListener('click', closeLightbox);
    stage.addEventListener('click', () => closeLightbox());

    btnIn.addEventListener('click', (e) => {
      e.stopPropagation();
      scale = Math.min(2.6, +(scale + 0.25).toFixed(2));
      applyScale();
    });

    btnOut.addEventListener('click', (e) => {
      e.stopPropagation();
      scale = Math.max(0.8, +(scale - 0.25).toFixed(2));
      applyScale();
    });

    stage.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.15 : -0.15;
        scale = Math.min(2.6, Math.max(0.8, +(scale + delta).toFixed(2)));
        applyScale();
      }
    }, { passive: false });

    dlg.addEventListener('keydown', (e) => {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        scale = Math.min(2.6, +(scale + 0.25).toFixed(2));
        applyScale();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        scale = Math.max(0.8, +(scale - 0.25).toFixed(2));
        applyScale();
      } else if (e.key === '0') {
        e.preventDefault();
        scale = 1.0;
        applyScale();
      }
    });

    const prose = document.querySelector('.prose');
    if (prose) {
      prose.addEventListener('click', (e) => {
        if (e.target.closest('g[data-node]')) return;
        const mermaidPre = e.target.closest('pre.mermaid[data-processed="true"]');
        if (mermaidPre) {
          openLightbox(mermaidPre);
          return;
        }
        const frameSvg = e.target.closest('.diagram-frame svg');
        if (frameSvg) {
          openLightbox(frameSvg);
        }
      });
    }
  }

  // ===========================================================================
  // 5. Dual-Theme Square Fold Mermaid Loader
  // ===========================================================================
  const blocks = Array.from(document.querySelectorAll('pre.mermaid'));
  if (blocks.length > 0) {
    blocks.forEach((el) => {
      if (!el.dataset.mermaidSrc) {
        el.dataset.mermaidSrc = el.textContent.trim();
      }
    });

    import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs').then(async ({ default: mermaid }) => {
      const mql = window.matchMedia('(prefers-color-scheme: light)');

      function isEffectiveLight() {
        const attr = document.documentElement.getAttribute('data-theme');
        if (attr === 'light') return true;
        if (attr === 'auto') return mql.matches;
        return false;
      }

      function buildMermaidConfig(light) {
        return {
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          flowchart: {
            htmlLabels: true,
            curve: 'linear',
            wrappingWidth: 300,
            subGraphTitleMargin: { top: 10, bottom: 22 },
            nodeSpacing: 28,
            rankSpacing: 34,
            padding: 12,
            useMaxWidth: true,
          },
          themeVariables: light
            ? {
                background: '#FFFBE8',
                mainBkg: '#F4F1DE',
                primaryColor: '#F4F1DE',
                primaryTextColor: '#36342B',
                primaryBorderColor: '#C5C1AF',
                lineColor: '#63604F',
                secondaryColor: '#FFFBE8',
                tertiaryColor: '#FAF6E2',
                clusterBkg: 'rgba(54, 52, 43, 0.025)',
                clusterBorder: '#C5C1AF',
                defaultLinkColor: '#63604F',
                titleColor: '#36342B',
                edgeLabelBackground: '#FFFBE8',
                nodeTextColor: '#36342B',
                fontFamily: '"Archivo", "Noto Sans SC", system-ui, sans-serif',
                fontSize: '14px',
              }
            : {
                background: '#000000',
                mainBkg: '#111111',
                primaryColor: '#111111',
                primaryTextColor: '#FAFAFA',
                primaryBorderColor: '#383838',
                lineColor: '#8E8E8E',
                secondaryColor: '#000000',
                tertiaryColor: '#0A0A0A',
                clusterBkg: 'rgba(255, 255, 255, 0.02)',
                clusterBorder: '#333333',
                defaultLinkColor: '#8E8E8E',
                titleColor: '#FAFAFA',
                edgeLabelBackground: '#000000',
                nodeTextColor: '#FAFAFA',
                fontFamily: '"Archivo", "Noto Sans SC", system-ui, sans-serif',
                fontSize: '14px',
              },
        };
      }

      let renderSeq = 0;
      async function renderAllMermaid() {
        const seq = ++renderSeq;
        mermaid.initialize(buildMermaidConfig(isEffectiveLight()));
        for (let i = 0; i < blocks.length; i++) {
          if (seq !== renderSeq) return;
          const el = blocks[i];
          const src = el.dataset.mermaidSrc;
          const { svg } = await mermaid.render(`sf-mermaid-${seq}-${i}`, src);
          el.innerHTML = svg;
          el.querySelectorAll('g.cluster').forEach((cl) => {
            const rect = cl.querySelector('rect');
            const label = cl.querySelector('g.cluster-label');
            if (rect && label) {
              const rx = parseFloat(rect.getAttribute('x') || '0');
              const ry = parseFloat(rect.getAttribute('y') || '0');
              label.setAttribute('transform', `translate(${rx + 12}, ${ry - 9})`);
            }
          });
          el.setAttribute('data-processed', 'true');
        }
        if (window.__sfRefreshLightbox) window.__sfRefreshLightbox();
      }

      await renderAllMermaid();

      new MutationObserver(() => renderAllMermaid()).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
      mql.addEventListener('change', () => {
        if (document.documentElement.getAttribute('data-theme') === 'auto') {
          renderAllMermaid();
        }
      });
    });
  }
})();
