/* =============================================================================
 * Bustabit · The House Always Wins
 * views.js — Ecrã 1 (Visão Global), Ecrã 2 (Jogadores), Ecrã 3 (Perfil)
 * -----------------------------------------------------------------------------
 * Mantra de Shneiderman:
 *   Overview first    -> Ecrã 1
 *   Zoom and filter   -> Ecrã 2 (filtros + brushing)
 *   Details on demand -> Ecrã 2 (tabela) e Ecrã 3 (raio-X ronda a ronda)
 *
 * Código não original: usa apenas a biblioteca d3.js v7 (BSD-3-Clause),
 * incluída localmente em js/vendor/d3.v7.min.js. Todo o resto é original.
 * ========================================================================== */

"use strict";

/* ==========================================================================
 * ECRÃ 1 · VISÃO GLOBAL
 * ======================================================================== */

/**
 * Vista 1 — Distribuição dos multiplicadores de crash (BustedAt).
 * Representação: histograma (dados quantitativos agregados em classes).
 * O bin "≤ 1,00x" é separado de propósito: são as rondas em que é
 * IMPOSSÍVEL retirar (2,1% do total) — um facto que o jogador desconhece.
 */
function drawCrashHistogram() {
  const sel = "#vis-histogram";
  const bins = DATA.hist;
  if (!bins || !bins.length) return emptyState(sel, "Sem dados.");

  const { svg, width, height, margin } = makeSvg(sel, 560, 280,
    { top: 30, right: 18, bottom: 52, left: 56 });

  const x = d3.scaleBand().domain(bins.map(d => d.label))
    .range([margin.left, width - margin.right]).padding(0.26);
  const yMax = d3.max(bins, d => d.pct) * 1.2;
  const y = d3.scaleLinear().domain([0, yMax]).range([height - margin.bottom, margin.top]);

  drawGridH(svg, y, margin.left, width - margin.right, 4);
  drawAxis(svg, x, "bottom", `translate(0,${height - margin.bottom})`);
  drawAxis(svg, y, "left", `translate(${margin.left},0)`, { ticks: 4, tickFormat: d => d + "%" });
  axisTitle(svg, "Multiplicador em que a ronda rebentou (BustedAt)", width / 2, height - 8);
  axisTitle(svg, "% das 50 000 rondas", 14, margin.top - 12, "start");

  /* Zona sombreada até 2,00x: é onde morrem 51,2% das rondas */
  const zoneEnd = x("1,00–2,00x") + x.bandwidth();
  svg.append("rect")
    .attr("x", margin.left).attr("y", margin.top)
    .attr("width", Math.max(0, zoneEnd - margin.left))
    .attr("height", height - margin.bottom - margin.top)
    .attr("fill", PAL().loss).attr("opacity", 0.05);

  svg.append("text")
    .attr("x", margin.left + 6).attr("y", margin.top + 13)
    .attr("class", "chart-note").attr("fill", PAL().loss)
    .text(`◀ ${fmt1(DATA.global.bustUnder2Pct)}% das rondas acabam aqui`);

  svg.selectAll("rect.bar").data(bins).join("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.label))
    .attr("width", x.bandwidth())
    .attr("y", d => y(d.pct))
    .attr("height", d => Math.max(0, y(0) - y(d.pct)))
    .attr("rx", 2)
    /* Codificação dupla: cor + hachura nos bins críticos (redundância p/ daltónicos) */
    .attr("fill", d => d.instant ? PAL().loss : d.under2 ? "#7f8c99" : PAL().accent)
    .attr("opacity", d => d.under2 ? 0.95 : 0.65)
    .attr("stroke", d => d.instant ? PAL().loss : "none")
    .attr("stroke-width", d => d.instant ? 1.5 : 0)
    .on("mousemove", function (event, d) {
      d3.select(this).attr("opacity", 1);
      const extra = d.instant
        ? `<div class="tt-warn">⚠ Crash instantâneo: o multiplicador rebenta a 1,00x e <strong>não há qualquer hipótese de retirar</strong>. Aposta perdida na totalidade.</div>`
        : d.under2
          ? `<div class="tt-warn">Retirar antes de 2,00x é a estratégia mais usada — e mesmo assim ${fmt1(d.pct)}% das rondas morrem neste intervalo.</div>`
          : "";
      showTooltip(
        `<strong>${d.label}</strong><br>${fmtInt(d.count)} rondas · ${fmt1(d.pct)}% do total${extra}`,
        event);
    })
    .on("mouseleave", function (event, d) {
      d3.select(this).attr("opacity", d.under2 ? 0.95 : 0.65);
      hideTooltip();
    });

  svg.selectAll("text.barlabel").data(bins).join("text")
    .attr("class", "barlabel")
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => y(d.pct) - 6)
    .attr("text-anchor", "middle")
    .text(d => fmt1(d.pct) + "%");
}

/**
 * Vista 2 — Saldo coletivo acumulado, em "small multiples" (dois painéis).
 *
 * Porquê dois painéis e não uma linha só?
 * No total da amostra os jogadores GANHARAM +2,29M bits — mas isso deve-se
 * inteiramente a 493 apostas acima de 50 000 bits. Mostrar só a linha agregada
 * seria graphicamente desonesto (Tufte: "dizer a verdade sobre os dados").
 * O painel de baixo isola o segmento do utilizador-tipo (apostas ≤ 1 000 bits),
 * que é o caso real do familiar da persona — e esse desce de forma consistente.
 */
function drawCumulative() {
  const sel = "#vis-cumulative";
  const series = DATA.daily || [];
  if (!series.length) return emptyState(sel, "Sem dados.");

  const panelH = 108, gap = 26;
  const width = 560;
  const margin = { top: 18, right: 20, bottom: 40, left: 62 };
  const height = margin.top + panelH * 2 + gap + margin.bottom;

  const { svg } = makeSvg(sel, width, height, margin);
  const parseDate = d3.timeParse("%Y-%m-%d");
  const data = series.map(d => ({ dt: parseDate(d.date), all: d.cum, small: d.cumSmall }))
    .filter(d => d.dt && !isNaN(d.all) && !isNaN(d.small));

  const x = d3.scaleTime().domain(d3.extent(data, d => d.dt))
    .range([margin.left, width - margin.right]);

  const panels = [
    { key: "all", title: "Todas as 50 000 apostas", color: PAL().accent, dash: null,
      note: `Termina em ${fmtBits(data[data.length - 1].all)} — puxado por 493 apostas de "baleias"` },
    { key: "small", title: `Só apostas ≤ ${fmtInt(CFG.SMALL_BET_MAX)} bits (o utilizador-tipo)`, color: PAL().loss, dash: null,
      note: `Termina em ${fmtBits(data[data.length - 1].small)} — é este o caso do teu familiar` }
  ];

  panels.forEach((p, i) => {
    const y0 = margin.top + i * (panelH + gap);
    const ext = d3.extent(data, d => d[p.key]);
    const lo = Math.min(0, ext[0]), hi = Math.max(0, ext[1]);
    const pad = (hi - lo) * 0.12 || 1;
    const y = d3.scaleLinear().domain([lo - pad, hi + pad]).range([y0 + panelH, y0]);

    /* moldura do painel */
    svg.append("rect").attr("x", margin.left).attr("y", y0)
      .attr("width", width - margin.left - margin.right).attr("height", panelH)
      .attr("fill", "#fbfbfd").attr("stroke", "#e6e8ee");

    svg.append("text").attr("x", margin.left).attr("y", y0 - 6)
      .attr("class", "panel-title").text(p.title);

    /* linha de zero */
    svg.append("line").attr("x1", margin.left).attr("x2", width - margin.right)
      .attr("y1", y(0)).attr("y2", y(0))
      .attr("stroke", "#9aa0aa").attr("stroke-dasharray", "4,3").attr("stroke-width", 1);

    svg.append("g").attr("class", "axis")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(3).tickFormat(fmtBitsAxis).tickSize(0).tickPadding(6))
      .call(g => g.select(".domain").remove());

    /* área entre a linha e o zero */
    svg.append("path").datum(data)
      .attr("fill", p.color).attr("opacity", 0.10)
      .attr("d", d3.area().x(d => x(d.dt)).y0(y(0)).y1(d => y(d[p.key])).curve(d3.curveMonotoneX));

    svg.append("path").datum(data)
      .attr("fill", "none").attr("stroke", p.color).attr("stroke-width", 2)
      .attr("d", d3.line().x(d => x(d.dt)).y(d => y(d[p.key])).curve(d3.curveMonotoneX));

    /* ponto final anotado */
    const last = data[data.length - 1];
    svg.append("circle").attr("cx", x(last.dt)).attr("cy", y(last[p.key])).attr("r", 3.5)
      .attr("fill", p.color).attr("stroke", "#fff").attr("stroke-width", 1.2);
    svg.append("text")
      .attr("x", x(last.dt) - 8).attr("y", y(last[p.key]) + (last[p.key] < 0 ? 14 : -8))
      .attr("text-anchor", "end").attr("class", "chart-note")
      .attr("fill", p.color).text(fmtBits(last[p.key]));

    svg.append("text").attr("x", margin.left + 6).attr("y", y0 + panelH - 6)
      .attr("class", "chart-note").attr("fill", "#6b7280").text(p.note);

    /* hover: linha vertical + tooltip (bisector) */
    const focus = svg.append("g").style("display", "none");
    focus.append("line").attr("class", "focus-line")
      .attr("y1", y0).attr("y2", y0 + panelH)
      .attr("stroke", "#1f2430").attr("stroke-dasharray", "2,2").attr("stroke-width", 1);
    const focusDot = focus.append("circle").attr("r", 4)
      .attr("fill", p.color).attr("stroke", "#fff").attr("stroke-width", 1.5);

    svg.append("rect")
      .attr("x", margin.left).attr("y", y0)
      .attr("width", width - margin.left - margin.right).attr("height", panelH)
      .attr("fill", "transparent")
      .on("mousemove", function (event) {
        const [mx] = d3.pointer(event, svg.node());
        const dt = x.invert(mx);
        const bi = d3.bisector(d => d.dt).left;
        let idx = bi(data, dt);
        idx = Math.max(0, Math.min(data.length - 1, idx));
        if (idx > 0 && Math.abs(data[idx - 1].dt - dt) < Math.abs(data[idx].dt - dt)) idx--;
        const d = data[idx];
        focus.style("display", null);
        focus.select("line").attr("x1", x(d.dt)).attr("x2", x(d.dt));
        focusDot.attr("cx", x(d.dt)).attr("cy", y(d[p.key]));
        showTooltip(
          `<strong>${d3.timeFormat("%d/%m/%Y")(d.dt)}</strong><br>` +
          `Saldo acumulado: <b>${fmtBits(d[p.key])}</b><br>` +
          `<span class="tt-dim">${p.title}</span>`, event);
      })
      .on("mouseleave", function () { focus.style("display", "none"); hideTooltip(); });
  });

  /* eixo do tempo partilhado */
  const axisY = margin.top + panelH * 2 + gap;
  drawAxis(svg, x, "bottom", `translate(0,${axisY})`,
    { ticks: 5, tickFormat: d3.timeFormat("%d %b") });
  axisTitle(svg, "Data da aposta (PlayDate) · 31 out 2016 → 10 dez 2016", width / 2, height - 8);
}

/**
 * Vista 3 — Distribuição do valor das apostas (histograma em escala log).
 *
 * Objetivo: mostrar por que razão a MÉDIA (2 935 bits) é enganadora e a
 * MEDIANA (20 bits) é que descreve o jogador real. É o exemplo de manual
 * de uma distribuição fortemente assimétrica (Documento 3 · outliers).
 */
function drawBetDistribution() {
  const sel = "#vis-betdist";
  const rows = DATA.rows;
  if (!rows || !rows.length) return emptyState(sel, "Sem dados.");

  const { svg, width, height, margin } = makeSvg(sel, 560, 250,
    { top: 30, right: 20, bottom: 52, left: 56 });

  const logBet = rows.map(r => Math.log10(Math.max(1, r.bet)));
  const ext = d3.extent(logBet);
  const binGen = d3.bin().domain([Math.floor(ext[0]), Math.ceil(ext[1])]).thresholds(24);
  const histBins = binGen(logBet);
  const total = logBet.length;

  const x = d3.scaleLinear().domain([Math.floor(ext[0]), Math.ceil(ext[1])])
    .range([margin.left, width - margin.right]);
  const y = d3.scaleLinear()
    .domain([0, d3.max(histBins, b => b.length) * 1.15])
    .range([height - margin.bottom, margin.top]);

  drawGridH(svg, y, margin.left, width - margin.right, 4);
  drawAxis(svg, x, "bottom", `translate(0,${height - margin.bottom})`, {
    tickValues: [0, 1, 2, 3, 4, 5, 6].filter(v => v <= Math.ceil(ext[1])),
    tickFormat: v => fmtInt(Math.pow(10, v))
  });
  drawAxis(svg, y, "left", `translate(${margin.left},0)`, { ticks: 4, tickFormat: d3.format("~s") });
  axisTitle(svg, "Valor da aposta (bits, escala logarítmica)", width / 2, height - 8);
  axisTitle(svg, "nº de apostas", 14, margin.top - 12, "start");

  const q = DATA.betQuartiles;
  const medianLog = Math.log10(Math.max(1, q.median));
  const meanLog = Math.log10(Math.max(1, q.mean));

  svg.selectAll("rect.betbar").data(histBins).join("rect")
    .attr("class", "betbar")
    .attr("x", b => x(b.x0) + 0.5)
    .attr("width", b => Math.max(0.5, x(b.x1) - x(b.x0) - 1))
    .attr("y", b => y(b.length))
    .attr("height", b => Math.max(0, y(0) - y(b.length)))
    .attr("fill", b => (b.x1 <= medianLog + 0.5) ? PAL().accent : "#c3cbd6")
    .attr("opacity", 0.85)
    .on("mousemove", function (event, b) {
      d3.select(this).attr("opacity", 1);
      showTooltip(
        `<strong>${fmtInt(Math.pow(10, b.x0))} – ${fmtInt(Math.pow(10, b.x1))} bits</strong><br>` +
        `${fmtInt(b.length)} apostas · ${fmt1(100 * b.length / total)}% do total`, event);
    })
    .on("mouseleave", function () { d3.select(this).attr("opacity", 0.85); hideTooltip(); });

  /* Marcadores: mediana vs média — o coração desta vista */
  const marker = (logv, label, sub, color, dy) => {
    svg.append("line").attr("x1", x(logv)).attr("x2", x(logv))
      .attr("y1", margin.top - 4).attr("y2", height - margin.bottom)
      .attr("stroke", color).attr("stroke-width", 1.8)
      .attr("stroke-dasharray", label.startsWith("Média") ? "5,3" : null);
    svg.append("text").attr("x", x(logv) + 5).attr("y", margin.top + dy)
      .attr("class", "chart-note").attr("fill", color).attr("font-weight", 700).text(label);
    svg.append("text").attr("x", x(logv) + 5).attr("y", margin.top + dy + 12)
      .attr("class", "chart-note").attr("fill", color).text(sub);
  };
  marker(medianLog, `Mediana ${fmtInt(q.median)} bits`, "o jogador típico", PAL().win, 6);
  marker(meanLog, `Média ${fmtInt(q.mean)} bits`, "distorcida pelas baleias", PAL().loss, 40);
}

/* ==========================================================================
 * ECRÃ 2 · JOGADORES
 * ======================================================================== */

let filteredPlayers = [];
let currentScatter = null;   // { plotData, x, y, xMetric, dots, quadtree }

function applyFilters() {
  const typeF = d3.select("#filter-type").property("value");
  const multF = d3.select("#filter-mult").property("value");
  const gamesF = d3.select("#filter-games").property("value");
  const resultF = d3.select("#filter-result").property("value");

  filteredPlayers = DATA.players.filter(p => {
    if (typeF !== "all" && p.type !== typeF) return false;
    if (multF !== "all" && p.multGroup !== multF) return false;
    if (gamesF === "1-10" && p.games > 10) return false;
    if (gamesF === "11-50" && (p.games < 11 || p.games > 50)) return false;
    if (gamesF === "50+" && p.games < 51) return false;
    if (resultF === "loss" && p.balance >= 0) return false;
    if (resultF === "win" && p.balance <= 0) return false;
    return true;
  });

  drawScatter();
  updateSelectionCount();
  updateTable(filteredPlayers);
}

function resetFilters() {
  ["#filter-type", "#filter-mult", "#filter-games", "#filter-result"].forEach(id => {
    const el = d3.select(id); if (!el.empty()) el.property("value", "all");
  });
  d3.select("#scatter-x-axis").property("value", "games");
  d3.select("#scatter-y-scale").property("value", "symlog");
  filteredPlayers = DATA.players.slice();
  drawScatter();
  updateSelectionCount();
  updateTable(filteredPlayers);
}

function updateSelectionCount() {
  const total = DATA.players.length;
  const shown = filteredPlayers.length;
  d3.select("#filter-count").html(
    shown === total
      ? `<strong>${fmtInt(total)}</strong> jogadores`
      : `<strong>${fmtInt(shown)}</strong> de ${fmtInt(total)} jogadores (${fmt1(100 * shown / total)}%)`
  );
}

/**
 * Vista 4 — Scatterplot "volume de jogo vs. saldo final" com brushing.
 *
 * Cada ponto é UM jogador (4 149 pontos).
 *   x -> número de rondas OU volume apostado (escolha do utilizador)
 *   y -> saldo líquido final (escala simlog: coloca o 0 no centro e permite
 *        ver simultaneamente os −1,46M de Alexy e os +30 bits do jogador comum)
 *   cor + FORMA -> perfil de risco (redundância para daltónicos)
 *   raio -> volume total apostado
 *
 * CORREÇÃO TÉCNICA: o retângulo de brush do d3 fica por cima dos pontos e
 * engole todos os eventos do rato. Aqui o hover e o clique são resolvidos
 * com um d3.quadtree sobre a camada do brush, por isso tooltips e
 * "clique para ver o perfil" funcionam mesmo com o brush ativo.
 */
function drawScatter() {
  const sel = "#vis-scatter";
  const dataset = filteredPlayers.length ? filteredPlayers : [];
  if (!dataset.length) {
    d3.select(sel).html("");
    return emptyState(sel, "Nenhum jogador corresponde aos filtros ativos. Carrega em «Limpar filtros».");
  }

  const width = 620, height = 400;
  const margin = { top: 26, right: 22, bottom: 54, left: 74 };
  const { svg } = makeSvg(sel, width, height, margin);

  const xMetric = d3.select("#scatter-x-axis").property("value");
  const yScaleType = d3.select("#scatter-y-scale").property("value");

  let plotData = dataset;
  /* "linear-no-outlier" exclui visualmente o vencedor extremo (+3,18M) para
     mostrar como uma única conta distorce toda a escala linear. */
  if (yScaleType === "linear-no-outlier") plotData = dataset.filter(d => d.balance < 2e6);

  const xVal = d => xMetric === "games" ? d.games : d.wagered;
  const xMax = d3.max(plotData, xVal) || 1;
  const x = d3.scaleLinear().domain([0, xMax * 1.06])
    .range([margin.left, width - margin.right]);

  const yMin = d3.min(plotData, d => d.balance) || -1;
  const yMax = d3.max(plotData, d => d.balance) || 1;
  let y, tickVals = null;

  if (yScaleType === "symlog") {
    const absMax = Math.max(Math.abs(yMin), Math.abs(yMax), 10);
    y = d3.scaleSymlog().constant(3000).domain([-absMax * 1.08, absMax * 1.08])
      .range([height - margin.bottom, margin.top]);
    const cand = [-3e6, -1e6, -3e5, -1e5, -3e4, -1e4, -1e3, 0, 1e3, 1e4, 3e4, 1e5, 3e5, 1e6, 3e6];
    tickVals = cand.filter(t => t >= -absMax * 1.08 && t <= absMax * 1.08);
    if (!tickVals.includes(0)) tickVals.push(0);
  } else {
    const lo = Math.min(0, yMin), hi = Math.max(0, yMax);
    const pad = (hi - lo) * 0.1 || 1;
    y = d3.scaleLinear().domain([lo - pad, hi + pad])
      .range([height - margin.bottom, margin.top]);
  }

  const zeroY = y(0);

  /* Zonas de ganho / prejuízo — codificadas por POSIÇÃO (acima/abaixo do 0),
     o que torna a leitura independente da cor. */
  if (zeroY > margin.top) {
    svg.append("rect").attr("x", margin.left).attr("y", margin.top)
      .attr("width", width - margin.left - margin.right)
      .attr("height", zeroY - margin.top)
      .attr("fill", PAL().win).attr("opacity", 0.045);
    svg.append("text").attr("x", width - margin.right - 6).attr("y", margin.top + 13)
      .attr("text-anchor", "end").attr("class", "chart-note").attr("fill", PAL().win)
      .text("▲ ACIMA de 0 — terminou a ganhar");
  }
  if (zeroY < height - margin.bottom) {
    svg.append("rect").attr("x", margin.left).attr("y", zeroY)
      .attr("width", width - margin.left - margin.right)
      .attr("height", height - margin.bottom - zeroY)
      .attr("fill", PAL().loss).attr("opacity", 0.05);
    svg.append("text").attr("x", width - margin.right - 6).attr("y", height - margin.bottom - 8)
      .attr("text-anchor", "end").attr("class", "chart-note").attr("fill", PAL().loss)
      .text("▼ ABAIXO de 0 — terminou a perder");
  }

  drawGridH(svg, y, margin.left, width - margin.right, 6);

  svg.append("line").attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", zeroY).attr("y2", zeroY)
    .attr("stroke", "#3a4150").attr("stroke-width", 1.4).attr("stroke-dasharray", "5,3");

  drawAxis(svg, x, "bottom", `translate(0,${height - margin.bottom})`, {
    ticks: 6,
    tickFormat: xMetric === "games" ? d3.format("~s") : fmtBitsAxis
  });
  drawAxis(svg, y, "left", `translate(${margin.left},0)`, {
    ...(tickVals ? { tickValues: tickVals } : { ticks: 6 }),
    tickFormat: fmtBitsAxis
  });
  axisTitle(svg, xMetric === "games"
    ? "Nº de rondas jogadas (frequência) — escala linear"
    : "Volume total apostado (bits) — escala linear", width / 2, height - 8);
  axisTitle(svg, `Saldo líquido final (bits) — escala ${yScaleType === "symlog" ? "simlog" : "linear"}`,
    14, margin.top - 12, "start");

  const rOf = d => Math.max(3, Math.min(11, Math.sqrt(d.wagered) / 320));
  const symGen = d3.symbol().size(d => 2.6 * Math.pow(rOf(d), 2));

  const dots = svg.append("g").attr("class", "dots")
    .selectAll("path.dot").data(plotData).join("path")
    .attr("class", "dot")
    .attr("transform", d => `translate(${x(xVal(d))},${y(d.balance)})`)
    .attr("d", d => symGen.type(TYPE_SHAPE[d.type] || d3.symbolCircle)(d)())
    .attr("fill", d => PAL().types[d.type] || PAL().ink)
    .attr("fill-opacity", 0.62)
    .attr("stroke", "#fff").attr("stroke-width", 0.5);

  /* Ponto de realce (hover) */
  const halo = svg.append("circle").attr("r", 9).attr("fill", "none")
    .attr("stroke", PAL().ink).attr("stroke-width", 2).style("display", "none")
    .attr("pointer-events", "none");

  /* --- Brushing bidirecional (filtra a tabela ao lado) --- */
  const brush = d3.brush()
    .extent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]])
    .on("start", () => { halo.style("display", "none"); hideTooltip(); })
    .on("brush end", brushed);

  const brushG = svg.append("g").attr("class", "brush").call(brush);

  /* Quadtree para encontrar o ponto mais próximo do cursor através do brush */
  const qt = d3.quadtree()
    .x(d => x(xVal(d))).y(d => y(d.balance)).addAll(plotData);

  let downAt = null;

  brushG
    .on("mousedown.track", event => { downAt = d3.pointer(event, svg.node()); })
    .on("mousemove.tip", function (event) {
      const [mx, my] = d3.pointer(event, svg.node());
      const found = qt.find(mx, my, 16);
      if (!found) { halo.style("display", "none"); dots.attr("fill-opacity", 0.62); hideTooltip(); return; }
      halo.style("display", null).attr("cx", x(xVal(found))).attr("cy", y(found.balance));
      showTooltip(playerTooltip(found), event);
    })
    .on("mouseleave.tip", function () { halo.style("display", "none"); hideTooltip(); })
    .on("click.pick", function (event) {
      /* Só abre o perfil se foi um clique (sem arrasto) sobre um ponto */
      const p = d3.pointer(event, svg.node());
      if (downAt && (Math.abs(p[0] - downAt[0]) > 4 || Math.abs(p[1] - downAt[1]) > 4)) return;
      const found = qt.find(p[0], p[1], 16);
      if (found) openProfile(found.username);
    });

  function brushed(event) {
    const s = event.selection;
    if (!s) {
      dots.attr("fill-opacity", 0.62);
      updateTable(filteredPlayers);
      d3.select("#table-count").html(
        `<strong>${fmtInt(filteredPlayers.length)}</strong> jogadores · ordenados por maior prejuízo`);
      return;
    }
    const [[x0, y0], [x1, y1]] = s;
    const selected = [];
    dots.each(function (d) {
      const cx = x(xVal(d)), cy = y(d.balance);
      const inside = cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1;
      d3.select(this).attr("fill-opacity", inside ? 0.95 : 0.07);
      if (inside) selected.push(d);
    });
    updateTable(selected);
    const loss = selected.filter(p => p.balance < 0).length;
    d3.select("#table-count").html(
      `<strong>${fmtInt(selected.length)}</strong> jogadores na seleção · ` +
      `${fmtInt(loss)} no prejuízo (${selected.length ? fmt1(100 * loss / selected.length) : 0}%) · ` +
      `saldo somado ${fmtBits(d3.sum(selected, p => p.balance))}`);
  }

  currentScatter = { plotData, x, y, xMetric, dots, qt };
}

function playerTooltip(p) {
  return `<strong>${escapeHtml(p.username)}</strong> <span class="tt-dim">· ${p.type}</span><br>` +
    `Rondas: <b>${fmtInt(p.games)}</b><br>` +
    `Volume apostado: <b>${fmtInt(Math.round(p.wagered))} bits</b> ` +
    `<span class="tt-dim">(mediana ${fmtInt(Math.round(p.betMedian))})</span><br>` +
    `Saldo final: <b style="color:${p.balance < 0 ? "#ffb4ab" : "#8ce0ab"}">${fmtBits(p.balance)}</b><br>` +
    `Taxa de vitória: <b>${fmt1(p.winRate)}%</b> · chegou a estar positivo: <b>${p.everPositive ? "sim" : "não"}</b><br>` +
    `Escalada de aposta: <b>${fmt1(p.escalation)}×</b> a aposta típica<br>` +
    `<span class="tt-dim">Clique para abrir o raio-X completo</span>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Tabela "details on demand" — maiores prejuízos da seleção ativa. */
function updateTable(list) {
  const top = [...list].sort((a, b) => a.balance - b.balance).slice(0, 40);
  const tbody = d3.select("#table-body");
  tbody.html("");

  if (!top.length) {
    tbody.append("tr").append("td").attr("colspan", 6)
      .attr("class", "table-empty").text("Sem jogadores para mostrar.");
    return;
  }

  const badge = t => `<span class="badge badge-${t === "Alto Risco" ? "danger" : t === "Moderado" ? "info" : "neutral"}">${t}</span>`;

  top.forEach(p => {
    const tr = tbody.append("tr")
      .attr("tabindex", 0)
      .on("click", () => openProfile(p.username))
      .on("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProfile(p.username); } })
      .on("mousemove", e => showTooltip(playerTooltip(p), e))
      .on("mouseleave", hideTooltip);
    tr.append("td").html(`<strong>${escapeHtml(p.username)}</strong>`);
    tr.append("td").html(badge(p.type));
    tr.append("td").attr("class", "num").text(fmtInt(p.games));
    tr.append("td").attr("class", "num").text(fmtInt(Math.round(p.wagered)));
    tr.append("td").attr("class", "num").text(fmt1(p.winRate) + "%");
    tr.append("td").attr("class", "num " + (p.balance < 0 ? "text-loss" : "text-win"))
      .html(fmtBits(p.balance));
  });
}

/**
 * Vista 5 — "% de jogadores em prejuízo" e "saldo mediano" por volume de jogo.
 * Responde a "quem joga mais perde mais?" de forma honesta: a percentagem
 * oscila perto dos 50%, mas o saldo MEDIANO cai e o risco absoluto dispara.
 */
function drawVolumeChart() {
  const sel = "#vis-volume";
  const b = DATA.byVolume;
  if (!b || !b.length) return emptyState(sel, "Sem dados.");

  const { svg, width, height, margin } = makeSvg(sel, 620, 250,
    { top: 34, right: 58, bottom: 52, left: 52 });

  const x = d3.scaleBand().domain(b.map(d => d.label))
    .range([margin.left, width - margin.right]).padding(0.3);
  const yL = d3.scaleLinear().domain([0, 100]).range([height - margin.bottom, margin.top]);
  const ext = d3.extent(b, d => d.medianBalance);
  const pad = Math.max(1, (ext[1] - ext[0]) * 0.25);
  const yR = d3.scaleLinear().domain([ext[0] - pad, ext[1] + pad])
    .range([height - margin.bottom, margin.top]);

  drawGridH(svg, yL, margin.left, width - margin.right, 4);

  svg.selectAll("rect.volbar").data(b).join("rect")
    .attr("class", "volbar")
    .attr("x", d => x(d.label)).attr("width", x.bandwidth())
    .attr("y", d => yL(d.atLossPct)).attr("height", d => yL(0) - yL(d.atLossPct))
    .attr("fill", PAL().loss).attr("opacity", 0.72).attr("rx", 2)
    .on("mousemove", function (event, d) {
      d3.select(this).attr("opacity", 1);
      showTooltip(
        `<strong>${d.label}</strong><br>${fmtInt(d.n)} jogadores<br>` +
        `Em prejuízo: <b>${fmt1(d.atLossPct)}%</b><br>` +
        `Saldo mediano: <b>${fmtBits(d.medianBalance)}</b><br>` +
        `Retorno por bit apostado: <b>${fmtPctSigned(d.evPerBitPct)}</b>`, event);
    })
    .on("mouseleave", function () { d3.select(this).attr("opacity", 0.72); hideTooltip(); });

  svg.selectAll("text.volbarlabel").data(b).join("text")
    .attr("class", "barlabel")
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => yL(d.atLossPct) - 5)
    .attr("text-anchor", "middle")
    .text(d => fmt1(d.atLossPct) + "%");

  /* Linha do saldo mediano (eixo direito) */
  svg.append("path").datum(b)
    .attr("fill", "none").attr("stroke", PAL().accent).attr("stroke-width", 2.2)
    .attr("d", d3.line().x(d => x(d.label) + x.bandwidth() / 2).y(d => yR(d.medianBalance)));
  svg.selectAll("circle.volmed").data(b).join("circle")
    .attr("cx", d => x(d.label) + x.bandwidth() / 2).attr("cy", d => yR(d.medianBalance))
    .attr("r", 3.6).attr("fill", PAL().accent).attr("stroke", "#fff").attr("stroke-width", 1.2);

  /* linha de zero do saldo mediano */
  svg.append("line").attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", yR(0)).attr("y2", yR(0))
    .attr("stroke", "#9aa0aa").attr("stroke-dasharray", "3,3").attr("stroke-width", 1);

  drawAxis(svg, x, "bottom", `translate(0,${height - margin.bottom})`);
  drawAxis(svg, yL, "left", `translate(${margin.left},0)`, { ticks: 4, tickFormat: d => d + "%" });
  drawAxis(svg, yR, "right", `translate(${width - margin.right},0)`, { ticks: 4, tickFormat: fmtBitsAxis });
  axisTitle(svg, "Nº de rondas jogadas pelo jogador", width / 2, height - 8);
  axisTitle(svg, "% em prejuízo", 14, margin.top - 14, "start", PAL().loss);
  axisTitle(svg, "saldo mediano", width - 10, margin.top - 14, "end", PAL().accent);
}

/* --- Comparação direta entre dois jogadores ------------------------------ */
function getNotablePlayers() {
  const losers = [...DATA.players].sort((a, b) => a.balance - b.balance).slice(0, 12);
  const winners = [...DATA.players].sort((a, b) => b.balance - a.balance).slice(0, 6);
  const active = [...DATA.players].sort((a, b) => b.games - a.games).slice(0, 10);
  const esc = [...DATA.players].filter(p => p.games >= 20).sort((a, b) => b.escalation - a.escalation).slice(0, 6);
  const m = new Map();
  [...losers, ...winners, ...active, ...esc].forEach(p => m.set(p.username, p));
  return Array.from(m.values());
}

function setupComparisonSelectors() {
  const notable = getNotablePlayers();
  [["#select-comp-1", notable[0]], ["#select-comp-2", notable.find(p => p.username === "maras") || notable[1]]]
    .forEach(([sel, def]) => {
      const s = d3.select(sel);
      s.html("");
      notable.forEach(p => {
        s.append("option").attr("value", p.username)
          .text(`${p.username} · ${fmtBits(p.balance)} · ${p.games} rondas`);
      });
      if (def) s.property("value", def.username);
    });
  updateComparison();
}

function updateComparison() {
  const u1 = d3.select("#select-comp-1").property("value");
  const u2 = d3.select("#select-comp-2").property("value");
  const p1 = DATA.players.find(p => p.username === u1);
  const p2 = DATA.players.find(p => p.username === u2);
  if (!p1 || !p2) return;

  const head = (id, p) => d3.select(id).html(
    `<strong>${escapeHtml(p.username)}</strong> <span class="tt-dim">(${p.type})</span> ` +
    `<button class="btn-mini" data-profile="${escapeHtml(p.username)}">Ver raio-X →</button>`);
  head("#comp-head-p1", p1);
  head("#comp-head-p2", p2);

  const rows = [
    ["Rondas jogadas", fmtInt(p1.games), fmtInt(p2.games)],
    ["Volume apostado", fmtInt(Math.round(p1.wagered)) + " bits", fmtInt(Math.round(p2.wagered)) + " bits"],
    ["Aposta típica (mediana)", fmtInt(Math.round(p1.betMedian)) + " bits", fmtInt(Math.round(p2.betMedian)) + " bits"],
    ["Maior aposta única", fmtInt(Math.round(p1.maxBet)) + " bits", fmtInt(Math.round(p2.maxBet)) + " bits"],
    ["Escalada (máx ÷ mediana)", fmt1(p1.escalation) + "×", fmt1(p2.escalation) + "×", p1.escalation > 8, p2.escalation > 8],
    ["Saldo líquido final", fmtBits(p1.balance), fmtBits(p2.balance), p1.balance < 0, p2.balance < 0],
    ["Retorno por bit apostado", fmtPctSigned(p1.evPerBitPct), fmtPctSigned(p2.evPerBitPct), p1.evPerBitPct < 0, p2.evPerBitPct < 0],
    ["Taxa de vitória", `${fmt1(p1.winRate)}% (${p1.wins}V/${p1.losses}D)`, `${fmt1(p2.winRate)}% (${p2.wins}V/${p2.losses}D)`],
    ["Chegou a estar positivo?", p1.everPositive ? "Sim" : "Não", p2.everPositive ? "Sim" : "Não"],
    ["Melhor saldo atingido", fmtBits(p1.peak), fmtBits(p2.peak)],
    ["Duplicou a aposta após perder", p1.chaseN ? fmt1(p1.chaseDoublePct) + "% das vezes" : "—",
      p2.chaseN ? fmt1(p2.chaseDoublePct) + "% das vezes" : "—", p1.chaseDoublePct > 40, p2.chaseDoublePct > 40]
  ];

  const tbody = d3.select("#compare-tbody");
  tbody.html("");
  rows.forEach(([label, v1, v2, bad1, bad2]) => {
    const tr = tbody.append("tr");
    tr.append("td").attr("class", "metric-label").text(label);
    tr.append("td").attr("class", (bad1 ? "text-loss " : "") + "num").text(v1);
    tr.append("td").attr("class", (bad2 ? "text-loss " : "") + "num").text(v2);
  });

  /* Veredicto em linguagem natural para o familiar */
  const verdict = p => {
    const bits = [];
    if (p.escalation >= 8) bits.push(`multiplicou a aposta típica até <b>${fmt1(p.escalation)}×</b>`);
    if (p.chaseDoublePct >= 40) bits.push(`duplicou a aposta em <b>${fmt1(p.chaseDoublePct)}%</b> das jogadas seguintes a uma derrota`);
    if (p.everPositive && p.balance < 0) bits.push(`chegou a ter <b>${fmtBits(p.peak)}</b> de saldo positivo e devolveu tudo`);
    if (p.balance < 0 && !bits.length) bits.push(`perdeu <b>${fmtBits(Math.abs(p.balance))}</b> ao longo de ${p.games} rondas`);
    if (p.balance > 0) bits.push(`está <b>${fmtBits(p.balance)}</b> acima — mas ${fmt1(p.winRate)}% de vitórias não protege do próximo crash`);
    return bits.length ? bits.join("; ") + "." : "Sem sinais de alarme relevantes nesta amostra.";
  };
  const vtr = tbody.append("tr").attr("class", "verdict-row");
  vtr.append("td").attr("class", "metric-label").html("<strong>O que isto significa</strong>");
  vtr.append("td").attr("colspan", 1).html(verdict(p1));
  vtr.append("td").attr("colspan", 1).html(verdict(p2));
}

/* ==========================================================================
 * ECRÃ 3 · PERFIL (RAIO-X) DO JOGADOR
 * ======================================================================== */

function setupProfileDropdown() {
  const select = d3.select("#select-player");
  const current = select.property("value");
  select.html("");
  const notable = getNotablePlayers();
  const optgroup1 = select.append("optgroup").attr("label", "Casos notáveis");
  notable.forEach(p => optgroup1.append("option").attr("value", p.username)
    .text(`${p.username} · ${fmtBits(p.balance)} · ${p.games} rondas`));
  const all = [...DATA.players].sort((a, b) => b.games - a.games);
  const optgroup2 = select.append("optgroup").attr("label", "Todos os jogadores (por nº de rondas)");
  all.slice(0, 300).forEach(p => optgroup2.append("option").attr("value", p.username)
    .text(`${p.username} · ${p.games} rondas · ${fmtBits(p.balance)}`));
  select.property("value", current && notable.concat(all).some(p => p.username === current) ? current : "Alexy");
}

/**
 * Vista 6 — Raio-X ronda a ronda.
 * Barras DIVERGENTES: ganhos para cima, perdas para baixo.
 *
 * Porquê divergente? Porque codifica o resultado por POSIÇÃO/DIREÇÃO e não
 * apenas por cor. Um utilizador com deuteranopia lê o gráfico exatamente
 * da mesma forma (Zuk & Carpendale, heurística 5 e 7).
 * A linha sobreposta é o saldo acumulado (eixo direito).
 */
function drawPlayerProfile(username) {
  const p = DATA.players.find(item => item.username === username);
  if (!p) { emptyState("#vis-profile-games", "Jogador não encontrado."); return; }

  /* --- KPIs --- */
  d3.select("#prof-games").text(fmtInt(p.games));
  d3.select("#prof-wagered").text(fmtInt(Math.round(p.wagered)) + " bits");
  d3.select("#prof-balance")
    .attr("class", "kpi-val " + (p.balance < 0 ? "text-loss" : "text-win"))
    .text(fmtBits(p.balance));
  d3.select("#prof-winrate").text(fmt1(p.winRate) + "%");
  d3.select("#prof-ev")
    .attr("class", "kpi-val " + (p.evPerBitPct < 0 ? "text-loss" : "text-win"))
    .text(fmtPctSigned(p.evPerBitPct));
  d3.select("#prof-escalation").text(fmt1(p.escalation) + "×");
  d3.select("#prof-maxbet").text(fmtInt(Math.round(p.maxBet)) + " bits");
  d3.select("#prof-peak")
    .attr("class", "kpi-val " + (p.peak > 0 ? "text-win" : ""))
    .text(fmtBits(p.peak));
  d3.select("#prof-chase").text(p.chaseN ? fmt1(p.chaseDoublePct) + "%" : "—");

  /* --- Diagnóstico em linguagem natural --- */
  renderDiagnosis(p);

  /* --- Gráfico --- */
  const games = DATA.histories[username] || [];
  const sel = "#vis-profile-games";
  if (!games.length) return emptyState(sel, "Sem histórico para este jogador.");

  const width = 1180, height = 300;
  const margin = { top: 34, right: 78, bottom: 46, left: 78 };
  const { svg } = makeSvg(sel, width, height, margin);

  const x = d3.scaleBand().domain(games.map(d => d.idx))
    .range([margin.left, width - margin.right]).padding(0.22);

  /* Barras divergentes: o comprimento é SEMPRE o valor apostado;
     a direção indica o resultado. */
  const maxBet = d3.max(games, d => d.bet) || 1;
  const zeroY = margin.top + (height - margin.top - margin.bottom) * 0.5;
  const halfH = (height - margin.top - margin.bottom) / 2;
  const yBar = d3.scaleLinear().domain([0, maxBet]).range([0, halfH - 6]);

  const ext = d3.extent(games, d => d.cum);
  const lo = Math.min(0, ext[0]), hi = Math.max(0, ext[1]);
  const padY = (hi - lo) * 0.12 || 1;
  const yLine = d3.scaleLinear().domain([lo - padY, hi + padY])
    .range([height - margin.bottom, margin.top]);

  /* eixo central (zero das barras) */
  svg.append("line").attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", zeroY).attr("y2", zeroY)
    .attr("stroke", "#3a4150").attr("stroke-width", 1.2);

  svg.selectAll("rect.gamebar").data(games).join("rect")
    .attr("class", "gamebar")
    .attr("x", d => x(d.idx))
    .attr("width", x.bandwidth())
    .attr("y", d => d.won ? zeroY - yBar(d.bet) : zeroY)
    .attr("height", d => Math.max(0.8, yBar(d.bet)))
    .attr("fill", d => d.won ? PAL().win : PAL().loss)
    .attr("opacity", 0.88).attr("rx", 1)
    .on("mousemove", function (event, d) {
      d3.select(this).attr("opacity", 1);
      showTooltip(
        `<strong>Ronda #${d.idx}</strong> <span class="tt-dim">${d.date || ""}</span><br>` +
        `Aposta: <b>${fmtInt(d.bet)} bits</b><br>` +
        `Resultado: <b style="color:${d.won ? "#8ce0ab" : "#ffb4ab"}">` +
        (d.won ? `ganhou ${fmtBits(d.profit)}` : `perdeu ${fmtBits(-d.bet)}`) + `</b><br>` +
        `Retirou em: <b>${d.cashedOut === null ? "não retirou" : fmtMult(d.cashedOut)}</b> · ` +
        `ronda rebentou em <b>${fmtMult(d.bustedAt)}</b><br>` +
        `Saldo acumulado: <b>${fmtBits(d.cum)}</b>`, event);
    })
    .on("mouseleave", function () { d3.select(this).attr("opacity", 0.88); hideTooltip(); });

  /* Saldo acumulado */
  svg.append("line").attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", yLine(0)).attr("y2", yLine(0))
    .attr("stroke", "#c8ccd4").attr("stroke-dasharray", "3,3");

  svg.append("path").datum(games)
    .attr("fill", "none").attr("stroke", PAL().ink).attr("stroke-width", 1.8)
    .attr("d", d3.line().x(d => x(d.idx) + x.bandwidth() / 2).y(d => yLine(d.cum)).curve(d3.curveMonotoneX));

  /* marcador do pico (o momento em que "esteve a ganhar") */
  const peakIdx = games.reduce((best, d) => d.cum > games[best].cum ? d.idx - 1 : best, 0);
  const peakPt = games[peakIdx];
  if (peakPt && peakPt.cum > 0) {
    svg.append("circle")
      .attr("cx", x(peakPt.idx) + x.bandwidth() / 2).attr("cy", yLine(peakPt.cum))
      .attr("r", 5).attr("fill", PAL().win).attr("stroke", "#fff").attr("stroke-width", 1.5);
    svg.append("text")
      .attr("x", x(peakPt.idx) + x.bandwidth() / 2).attr("y", yLine(peakPt.cum) - 10)
      .attr("text-anchor", "middle").attr("class", "chart-note").attr("fill", PAL().win)
      .text(`pico ${fmtBits(peakPt.cum)}`);
  }

  const step = Math.max(1, Math.ceil(games.length / 20));
  drawAxis(svg, x, "bottom", `translate(0,${height - margin.bottom})`, {
    tickValues: x.domain().filter((d, i) => i % step === 0)
  });
  drawAxis(svg, d3.scaleLinear().domain([0, maxBet]).range([zeroY, zeroY - halfH + 6]),
    "left", `translate(${margin.left},0)`, { ticks: 3, tickFormat: fmtBitsAxis });
  drawAxis(svg, yLine, "right", `translate(${width - margin.right},0)`, { ticks: 4, tickFormat: fmtBitsAxis });

  axisTitle(svg, "Nº da ronda (ordem cronológica)", width / 2, height - 8);
  axisTitle(svg, "▲ ganhou · valor apostado", 14, margin.top - 12, "start", PAL().win);
  axisTitle(svg, "▼ perdeu · valor apostado", 14, height - margin.bottom + 30, "start", PAL().loss);
  axisTitle(svg, "saldo acumulado →", width - 10, margin.top - 12, "end", PAL().ink);
}

/** Gera o texto de diagnóstico do perfil, com números reais e sem exageros. */
function renderDiagnosis(p) {
  const card = d3.select("#prof-diagnostic");
  const parts = [];
  let level = "moderado", title = "", color = PAL().accent;

  const refSmall = DATA.global.smallEvPerRound;   // −2,69 % por ronda

  if (p.balance < 0 && p.escalation >= 8) {
    level = "critico"; color = PAL().loss;
    title = "Sinal de alarme: escalada de apostas com prejuízo acumulado";
    parts.push(`Perdeu <b>${fmtBits(Math.abs(p.balance))}</b> em <b>${fmtInt(p.games)}</b> rondas, tendo arriscado <b>${fmtInt(Math.round(p.wagered))} bits</b> no total.`);
    parts.push(`A aposta típica foi de <b>${fmtInt(Math.round(p.betMedian))} bits</b>, mas chegou a apostar <b>${fmtInt(Math.round(p.maxBet))} bits</b> — <b>${fmt1(p.escalation)}×</b> mais. Estas subidas bruscas são o padrão mais associado a perdas rápidas.`);
  } else if (p.balance < 0) {
    level = "atencao"; color = PAL().loss;
    title = "Em prejuízo, sem escalada evidente";
    parts.push(`Perdeu <b>${fmtBits(Math.abs(p.balance))}</b> ao longo de <b>${fmtInt(p.games)}</b> rondas.`);
  } else {
    level = "positivo"; color = PAL().win;
    title = "Saldo positivo nesta amostra — temporário";
    parts.push(`Termina <b>${fmtBits(p.balance)}</b> acima, tendo arriscado <b>${fmtInt(Math.round(p.wagered))} bits</b>.`);
    parts.push(`Atenção: é um resultado pontual. Em ${fmtInt(DATA.global.totalRounds)} apostas de valor semelhante, cada ronda devolve em média <b>${fmt1(refSmall)}%</b> do que é apostado.`);
  }

  if (p.everPositive && p.balance < 0 && p.peak > 0) {
    parts.push(`Chegou a ter <b>${fmtBits(p.peak)}</b> de saldo positivo e <b>devolveu ${fmt1(Math.min(999, p.givebackPct))}%</b> desse pico. É o padrão mais frequente no dataset: ${fmt1(DATA.risk.everPositivePct)}% dos jogadores com ${DATA.risk.minRounds}+ rondas chegaram a estar a ganhar.`);
  }
  if (p.winRate >= 55 && p.balance < 0) {
    parts.push(`Ganhou <b>${fmt1(p.winRate)}%</b> das rondas e ainda assim está no vermelho: os ganhos foram pequenos e as poucas derrotas foram com valores muito maiores.`);
  }
  if (p.chaseN >= 5 && p.chaseDoublePct >= 40) {
    parts.push(`Após uma derrota, <b>duplicou ou mais a aposta em ${fmt1(p.chaseDoublePct)}%</b> das jogadas seguintes (no dataset inteiro isso acontece em ${fmt1(DATA.global.chasing.doubleAfterLossPct)}% dos casos).`);
  }
  parts.push(`<span class="diag-note">Comparação: um jogador típico que aposta ≤ ${fmtInt(CFG.SMALL_BET_MAX)} bits perde em média <b>${fmt1(Math.abs(refSmall))}% por ronda</b>. ${escapeHtml(p.username)} obteve <b>${fmtPctSigned(p.evPerBitPct)} por bit apostado</b>.</span>`);

  card.attr("class", `profile-diagnostic level-${level}`)
    .style("border-left-color", color)
    .html(`
      <div class="diag-head">
        <span class="diag-title" style="color:${color}">${title}</span>
        <span class="diag-badge">${escapeHtml(p.username)} · ${p.type}</span>
      </div>
      <ul class="diag-list">${parts.map(t => `<li>${t}</li>`).join("")}</ul>
    `);
}
