// ==========================================
// FORMATADORES EM PORTUGUÊS
// ==========================================
const fmtInt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const fmtDec = (n, d = 1) => Number(n).toFixed(d).replace(".", ",");
const fmtSignedDec = (n, d = 1) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${fmtDec(Math.abs(n), d)}`;

function fmtBitsShort(v) {
  if (v === undefined || v === null || isNaN(v) || v === 0) return "0";
  const av = Math.abs(v);
  const sign = v < 0 ? "−" : "+";
  if (av >= 1_000_000) {
    return `${sign}${fmtDec(av / 1_000_000, av < 10_000_000 ? 2 : 1)}M`;
  }
  if (av >= 1_000) {
    return `${sign}${Math.round(av / 1_000)}k`;
  }
  return `${sign}${Math.round(av)}`;
}

function fmtBitsAxis(v) {
  if (v === 0) return "0";
  const av = Math.abs(v);
  const sign = v < 0 ? "−" : "+";
  if (av >= 1_000_000) {
    const m = av / 1_000_000;
    return `${sign}${Number.isInteger(m) ? m : fmtDec(m, 1)}M`;
  }
  if (av >= 1_000) {
    const k = av / 1_000;
    return `${sign}${Number.isInteger(k) ? k : fmtDec(k, 1)}k`;
  }
  return `${sign}${Math.round(av)}`;
}

function fmtBits(val) {
  if (val === undefined || val === null || isNaN(val)) return "0 bits";
  const sign = val < 0 ? "−" : val > 0 ? "+" : "";
  return `${sign}${fmtInt(Math.round(Math.abs(val)))} bits`;
}

// ==========================================
// TOOLTIP COM CLAMP DE VIEWPORT
// ==========================================
const tooltip = d3.select("#tooltip");

function showTooltip(html, event) {
  tooltip.html(html).style("opacity", 1);
  const node = tooltip.node();
  const pad = 14;
  const rect = node.getBoundingClientRect();
  let left = event.clientX + pad;
  let top = event.clientY + pad;
  if (left + rect.width > window.innerWidth - 10) {
    left = Math.max(10, event.clientX - rect.width - pad);
  }
  if (top + rect.height > window.innerHeight - 10) {
    top = Math.max(10, event.clientY - rect.height - pad);
  }
  tooltip.style("left", `${left}px`).style("top", `${top}px`);
}

function hideTooltip() {
  tooltip.style("opacity", 0);
}

// ==========================================
// ESTADO GLOBAL & PALETA SRIJ / OKABE-ITO
// ==========================================
let filteredPlayers = [];
let showWhales = false;
let isColorblindMode = false;
let activeSegment = "all"; // "all" | "active" | "trap"
let activeBinFilter = null; // id 0..7 vindo da Fig. 1
let brushSelectedUsernames = null; // Set ou null
let activeProfileUser = "Alexy";
let zoomRange3 = null; // [startIdx, endIdx] na Fig. 5 & 6

const EXAMPLE_USERS = [
  { u: "Alexy", tag: "Alexy (−1,47M)", isLoss: true },
  { u: "maras", tag: "maras (62,5% vit · −752k)", isLoss: true },
  { u: "meanmachine1", tag: "meanmachine1 (75,7% vit · −61k)", isLoss: true },
  { u: "char999", tag: "char999 (68,2% vit · −75k)", isLoss: true },
  { u: "allg1124", tag: "allg1124 (+3,18M)", isLoss: false }
];

function getPalette() {
  return isColorblindMode ? {
    navy: "#132a46",
    win: "#0072B2",
    winSoft: "#6BAED6",
    winBg: "#EBF5FB",
    winArea: "rgba(0, 114, 178, 0.12)",
    winZone: "rgba(0, 114, 178, 0.05)",
    winTooltip: "#7dd3fc",
    loss: "#D55E00",
    lossSoft: "#F39C6B",
    lossBg: "#FDF2E9",
    lossArea: "rgba(213, 94, 0, 0.14)",
    lossZone: "rgba(213, 94, 0, 0.05)",
    lossTooltip: "#fdba74",
    instant: "#993D00",
    chase: "#E69F00",
    chaseBg: "#FFFBEB",
    chaseStroke: "#78350F",
    moderate: "#0072B2",
    occasional: "#94a3b8",
    neutral: "#132a46",
    muted: "#475569",
    grid: "#dce3ea"
  } : {
    navy: "#132a46",
    win: "#245c8c",
    winSoft: "#7ab0d6",
    winBg: "#eaf2f9",
    winArea: "rgba(36, 92, 140, 0.12)",
    winZone: "rgba(36, 92, 140, 0.04)",
    winTooltip: "#93c5fd",
    loss: "#c2410c",
    lossSoft: "#ea8c62",
    lossBg: "#fff3ed",
    lossArea: "rgba(194, 65, 12, 0.13)",
    lossZone: "rgba(194, 65, 12, 0.05)",
    lossTooltip: "#fdba74",
    instant: "#9a3412",
    chase: "#d97706",
    chaseBg: "#fef7e6",
    chaseStroke: "#78350F",
    moderate: "#245c8c",
    occasional: "#94a3b8",
    neutral: "#132a46",
    muted: "#64748b",
    grid: "#dce3ea"
  };
}

function toggleColorblindMode() {
  isColorblindMode = !isColorblindMode;
  d3.select("body").classed("colorblind-mode", isColorblindMode);
  const btn = d3.select("#btn-toggle-cb");
  if (!btn.empty()) {
    btn.classed("active", isColorblindMode);
    btn.text(isColorblindMode ? "Modo Padrão (SRIJ)" : "Modo Daltonismo");
  }
  const activeTab = d3.select(".tablist button.active");
  const screenId = activeTab.empty() ? "overview" : activeTab.attr("id").replace("btn-tab-", "");
  showScreen(screenId);
}

// Helper SRIJ: Pill Badge Escuro (#132a46) com valor branco em destaque sobre gráficos
function drawSrijPillBadge(parent, x, y, text, fill = "#132a46") {
  const padX = 8;
  const h = 20;
  const w = Math.max(46, text.length * 6.8 + padX * 2);
  const g = parent.append("g").attr("transform", `translate(${x - w / 2}, ${y - h / 2})`).style("pointer-events", "none");
  g.append("rect")
    .attr("width", w)
    .attr("height", h)
    .attr("rx", 3)
    .attr("fill", fill);
  g.append("text")
    .attr("x", w / 2)
    .attr("y", h / 2 + 4)
    .attr("text-anchor", "middle")
    .attr("font-size", "10.5px")
    .attr("font-weight", "700")
    .attr("fill", "#ffffff")
    .text(text);
}

// ==========================================
// EXPLICAÇÕES DOS KPIS DEDICADAS À FAMÍLIA
// ==========================================
const KPI_EXPLANATIONS = {
  "q1": {
    title: "Quem Ganha no Bustabit? (O Mito do Vencedor)",
    body: `
      <p><strong>A Verdade:</strong> Entre os jogadores habituais (&ge;20 rondas), apenas cerca de <strong>12%</strong> terminam positivos nesta amostra — e os grandes ganhos concentram-se em casos isolados.</p>
      <p><strong>O Isco Psicológico:</strong> Existe apenas 1 caso extremo de lucro (+3,18M bits por <em>allg1124</em>). Estes casos são usados para alimentar a ilusão de lucro fácil.</p>
      <p><strong>Impacto na Família:</strong> Para um apostador ganhar milhões pontualmente, centenas de outros jogadores acumulam perdas contínuas.</p>
    `
  },
  "q2": {
    title: "Quem Perde? (A Esmagadora Maioria)",
    body: `
      <p><strong>A Verdade:</strong> Ao remover apenas ~1% de apostas gigantes (&gt;50.000 bits), o saldo coletivo de todas as restantes 49.507 jogadas comuns afunda para <strong>−1,29 milhões de bits</strong>.</p>
      <p><strong>Impacto na Família:</strong> A perda não é «falta de sorte» nem erro pontual — é a consequência matemática da vantagem estrutural da casa.</p>
    `
  },
  "q3": {
    title: "Quem Perde Mais? (O Preço da Persistência)",
    body: `
      <p><strong>O Caso Alexy:</strong> O maior perdedor desta amostra perdeu <strong>−1,47 milhões de bits</strong> em apenas 47 rondas, ao escalar apostas até 1.000.000 bits após derrotas.</p>
      <p><strong>Impacto na Família:</strong> Quem joga mais rondas e aumenta o valor apostado para tentar recuperar perdas está no grupo de maior risco financeiro.</p>
    `
  },
  "q4": {
    title: "Porque Perdem Sempre? (A Anatomia da Armadilha)",
    body: `
      <p><strong>1. Rebentamentos &lt; 2,00× (51,1%):</strong> Mais de metade das 42.152 rondas únicas cortam antes de duplicar.</p>
      <p><strong>2. Cortes Instantâneos &le; 1,00× (889 rondas):</strong> É matematicamente impossível retirar a tempo; perde-se 100% no arranque.</p>
      <p><strong>3. Assimetria Fatal:</strong> A saída mediana é de 1,20× (+20%), mas perder custa −100%. Uma derrota apaga ~4 a 5 vitórias típicas.</p>
      <p><strong>4. Loss Chasing / Martingale:</strong> Aumentar a aposta após perder transforma uma série normal de derrotas numa perda catastrófica.</p>
    `
  },
  "top-loser": {
    title: "Maior Prejuízo Individual Registado",
    body: `<p><strong>Alexy:</strong> Perdeu −1.465.228 bits em 47 rondas. Entrou num ciclo violento de Martingale onde chegou a arriscar 1.000.000 bits numa única jogada.</p>`
  },
  "top-winner": {
    title: "Maior Vencedor Atípico (Outlier)",
    body: `<p><strong>allg1124:</strong> Saldo de +3,18M bits em 101 jogos. Um caso de altíssimo risco que distorce as médias globais e tende a reverter com exposição contínua.</p>`
  },
  "avg-bet": {
    title: "Aposta Média Global",
    body: `<p>Média do valor colocado em risco por aposta em toda a amostra. Compare este valor com as apostas observadas no Raio-X individual.</p>`
  },
  "avg-balance": {
    title: "Saldo Médio por Conta",
    body: `<p>Expectativa matemática média por conta na amostra. Confirma que, em média, entrar no jogo resulta em perda financeira líquida.</p>`
  },
  "prof-games": {
    title: "Rondas na Amostra",
    body: `<p>Número de apostas observadas para este jogador nesta amostra aleatória de 50.000 registos. Jogadores com &ge;20 rondas revelam padrões comportamentais consistentes.</p>`
  },
  "prof-total-bet": {
    title: "Volume Total em Risco",
    body: `<p>Soma de todo o capital arriscado pelo jogador nas rondas observadas. Mesmo com saldo próximo de zero, volumes altos mostram enorme exposição ao risco.</p>`
  },
  "prof-balance": {
    title: "Saldo Líquido Acumulado",
    body: `<p>A prova objetiva: soma real de lucros e perdas (com registos <code>NA</code> contabilizados rigorosamente como perda de 100% da aposta).</p>`
  },
  "prof-win-rate": {
    title: "Taxa de Vitória (%)",
    body: `<p>Percentagem de apostas ganhas. Muitos jogadores com 60%–75% de vitórias têm prejuízo pesado porque ganham trocos e perdem apostas grandes.</p>`
  },
  "prof-chase": {
    title: "Perseguição de Perdas (Loss Chasing / Martingale)",
    body: `<p><strong>Sinal de Alarme:</strong> Mede a subida do valor apostado imediatamente após uma derrota. Triângulos âmbar (&#9650;) na Fig. 5 assinalam cada uma dessas escaladas.</p>`
  },
  "prof-max-bet": {
    title: "Maior Aposta Única",
    body: `<p>Pico máximo colocado em risco numa só ronda. Comparado com a aposta mínima, revela escaladas de desespero (<em>tilt</em>).</p>`
  },
  "chart-cum": {
    title: "Fig. 2 · Evolução do Saldo Coletivo",
    body: `<p>Acompanha a soma acumulada dos resultados diários. No modo <strong>Sem Baleias (&le;50k)</strong>, vê-se a queda constante das apostas comuns até <strong>−1,29M bits</strong>.</p>`
  },
  "chart-hist": {
    title: "Fig. 1 · Onde Retiram vs. Onde o Jogo Rebenta",
    body: `<p>As barras superiores mostram onde os vencedores fizeram <em>Cash Out</em>; as inferiores mostram onde cada uma das 42.152 rondas únicas cortou. Clique em qualquer barra para filtrar a Secção 2.</p>`
  },
  "chart-tiers": {
    title: "Fig. 3 · Saldo Médio por Frequência de Jogo",
    body: `<p>Agrupa os 4.149 jogadores pelo número de rondas disputadas. Demonstra que quanto maior a persistência no jogo, maior é o prejuízo médio acumulado.</p>`
  },
  "chart-scatter": {
    title: "Fig. 4 · Dispersão dos 4.149 Jogadores",
    body: `<p><strong>Quadrante da Falsa Segurança:</strong> No eixo de Taxa de Vitórias, a zona sombreada à direita (≥50% vitórias) e abaixo de 0 revela quem ganha a maioria das jogadas mas perde dinheiro.</p><p><strong>Interação:</strong> Arraste um retângulo para filtrar a tabela ou clique num ponto para abrir o Raio-X.</p>`
  },
  "chart-comp": {
    title: "Comparação Direta entre Jogadores",
    body: `<p>Confronta lado a lado volume apostado, saldo líquido, taxa de vitória e perseguição de perdas entre dois perfis reais.</p>`
  },
  "chart-prof-games": {
    title: "Fig. 5 · Aposta vs. Saldo Acumulado",
    body: `<p>O painel superior mostra quanto o jogador arriscou em cada ronda (destacando a âmbar &#9650; quando aumentou a aposta logo após perder). O painel inferior mostra o impacto no saldo acumulado. Para &gt;45 jogadas, use o mini-mapa em baixo para fazer zoom.</p>`
  },
  "chart-prof-cashout": {
    title: "Fig. 6 · Intenção (Cashed Out) vs. Realidade (Busted At)",
    body: `<p>Compara o multiplicador onde o jogador retirou (azul) contra onde a banca cortou (vermelho/laranja). Quando o corte ocorre antes do alvo pretendido, perde-se 100%.</p>`
  }
};

// ==========================================
// GESTÃO DE MODAIS
// ==========================================
function openSupportModal() { d3.select("#modal-support").classed("open", true); }
function closeSupportModal() { d3.select("#modal-support").classed("open", false); }
function openGameModal() { d3.select("#modal-game").classed("open", true); }
function closeGameModal() { d3.select("#modal-game").classed("open", false); }

function openKpiModal(key) {
  const item = KPI_EXPLANATIONS[key] || { title: "Informação", body: "<p>Informação não disponível.</p>" };
  d3.select("#modal-kpi-title").text(item.title);
  d3.select("#modal-kpi-content").html(item.body);
  d3.select("#modal-kpi").classed("open", true);
}
function closeKpiModal() { d3.select("#modal-kpi").classed("open", false); }

function closeModalOnBackdrop(event, modalId) {
  if (event.target && event.target.id === modalId) {
    d3.select("#" + modalId).classed("open", false);
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSupportModal();
    closeGameModal();
    closeKpiModal();
  }
});

// ==========================================
// ECRÃ 1: DIAGNÓSTICO INICIAL (OVERVIEW)
// ==========================================
function setWhalesFilter(enableWhales) {
  showWhales = enableWhales;
  d3.select("#btn-whales-off").classed("active", !showWhales);
  d3.select("#btn-whales-on").classed("active", showWhales);
  drawMirrorChart();
  drawCumulative();
  drawTiersChart();
}

function populateOverviewCards() {
  const S = DATA.globalStats;
  if (!S || !S.totalBets) return;

  d3.select("#ov-date-range").text(`${S.dateStart} a ${S.dateEnd} (${S.uniqueDates} dias)`);
  d3.select("#ov-ring-bets").text(`${fmtDec(S.totalBets / 1000, 1)}k`);
  d3.select("#ov-ring-players").text(fmtInt(S.totalPlayers));
  d3.select("#ov-unique-rounds").text(fmtInt(S.totalRounds));
  d3.select("#ov-win-rate").text(`${fmtDec(S.winRate, 1)}%`);
  d3.select("#ov-med-co").text(`${fmtDec(S.medCashout, 2)}×`);
  d3.select("#ov-loss-rate").text(`${fmtDec(S.lossRate, 1)}%`);

  d3.select("#ov-bullet-nowhale").html(
    `Nos <strong>${fmtDec(100 - S.whalePct, 1)}%</strong> das apostas comuns (&le;50k bits), o saldo coletivo afunda para <strong class="text-loss">${fmtBitsShort(S.nonWhalesProfit)} bits</strong>.`
  );
  d3.select("#ov-bullet-instant").html(
    `<strong>${fmtInt(S.instantBustRounds)} rondas (${fmtDec(S.instantBustPct, 1)}%)</strong> rebentam instantaneamente logo a <strong>&le; 1,00×</strong> — onde é matematicamente impossível sair.`
  );

  d3.select("#q1-winner-pct").text(`${fmtDec(100 - S.regularLosingPct, 1)}%`);
  d3.select("#q2-loss-balance").text(fmtBitsShort(S.nonWhalesProfit));
  if (S.topLoser) {
    d3.select("#q3-top-loser-val").text(fmtBitsShort(S.topLoser.balance));
    d3.select("#q3-top-loser-user").text(`${S.topLoser.username} (${fmtBitsShort(S.topLoser.balance)} bits · ${S.topLoser.games}j)`);
  }
  d3.select("#q4-bust-under2").text(`${fmtDec(S.bustsUnder2Pct, 1)}%`);
  d3.select("#q4-chase-footer").text(`${fmtDec(S.globalAfterLossPct, 1)}% sobem aposta após derrota`);

  d3.select("#whale-transparency-text").html(
    `<strong>Transparência dos totais:</strong> soma bruta das ${fmtInt(S.totalBets)} apostas = <strong class="text-win">${fmtBitsShort(S.totalProfit)} bits</strong> `
    + `(puxada por apenas <strong>${fmtInt(S.whaleBets)}</strong> apostas &gt;50k bits = ${fmtDec(S.whalePct, 2)}%). `
    + `Nos restantes <strong>${fmtDec(100 - S.whalePct, 2)}%</strong> (${fmtInt(S.noWhaleBets)} jogadas comuns), o saldo é <strong class="text-loss">${fmtBitsShort(S.nonWhalesProfit)} bits</strong>.`
  );

  const explainData = [
    {
      cls: "blue",
      title: "Porque parece que ganha",
      body: `${fmtDec(S.winRate, 1)}% das apostas ganham porque ${fmtDec(S.under150CashoutPct, 1)}% das vitórias saem antes de 1,50× (mediana ${fmtDec(S.medCashout, 2)}×).`
    },
    {
      cls: "vermilion",
      title: "Porque o dinheiro desaparece",
      body: `Cada perda tira −100% do valor apostado. E ${fmtInt(S.instantBustRounds)} rondas rebentam logo ≤1,00×, onde ninguém consegue sair.`
    },
    {
      cls: "neutral",
      title: "Explore por faixa de saída",
      body: `Clique em qualquer barra do gráfico acima para saltar para a Secção 2 e ver os jogadores reais com esse perfil de saída.`
    }
  ];

  d3.select("#vis1-explain-cards")
    .selectAll("div.explain-box")
    .data(explainData)
    .join("div")
    .attr("class", d => `explain-box ${d.cls}`)
    .html(d => `<strong>${d.title}</strong>${d.body}`);
}

/** Fig. 1 (incorporada de teste_novo): Gráfico Espelhado CashedOut (cima) vs BustedAt (baixo). */
function drawMirrorChart() {
  const container = d3.select("#vis-mirror");
  container.selectAll("*").remove();

  const bins = DATA.periodsRaw.all.bins || [];
  const S = DATA.globalStats;
  if (!bins.length) return;

  const pal = getPalette();
  const width = 980;
  const height = 435;
  const margin = { top: 24, right: 24, bottom: 52, left: 66 };
  const w = width - margin.left - margin.right;
  const h = height - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Gráfico espelhado comparando onde os jogadores retiram vs. onde o jogo rebenta");

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const data = bins.map(b => ({
    ...b,
    coPct: showWhales ? b.coAllPct : b.coNoWhalePct,
    coCount: showWhales ? b.coAllCount : b.coNoWhaleCount
  }));

  const x = d3.scaleBand().domain(data.map(d => d.label)).range([0, w]).padding(0.24);
  const y = d3.scaleLinear().domain([-44, 66]).range([h, 0]);

  const boundaryX = x(data[3].label) + x.bandwidth() + (x.step() - x.bandwidth()) * 0.5;
  g.append("rect")
    .attr("x", 0).attr("y", 0).attr("width", boundaryX).attr("height", h)
    .attr("fill", "#eef2f6").attr("rx", 4);

  const yTicks = [-40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60];
  g.append("g")
    .attr("class", "grid")
    .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-w).tickFormat(""));

  g.append("line")
    .attr("x1", boundaryX).attr("x2", boundaryX).attr("y1", 0).attr("y2", h)
    .attr("stroke", pal.muted).attr("stroke-width", 1.4).attr("stroke-dasharray", "5 4");

  // Badge SRIJ de zona < 2,00x (bem acima do rótulo 45,6%)
  g.append("rect")
    .attr("x", boundaryX * 0.5 - 92).attr("y", 6)
    .attr("width", 184).attr("height", 21).attr("rx", 3)
    .attr("fill", pal.navy);
  g.append("text")
    .attr("x", boundaryX * 0.5).attr("y", 20)
    .attr("text-anchor", "middle").attr("font-size", 10.5).attr("font-weight", 700).attr("fill", "#ffffff")
    .text("ZONA ABAIXO DE 2,00×");

  g.append("text")
    .attr("x", boundaryX - 8).attr("y", 41)
    .attr("text-anchor", "end").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.muted)
    .text(`← ${fmtDec(S.bustsUnder2Pct, 1)}% rebentam antes de 2×`);

  g.append("g")
    .call(d3.axisLeft(y).tickValues(yTicks).tickFormat(v => `${Math.abs(v)}%`))
    .selectAll("text").attr("font-size", 11).attr("fill", pal.muted);

  g.append("text")
    .attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -48)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text("← % Rondas (Rebentou)  |  % Vitórias (Retirou) →");

  const xAxis = g.append("g")
    .attr("transform", `translate(0,${h})`)
    .call(d3.axisBottom(x).tickSize(0));
  xAxis.selectAll("text")
    .attr("dy", "1.1em").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy);
  xAxis.select(".domain").remove();

  g.append("text")
    .attr("x", x(data[0].label) + x.bandwidth() / 2).attr("y", h + 31)
    .attr("text-anchor", "middle").attr("font-size", 10).attr("fill", pal.loss).attr("font-weight", 700)
    .text("(Instantâneo)");

  const topBars = g.selectAll("rect.bar-co")
    .data(data)
    .join("rect")
    .attr("class", "bar-co")
    .attr("x", d => x(d.label))
    .attr("width", x.bandwidth())
    .attr("y", d => y(d.coPct))
    .attr("height", d => Math.max(0, y(0) - y(d.coPct)))
    .attr("rx", 3)
    .attr("fill", d => (d.under2 ? pal.win : pal.winSoft))
    .style("cursor", "pointer");

  const botBars = g.selectAll("rect.bar-bu")
    .data(data)
    .join("rect")
    .attr("class", "bar-bu")
    .attr("x", d => x(d.label))
    .attr("width", x.bandwidth())
    .attr("y", y(0))
    .attr("height", d => Math.max(0, y(-d.buPct) - y(0)))
    .attr("rx", 3)
    .attr("fill", d => (d.instant ? pal.instant : d.under2 ? pal.loss : pal.lossSoft))
    .style("cursor", "pointer");

  g.selectAll("text.lbl-co")
    .data(data)
    .join("text")
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => y(d.coPct) - 6)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700)
    .attr("fill", d => (d.under2 ? pal.win : pal.muted))
    .text(d => `${fmtDec(d.coPct, 1)}%`);

  g.selectAll("text.lbl-bu")
    .data(data)
    .join("text")
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => y(-d.buPct) + 14)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700)
    .attr("fill", d => (d.under2 ? pal.loss : pal.muted))
    .text(d => `${fmtDec(d.buPct, 1)}%`);

  g.append("line")
    .attr("x1", 0).attr("x2", w).attr("y1", y(0)).attr("y2", y(0))
    .attr("stroke", pal.navy).attr("stroke-width", 1.5);

  // Caixas de anotação em zonas livres
  const boxTopX = x(data[4].label);
  const boxTopY = y(44);
  const boxTop = g.append("g").attr("transform", `translate(${boxTopX},${boxTopY})`);
  boxTop.append("rect")
    .attr("width", w - boxTopX - 6).attr("height", 60).attr("rx", 6)
    .attr("fill", pal.winBg).attr("stroke", pal.win).attr("stroke-width", 1);
  boxTop.append("text").attr("x", 12).attr("y", 19).attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.win)
    .text("ILUSÃO DAS PEQUENAS VITÓRIAS");
  boxTop.append("text").attr("x", 12).attr("y", 35).attr("font-size", 10.8).attr("fill", pal.navy)
    .text(`• ${fmtDec(S.under150CashoutPct, 1)}% das saídas ocorrem < 1,50× (mediana ${fmtDec(S.medCashout, 2)}×)`);
  boxTop.append("text").attr("x", 12).attr("y", 50).attr("font-size", 10.8).attr("fill", pal.navy)
    .text(`• Lucro típico: +${fmtDec(S.medWinRoi, 0)}% — exige ~4 a 5 vitórias p/ cobrir 1 derrota`);

  const boxBotX = x(data[1].label) + 4;
  const boxBotY = y(-23.5);
  const boxBot = g.append("g").attr("transform", `translate(${boxBotX},${boxBotY})`);
  boxBot.append("rect")
    .attr("width", 435).attr("height", 50).attr("rx", 6)
    .attr("fill", pal.lossBg).attr("stroke", pal.loss).attr("stroke-width", 1);
  boxBot.append("text").attr("x", 12).attr("y", 18).attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.loss)
    .text("REALIDADE DO CORTE AUTOMÁTICO");
  boxBot.append("text").attr("x", 12).attr("y", 33).attr("font-size", 10.6).attr("fill", pal.navy)
    .text(`• ${fmtInt(S.instantBustRounds)} rondas (${fmtDec(S.instantBustPct, 1)}%) rebentam logo ≤1,00×: impossível ganhar`);
  boxBot.append("text").attr("x", 12).attr("y", 45).attr("font-size", 10.6).attr("fill", pal.navy)
    .text("• Clique em qualquer barra para ver os jogadores desse perfil →");

  g.append("path")
    .attr("d", `M ${x(data[0].label) + x.bandwidth() * 0.5},${y(-3.8)} Q ${x(data[0].label) + x.bandwidth() * 0.5},${y(-31)} ${boxBotX - 4},${y(-31)}`)
    .attr("fill", "none").attr("stroke", pal.loss).attr("stroke-width", 1.3).attr("stroke-dasharray", "3 2");

  function bindEvents(sel) {
    sel.on("mousemove", (event, d) => {
      showTooltip(
        `<div class="tt-title">Faixa ${d.label} (${d.sub})</div>`
        + `<div><strong style="color:${pal.winTooltip};">Retiraram aqui:</strong> ${fmtDec(d.coPct, 1)}% das vitórias (${fmtInt(d.coCount)} apostas)</div>`
        + `<div><strong style="color:${pal.lossTooltip};">Rebentaram aqui:</strong> ${fmtDec(d.buPct, 1)}% das rondas (${fmtInt(d.buCount)} de ${fmtInt(S.totalRounds)})</div>`
        + `<div style="margin-top:5px;color:#cbd5e1;">Clique para filtrar jogadores na Secção 2 &rarr;</div>`,
        event
      );
    })
    .on("mouseleave", hideTooltip)
    .on("click", (_e, d) => {
      activeBinFilter = d.id;
      activeSegment = "all";
      brushSelectedUsernames = null;
      showScreen("players");
    });
  }

  bindEvents(topBars);
  bindEvents(botBars);
}

/** Fig. 2: Evolução do Saldo Coletivo com Pill Badges SRIJ. */
function drawCumulative() {
  const container = d3.select("#vis-cumulative");
  container.html("");

  const width = 540;
  const height = 270;
  const margin = { top: 32, right: 32, bottom: 38, left: 70 };

  const svg = container.append("svg").attr("viewBox", [0, 0, width, height]);
  const parseDate = d3.timeParse("%Y-%m-%d");
  const rawSeries = showWhales
    ? DATA.periodsRaw.all.dailyWithWhales
    : DATA.periodsRaw.all.dailyWithoutWhales;

  const series = (rawSeries || [])
    .map(d => ({ dt: parseDate(d.date), cum: d.cum }))
    .filter(d => d.dt instanceof Date && !isNaN(d.dt) && !isNaN(d.cum));

  if (!series.length) return;

  const x = d3.scaleTime()
    .domain(d3.extent(series, d => d.dt))
    .range([margin.left, width - margin.right]);

  const minVal = Math.min(0, d3.min(series, d => d.cum) || 0);
  const maxVal = Math.max(0, d3.max(series, d => d.cum) || 0);

  const y = d3.scaleLinear()
    .domain([minVal * 1.18, Math.max(100000, maxVal * 1.18)])
    .range([height - margin.bottom, margin.top]);

  svg.selectAll("line.grid-line")
    .data(y.ticks(5))
    .join("line")
    .attr("class", "grid-line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", d => y(d)).attr("y2", d => y(d));

  const zeroY = y(0);
  const pal = getPalette();

  svg.append("line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", zeroY).attr("y2", zeroY)
    .attr("stroke", pal.muted).attr("stroke-dasharray", "4,4").attr("stroke-width", 1.4);

  svg.append("text")
    .attr("x", margin.left + 6).attr("y", zeroY - 5)
    .attr("font-size", "10px").attr("font-weight", "600").attr("fill", pal.muted)
    .text("0 bits (Equilíbrio)");

  const area = d3.area()
    .x(d => x(d.dt))
    .y0(zeroY)
    .y1(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(series)
    .attr("fill", showWhales ? pal.winArea : pal.lossArea)
    .attr("d", area);

  const line = d3.line()
    .x(d => x(d.dt))
    .y(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(series)
    .attr("fill", "none")
    .attr("stroke", showWhales ? pal.win : pal.navy)
    .attr("stroke-width", 2.4)
    .attr("d", line);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.timeFormat("%d %b")).tickSize(0).tickPadding(8));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => fmtBitsAxis(d) + " b").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  const step = Math.max(1, Math.floor(series.length / 8));
  svg.selectAll("circle.cum-dot")
    .data(series.filter((d, i) => i % step === 0 || i === series.length - 1))
    .join("circle")
    .attr("class", "cum-dot")
    .attr("cx", d => x(d.dt))
    .attr("cy", d => y(d.cum))
    .attr("r", 4.2)
    .attr("fill", showWhales ? pal.win : pal.loss)
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 1.2)
    .on("mousemove", (event, d) => {
      const label = showWhales
        ? `<br><span style='color:${pal.winTooltip};'>Com apostas gigantes (&gt;50k) incluídas</span>`
        : `<br><span style='color:${pal.lossTooltip};'>Prejuízo real das apostas comuns</span>`;
      showTooltip(`<strong>Data: ${d3.timeFormat("%d/%m/%Y")(d.dt)}</strong><br>Saldo Acumulado: <strong>${fmtBits(d.cum)}</strong>${label}`, event);
    })
    .on("mouseleave", hideTooltip);

  // Pill Badge estilo SRIJ no ponto final
  const last = series[series.length - 1];
  const badgeX = Math.min(width - margin.right - 34, x(last.dt) - 6);
  const badgeY = Math.max(margin.top + 8, Math.min(height - margin.bottom - 14, y(last.cum) + (last.cum < 0 ? 18 : -18)));
  svg.append("line")
    .attr("x1", x(last.dt)).attr("y1", y(last.cum))
    .attr("x2", badgeX).attr("y2", badgeY)
    .attr("stroke", pal.navy).attr("stroke-width", 1);
  drawSrijPillBadge(svg, badgeX, badgeY, fmtBitsShort(last.cum), last.cum < 0 ? pal.loss : pal.navy);
}

/** Fig. 3: Saldo Médio por Frequência de Jogo. */
function drawTiersChart() {
  const container = d3.select("#vis-tiers");
  container.html("");

  const pal = getPalette();
  const width = 540;
  const height = 270;
  const margin = { top: 24, right: 24, bottom: 38, left: 162 };

  const svg = container.append("svg").attr("viewBox", [0, 0, width, height]);
  const players = (DATA.playersRaw || []).filter(p => showWhales || !p.hasWhale);
  if (!players.length) return;

  const tiers = [
    { label: "1 a 4 Jogos (Início)", min: 1, max: 4, players: [] },
    { label: "5 a 19 Jogos (Casual)", min: 5, max: 19, players: [] },
    { label: "20 a 49 Jogos (Regular)", min: 20, max: 49, players: [] },
    { label: "50+ Jogos (Frequente)", min: 50, max: Infinity, players: [] }
  ];

  players.forEach(p => {
    const t = tiers.find(tier => p.games >= tier.min && p.games <= tier.max);
    if (t) t.players.push(p);
  });

  const tierData = tiers.map(t => {
    const count = t.players.length;
    const losingCount = t.players.filter(p => p.balance < 0).length;
    const losingPct = count > 0 ? (losingCount / count) * 100 : 0;
    const totalBal = t.players.reduce((sum, p) => sum + p.balance, 0);
    const avgBal = count > 0 ? totalBal / count : 0;
    return { label: t.label, count, losingPct, avgBal };
  });

  const y = d3.scaleBand()
    .domain(tierData.map(d => d.label))
    .range([margin.top, height - margin.bottom])
    .padding(0.32);

  const minBal = Math.min(0, d3.min(tierData, d => d.avgBal) || -5000);
  const maxBal = Math.max(0, d3.max(tierData, d => d.avgBal) || 0);

  const x = d3.scaleLinear()
    .domain([minBal * 1.32, Math.max(2500, maxBal * 1.32)])
    .range([margin.left, width - margin.right]);

  svg.selectAll("line.grid-line")
    .data(x.ticks(5))
    .join("line")
    .attr("class", "grid-line")
    .attr("x1", d => x(d)).attr("x2", d => x(d))
    .attr("y1", margin.top).attr("y2", height - margin.bottom);

  svg.append("line")
    .attr("x1", x(0)).attr("x2", x(0))
    .attr("y1", margin.top).attr("y2", height - margin.bottom)
    .attr("stroke", pal.navy).attr("stroke-dasharray", "4,3").attr("stroke-width", 1.3);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).tickSize(0).tickPadding(10))
    .selectAll("text").style("font-size", "11px").style("font-weight", "600").style("fill", pal.navy);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d => fmtBitsAxis(d) + " b").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  svg.selectAll("rect.tier-bar")
    .data(tierData)
    .join("rect")
    .attr("class", "tier-bar")
    .attr("y", d => y(d.label))
    .attr("x", d => Math.min(x(0), x(d.avgBal)))
    .attr("height", y.bandwidth())
    .attr("width", d => Math.max(2, Math.abs(x(d.avgBal) - x(0))))
    .attr("fill", d => (d.avgBal < 0 ? pal.loss : pal.win))
    .attr("rx", 3)
    .on("mousemove", (event, d) => {
      showTooltip(
        `<div class="tt-title">${d.label} (${fmtInt(d.count)} jogadores)</div>`
        + `Saldo Médio: <strong style='color:${d.avgBal < 0 ? pal.lossTooltip : pal.winTooltip};'>${fmtBits(d.avgBal)}</strong><br>`
        + `Jogadores no Prejuízo: <strong>${fmtDec(d.losingPct, 1)}%</strong>`,
        event
      );
    })
    .on("mouseleave", hideTooltip);

  svg.selectAll("text.tier-val")
    .data(tierData)
    .join("text")
    .attr("y", d => y(d.label) + y.bandwidth() / 2 + 4)
    .attr("x", d => {
      if (d.avgBal < 0) {
        const spaceLeft = x(d.avgBal) - margin.left;
        return spaceLeft >= 110 ? x(d.avgBal) - 8 : x(0) + 8;
      }
      return x(d.avgBal) + 8;
    })
    .attr("text-anchor", d => {
      if (d.avgBal < 0) {
        const spaceLeft = x(d.avgBal) - margin.left;
        return spaceLeft >= 110 ? "end" : "start";
      }
      return "start";
    })
    .attr("font-size", "10.5px")
    .attr("font-weight", "700")
    .attr("fill", d => (d.avgBal < 0 ? pal.loss : pal.win))
    .text(d => `${fmtBitsShort(d.avgBal)} (${Math.round(d.losingPct)}% perd.)`);
}

// ==========================================
// ECRÃ 2: TODOS OS 4.149 JOGADORES + FALSA SEGURANÇA
// ==========================================
function getFilteredPlayersList() {
  const typeFilter = d3.select("#filter-type").property("value");
  const multFilter = d3.select("#filter-mult").property("value");

  return DATA.playersRaw.filter(p => {
    if (activeSegment === "active" && p.games < 20) return false;
    if (activeSegment === "trap" && !(p.games >= 20 && p.winRate >= 50 && p.balance < 0)) return false;
    if (activeBinFilter !== null && p.medCoBin !== activeBinFilter) return false;
    if (typeFilter !== "all" && p.type !== typeFilter) return false;
    if (multFilter !== "all" && p.multGroup !== multFilter) return false;
    return true;
  });
}

function syncVis2Controls() {
  d3.selectAll("[data-segment]").classed("active", false).classed("active-alert", false);
  const segBtn = d3.select(`[data-segment="${activeSegment}"]`);
  segBtn.classed(activeSegment === "trap" ? "active-alert" : "active", true);

  const yMode = d3.select("#scatter-y-scale").property("value");
  d3.select("#vis2-scale-warning").style("display", yMode === "symlog" ? "flex" : "none");

  if (activeBinFilter !== null) {
    const bin = DATA.periodsRaw.all.bins[activeBinFilter];
    const cnt = getFilteredPlayersList().length;
    d3.select("#vis2-crossfilter-banner").style("display", "flex");
    d3.select("#vis2-crossfilter-text").html(
      `<strong>Filtro vindo da Fig. 1:</strong> a mostrar apenas jogadores cuja saída mediana cai em <strong>${bin ? bin.label : ""}</strong> (${fmtInt(cnt)} contas).`
    );
  } else {
    d3.select("#vis2-crossfilter-banner").style("display", "none");
  }
}

function setSegmentFilter(seg) {
  activeSegment = seg;
  brushSelectedUsernames = null;
  applyFilters();
}

function clearBinFilter() {
  activeBinFilter = null;
  brushSelectedUsernames = null;
  applyFilters();
}

function applyFilters() {
  filteredPlayers = getFilteredPlayersList();
  syncVis2Controls();
  drawScatter();
  const displayList = brushSelectedUsernames
    ? filteredPlayers.filter(p => brushSelectedUsernames.has(p.username))
    : filteredPlayers;
  updateTable(displayList);
  updateSelectionKpis(displayList);
}

function resetFiltersAndBrush() {
  activeSegment = "all";
  activeBinFilter = null;
  brushSelectedUsernames = null;
  d3.select("#filter-type").property("value", "all");
  d3.select("#filter-mult").property("value", "all");
  d3.select("#scatter-x-axis").property("value", "winRate");
  d3.select("#scatter-y-scale").property("value", "symlog");
  d3.select("#chk-spread").property("checked", true);
  applyFilters();
}

function updateSelectionKpis(list) {
  const count = list.length;
  const losingCount = list.filter(p => p.balance < 0).length;
  const losingPct = count > 0 ? (losingCount / count) * 100 : 0;
  const paradoxCount = list.filter(p => p.winRate >= 50 && p.balance < 0).length;
  const totalBal = list.reduce((acc, p) => acc + p.balance, 0);
  const avgBal = count > 0 ? totalBal / count : 0;
  const totalBet = list.reduce((acc, p) => acc + p.totalBet, 0);
  const weightedRoi = totalBet > 0 ? (totalBal / totalBet) * 100 : 0;

  d3.select("#sel-count").text(`${fmtInt(count)} contas`);
  d3.select("#sel-losing-pct")
    .attr("class", "selection-kpi-val " + (losingPct >= 60 ? "text-loss" : ""))
    .text(`${fmtDec(losingPct, 1)}% (${fmtInt(losingCount)})`);
  d3.select("#sel-paradox-pct")
    .text(`${fmtInt(paradoxCount)} (${count ? fmtDec((paradoxCount / count) * 100, 1) : "0,0"}%)`);
  d3.select("#sel-avg-bal")
    .attr("class", "selection-kpi-val " + (avgBal < 0 ? "text-loss" : "text-win"))
    .text(`${fmtBitsShort(avgBal)} b (${fmtSignedDec(weightedRoi, 1)}% ROI)`);
}

function drawScatter() {
  const container = d3.select("#vis-scatter");
  container.html("");

  syncVis2Controls();

  const xMetric = d3.select("#scatter-x-axis").property("value") || "winRate";
  const yScaleType = d3.select("#scatter-y-scale").property("value") || "symlog";
  const spreadLowN = d3.select("#chk-spread").property("checked");
  const isRoi = yScaleType === "roi";
  const isWinRateX = xMetric === "winRate";

  let dataset = filteredPlayers.length || activeSegment !== "all" || activeBinFilter !== null
    ? filteredPlayers
    : DATA.playersRaw;

  let plotData = dataset;
  if (yScaleType === "linear-no-outlier") {
    plotData = dataset.filter(d => d.balance < 2000000);
  }

  const width = 760;
  const height = 470;
  const margin = { top: 22, right: 24, bottom: 48, left: 72 };
  const w = width - margin.left - margin.right;
  const h = height - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Dispersão interativa dos jogadores");

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const pal = getPalette();

  // Escala X
  let x;
  const getXVal = (d) => {
    if (isWinRateX) return spreadLowN ? d.wrPlot : d.winRate;
    return d[xMetric];
  };

  if (isWinRateX) {
    x = d3.scaleLinear().domain([-4, 104]).range([0, w]);
  } else {
    const xMax = d3.max(plotData, d => d[xMetric]) || 10;
    x = d3.scaleLinear().domain([0, xMax * 1.06]).range([0, w]);
  }

  // Escala Y
  const ROI_MIN = -108;
  const ROI_MAX = 160;
  let y;
  let yTicks;

  if (isRoi) {
    y = d3.scaleLinear().domain([ROI_MIN, ROI_MAX]).range([h, 0]);
    yTicks = [-100, -50, -25, 0, 25, 50, 100, 150];
  } else if (yScaleType === "symlog") {
    const yMin = d3.min(plotData, d => d.balance) || -1500000;
    const yMax = d3.max(plotData, d => d.balance) || 3200000;
    const absMax = Math.max(100000, Math.abs(yMin), Math.abs(yMax));
    y = d3.scaleSymlog().constant(400).domain([-absMax * 1.15, absMax * 1.15]).range([h, 0]);
    const candidates = [-10000000, -1000000, -100000, -10000, -1000, 0, 1000, 10000, 100000, 1000000, 10000000];
    yTicks = candidates.filter(t => Math.abs(t) <= absMax * 1.15);
  } else {
    const minB = Math.min(0, d3.min(plotData, d => d.balance) || -100000);
    const maxB = Math.max(0, d3.max(plotData, d => d.balance) || 100000);
    y = d3.scaleLinear().domain([minB * 1.15, maxB * 1.15]).range([h, 0]);
    yTicks = y.ticks(6);
  }

  const getYPos = (d) => {
    if (isRoi) {
      const clamped = Math.max(ROI_MIN + 2, Math.min(ROI_MAX - 5, d.roi));
      return y(clamped);
    }
    return y(d.balance);
  };

  // Bandas horizontais por década na symlog
  if (yScaleType === "symlog") {
    const bands = [[1000, 10000], [100000, 1000000], [-10000, -1000], [-1000000, -100000]];
    bands.forEach(([lo, hi]) => {
      const yTop = y(hi);
      const yBot = y(lo);
      if (yBot > yTop) {
        g.append("rect")
          .attr("x", 0).attr("y", Math.max(0, yTop))
          .attr("width", w).attr("height", Math.max(0, Math.min(h, yBot) - Math.max(0, yTop)))
          .attr("fill", "#eef2f6").attr("opacity", 0.75);
      }
    });
  }

  // Quadrante da Falsa Segurança (quando Eixo X = WinRate)
  const zeroY = y(0);
  if (isWinRateX && zeroY < h) {
    g.append("rect")
      .attr("x", x(50)).attr("y", zeroY)
      .attr("width", w - x(50)).attr("height", Math.max(0, h - zeroY))
      .attr("fill", pal.lossZone);
  }

  // Grelha
  g.append("g").attr("class", "grid").call(d3.axisLeft(y).tickValues(yTicks).tickSize(-w).tickFormat(""));
  g.append("g").attr("class", "grid").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(6).tickSize(-h).tickFormat(""));

  // Linhas de referência
  g.append("line")
    .attr("x1", 0).attr("x2", w).attr("y1", zeroY).attr("y2", zeroY)
    .attr("stroke", pal.navy).attr("stroke-width", 1.4);

  if (isWinRateX) {
    g.append("line")
      .attr("x1", x(50)).attr("x2", x(50)).attr("y1", 0).attr("y2", h)
      .attr("stroke", pal.muted).attr("stroke-width", 1.2).attr("stroke-dasharray", "5 4");
  }

  // Eixos
  g.append("g")
    .call(d3.axisLeft(y).tickValues(yTicks).tickFormat(v => isRoi ? `${v > 0 ? "+" : ""}${v}%` : fmtBitsAxis(v)))
    .selectAll("text").attr("font-size", 10.5).attr("fill", pal.muted);

  const xAxisGen = isWinRateX
    ? d3.axisBottom(x).tickValues([0, 20, 40, 50, 60, 80, 100]).tickFormat(v => `${v}%`)
    : d3.axisBottom(x).ticks(6).tickFormat(v => xMetric === "totalBet" ? fmtBitsAxis(v).replace("+", "") : v);

  g.append("g")
    .attr("transform", `translate(0,${h})`)
    .call(xAxisGen)
    .selectAll("text").attr("font-size", 11).attr("fill", pal.muted);

  g.append("text")
    .attr("x", w / 2).attr("y", h + 38)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text(isWinRateX ? "% de apostas em que o jogador ganhou (Win Rate)" : xMetric === "games" ? "Número de Jogos Disputados" : "Volume Total Apostado (Bits)");

  g.append("text")
    .attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -54)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text(isRoi ? "Retorno médio sobre o apostado (% linear)" : "Saldo líquido real (bits)");

  // Caixa explicativa do Quadrante Falsa Segurança
  if (isWinRateX) {
    const act50 = plotData.filter(p => p.games >= 20 && p.winRate >= 50);
    const act50Loss = act50.filter(p => p.balance < 0);
    const pctTrap = act50.length ? (act50Loss.length / act50.length) * 100 : 0;

    const qBoxW = 244;
    const qBox = g.append("g").attr("transform", `translate(${w - qBoxW - 6},${h - 50})`);
    qBox.append("rect")
      .attr("width", qBoxW).attr("height", 42).attr("rx", 5)
      .attr("fill", pal.lossBg).attr("stroke", pal.loss).attr("stroke-width", 1);
    qBox.append("text").attr("x", 9).attr("y", 15).attr("font-size", 9.5).attr("font-weight", 700).attr("fill", pal.loss)
      .text("QUADRANTE «FALSA SEGURANÇA»");
    qBox.append("text").attr("x", 9).attr("y", 31).attr("font-size", 9.8).attr("font-weight", 700).attr("fill", pal.navy)
      .text(act50.length
        ? `≥50% vit. (${act50.length}): ${act50Loss.length} (${fmtDec(pctTrap, 1)}%) perdem!`
        : "Sem habituais ≥50% neste filtro");
  }

  // Brush 2D atrás dos pontos clicáveis
  const brush = d3.brush()
    .extent([[0, 0], [w, h]])
    .on("end", (event) => {
      if (!event.selection) {
        if (brushSelectedUsernames !== null) {
          brushSelectedUsernames = null;
          updateBrushVisuals();
          updateTable(plotData);
          updateSelectionKpis(plotData);
        }
        return;
      }
      const [[x0, y0], [x1, y1]] = event.selection;
      const nextSet = new Set();
      const selectedList = [];
      plotData.forEach(p => {
        const px = x(getXVal(p));
        const py = getYPos(p);
        if (px >= x0 && px <= x1 && py >= y0 && py <= y1) {
          nextSet.add(p.username);
          selectedList.push(p);
        }
      });
      brushSelectedUsernames = nextSet;
      updateBrushVisuals();
      updateTable(selectedList);
      updateSelectionKpis(selectedList);
    });

  g.append("g").attr("class", "brush").call(brush);

  const symbolTypes = {
    "Alto Risco": d3.symbolTriangle,
    "Moderado": d3.symbolCircle,
    "Ocasional": d3.symbolSquare
  };
  const colors = {
    "Alto Risco": pal.loss,
    "Moderado": pal.win,
    "Ocasional": pal.occasional
  };

  const casual = plotData.filter(p => p.type === "Ocasional");
  const active = plotData.filter(p => p.type !== "Ocasional");

  const casualSel = g.append("g").selectAll("path.dot-casual")
    .data(casual, d => d.username)
    .join("path")
    .attr("transform", d => `translate(${x(getXVal(d))},${getYPos(d)})`)
    .attr("d", () => d3.symbol().type(d3.symbolSquare).size(22)())
    .attr("fill", pal.occasional)
    .style("cursor", "pointer");

  const activeSel = g.append("g").selectAll("path.dot-active")
    .data(active, d => d.username)
    .join("path")
    .attr("transform", d => `translate(${x(getXVal(d))},${getYPos(d)})`)
    .attr("d", d => {
      const size = Math.max(30, Math.min(130, Math.sqrt(d.totalBet) * 1.4));
      return d3.symbol().type(symbolTypes[d.type] || d3.symbolCircle).size(size)();
    })
    .attr("fill", d => colors[d.type] || pal.navy)
    .attr("stroke", d => (d.username === activeProfileUser ? pal.navy : "#ffffff"))
    .attr("stroke-width", d => (d.username === activeProfileUser ? 2 : 0.7))
    .style("cursor", "pointer");

  function updateBrushVisuals() {
    const hasBrush = brushSelectedUsernames !== null;
    casualSel.attr("opacity", d => (!hasBrush || brushSelectedUsernames.has(d.username) ? 0.35 : 0.05));
    activeSel.attr("opacity", d => (!hasBrush || brushSelectedUsernames.has(d.username) ? 0.85 : 0.08));
  }
  updateBrushVisuals();

  // Callouts nos casos ilustrativos quando em WinRate + symlog
  if (isWinRateX && yScaleType === "symlog") {
    const pinOffsets = {
      allg1124: [-14, 14, "end"],
      Alexy: [-14, 14, "end"],
      maras: [-14, -18, "end"],
      char999: [12, -8, "start"],
      meanmachine1: [12, 8, "start"]
    };
    const visibleMap = new Map(plotData.map(p => [p.username, p]));
    EXAMPLE_USERS.forEach(({ u }) => {
      const p = visibleMap.get(u);
      if (!p) return;
      const [dx, dy, anchor] = pinOffsets[u];
      const px = x(getXVal(p));
      const py = getYPos(p);
      const col = p.balance >= 0 ? pal.win : pal.loss;
      const lbl = g.append("g").style("pointer-events", "none");
      lbl.append("line").attr("x1", px).attr("y1", py).attr("x2", px + dx).attr("y2", py + dy)
        .attr("stroke", col).attr("stroke-width", 1.1);
      lbl.append("text")
        .attr("x", px + dx + (anchor === "end" ? -3 : 3))
        .attr("y", py + dy + 3)
        .attr("text-anchor", anchor)
        .attr("font-size", 10).attr("font-weight", 700).attr("fill", pal.navy)
        .text(`${p.username} (${fmtBitsShort(p.balance)})`);
    });
  }

  function bindPointEvents(sel) {
    sel.on("mousemove", (event, d) => {
      const lcPct = d.totLoss > 0 ? (d.upLoss / d.totLoss) * 100 : 0;
      const badgeCls = d.riskLevel === "CRÍTICO" ? "badge-danger" : d.riskLevel === "ELEVADO" ? "badge-warning" : "badge-neutral";
      showTooltip(
        `<div class="tt-title">${d.username} (${d.type})</div>`
        + `Risco Familiar: <span class="comp-badge ${badgeCls}">${d.riskLevel}</span><br>`
        + `Jogos: <strong>${fmtInt(d.games)}</strong> · Vitórias: <strong>${fmtDec(d.winRate, 1)}%</strong><br>`
        + `Saldo: <strong style="color:${d.balance < 0 ? pal.lossTooltip : pal.winTooltip};">${fmtBits(d.balance)}</strong> (${fmtSignedDec(d.roi, 1)}%)<br>`
        + `Apostado: ${fmtInt(d.totalBet)} bits<br>`
        + (d.totLoss > 0 ? `Subiu após perder: <strong>${fmtDec(lcPct, 0)}%</strong> (${d.upLoss}/${d.totLoss})<br>` : "")
        + `<span style="font-size:10.5px; color:#cbd5e1;">Clique para abrir o Raio-X &rarr;</span>`,
        event
      );
    })
    .on("mouseleave", hideTooltip)
    .on("click", (_e, d) => openProfile(d.username));
  }

  bindPointEvents(casualSel);
  bindPointEvents(activeSel);
}

function updateTable(list) {
  const sorted = [...list].sort((a, b) => a.balance - b.balance).slice(0, 60);
  d3.select("#table-count").text(`Top ${sorted.length} de ${fmtInt(list.length)} (por prejuízo) · clique p/ Raio-X`);

  const tbody = d3.select("#table-body");
  tbody.html("");

  sorted.forEach(p => {
    const tr = tbody.append("tr")
      .attr("class", p.username === activeProfileUser ? "is-selected-row" : "")
      .on("click", () => openProfile(p.username));
    tr.append("td").html(`<strong>${p.username}</strong>`);
    const badgeClass = p.riskLevel === "CRÍTICO" ? "badge-danger" : p.riskLevel === "ELEVADO" ? "badge-warning" : "badge-neutral";
    tr.append("td").html(`<span class="comp-badge ${badgeClass}">${p.riskLevel}</span>`);
    tr.append("td").attr("class", "num").text(fmtInt(p.games));
    tr.append("td").attr("class", "num").text(`${Math.round(p.winRate)}%`);
    tr.append("td").attr("class", `num ${p.balance < 0 ? "text-loss" : "text-win"}`).text(fmtBitsShort(p.balance));
  });
}

// ==========================================
// COMPARAÇÃO DIRETA HEAD-TO-HEAD
// ==========================================
function setupComparisonSelectors() {
  const select1 = d3.select("#select-comp-1");
  const select2 = d3.select("#select-comp-2");
  select1.html("");
  select2.html("");

  const notable = getNotablePlayers();
  notable.forEach(p => {
    const txt = `${p.username} (${fmtBitsShort(p.balance)} b, ${p.games}j)`;
    select1.append("option").attr("value", p.username).text(txt);
    select2.append("option").attr("value", p.username).text(txt);
  });

  select1.property("value", "Alexy");
  select2.property("value", notable.find(p => p.username === "maras") ? "maras" : (notable[1] ? notable[1].username : "Alexy"));
  updateComparison();
}

function updateComparison() {
  const user1 = d3.select("#select-comp-1").property("value") || "Alexy";
  const user2 = d3.select("#select-comp-2").property("value") || "maras";
  const p1 = DATA.playersRaw.find(p => p.username === user1) || DATA.playersRaw[0];
  const p2 = DATA.playersRaw.find(p => p.username === user2) || DATA.playersRaw[1];
  if (!p1 || !p2) return;

  d3.select("#comp-head-p1").html(`<strong>${p1.username}</strong> (${p1.riskLevel}) <button class="btn-reset" style="padding:2px 7px; font-size:11px;" onclick="openProfile('${p1.username}')">Raio-X</button>`);
  d3.select("#comp-head-p2").html(`<strong>${p2.username}</strong> (${p2.riskLevel}) <button class="btn-reset" style="padding:2px 7px; font-size:11px;" onclick="openProfile('${p2.username}')">Raio-X</button>`);

  const tbody = d3.select("#compare-tbody");
  tbody.html("");

  function addRow(label, v1, v2, isLoss1 = false, isLoss2 = false) {
    const tr = tbody.append("tr");
    tr.append("td").html(`<strong>${label}</strong>`);
    tr.append("td").attr("class", isLoss1 ? "text-loss" : "").html(v1);
    tr.append("td").attr("class", isLoss2 ? "text-loss" : "").html(v2);
  }

  addRow("Rondas Disputadas", `${fmtInt(p1.games)} rondas`, `${fmtInt(p2.games)} rondas`);
  addRow("Dinheiro Total Apostado", `${fmtInt(p1.totalBet)} bits`, `${fmtInt(p2.totalBet)} bits`);
  addRow("Saldo Líquido", `${fmtBits(p1.balance)} (${fmtSignedDec(p1.roi, 1)}%)`, `${fmtBits(p2.balance)} (${fmtSignedDec(p2.roi, 1)}%)`, p1.balance < 0, p2.balance < 0);
  addRow("Taxa de Vitória (%)", `${fmtDec(p1.winRate, 1)}% (${p1.wins}V / ${p1.losses}D)`, `${fmtDec(p2.winRate, 1)}% (${p2.wins}V / ${p2.losses}D)`);
  addRow("Aposta Média / Máxima", `${fmtInt(p1.avgBet)} / ${fmtInt(p1.maxBet)} b`, `${fmtInt(p2.avgBet)} / ${fmtInt(p2.maxBet)} b`);

  const lc1 = p1.totLoss > 0 ? `${fmtDec((p1.upLoss / p1.totLoss) * 100, 0)}% (${p1.upLoss}/${p1.totLoss})` : "Sem derrotas";
  const lc2 = p2.totLoss > 0 ? `${fmtDec((p2.upLoss / p2.totLoss) * 100, 0)}% (${p2.upLoss}/${p2.totLoss})` : "Sem derrotas";
  addRow("Subiu Aposta Após Perder", `${lc1} · média ${p1.chasePct > 0 ? "+" : ""}${fmtDec(p1.chasePct, 1)}%`, `${lc2} · média ${p2.chasePct > 0 ? "+" : ""}${fmtDec(p2.chasePct, 1)}%`, p1.chasePct > 50, p2.chasePct > 50);

  const pal = getPalette();
  function getEval(p) {
    if (p.chasePct > 100 && p.balance < 0) return `<span style="color:${pal.loss}; font-weight:700;">Alerta Crítico:</span> Perseguição severa de perdas (+${fmtDec(p.chasePct, 1)}% após derrota).`;
    if (p.winRate >= 50 && p.balance < 0) return `<span style="color:${pal.loss}; font-weight:700;">Falsa Segurança:</span> Ganhou ${fmtDec(p.winRate, 1)}% das rondas mas está no vermelho por derrotas grandes.`;
    if (p.balance > 0) return `<span style="color:${pal.win}; font-weight:700;">Temporariamente Positivo:</span> Exposição contínua tende a reverter este ganho.`;
    return `Prejuízo acumulado ao longo de ${p.games} jogadas.`;
  }

  addRow("Diagnóstico Familiar", getEval(p1), getEval(p2));
}

// ==========================================
// ECRÃ 3: RAIO-X INDIVIDUAL DO JOGADOR
// ==========================================
function getNotablePlayers() {
  const losers = [...DATA.playersRaw].sort((a, b) => a.balance - b.balance).slice(0, 15);
  const winners = [...DATA.playersRaw].sort((a, b) => b.balance - a.balance).slice(0, 6);
  const active = [...DATA.playersRaw].sort((a, b) => b.games - a.games).slice(0, 10);
  const map = new Map();
  [...losers, ...active, ...winners].forEach(p => map.set(p.username, p));
  return Array.from(map.values());
}

function setupProfileDropdown() {
  const select = d3.select("#select-player");
  select.html("");
  getNotablePlayers().forEach(p => {
    const note = p.balance < 0 ? `Perdeu ${fmtBitsShort(p.balance)}` : `Ganhou ${fmtBitsShort(p.balance)}`;
    select.append("option").attr("value", p.username).text(`${p.username} (${note}, ${p.games}j)`);
  });
  select.property("value", activeProfileUser);
}

function initExampleChips(containerId) {
  d3.select(`#${containerId}`)
    .selectAll("button.example-chip")
    .data(EXAMPLE_USERS)
    .join("button")
    .attr("type", "button")
    .attr("class", d => `example-chip ${d.isLoss ? "is-loss" : ""}`)
    .text(d => d.tag)
    .on("click", (_e, d) => openProfile(d.u));
}

function triggerPlayerSearch(inputId) {
  const el = document.getElementById(inputId);
  if (!el) return;
  const clean = el.value.trim();
  const match = DATA.playersRaw.find(p => p.username === clean)
    || DATA.playersRaw.find(p => p.username.toLowerCase() === clean.toLowerCase());
  if (!match) {
    el.setCustomValidity("Jogador não encontrado nos 4.149 nomes reais.");
    el.reportValidity();
    setTimeout(() => el.setCustomValidity(""), 1600);
    return;
  }
  el.value = "";
  openProfile(match.username);
}

function resetZoom3() {
  zoomRange3 = null;
  drawProfileGames(activeProfileUser);
  drawProfileCashedOut(activeProfileUser);
}

function drawPlayerProfile(username) {
  const p = DATA.playersRaw.find(item => item.username === username) || DATA.playersRaw[0];
  if (!p) return;

  activeProfileUser = p.username;
  d3.select("#btn-active-player").text(`Raio-X ativo: ${p.username}`);
  d3.selectAll("#vis3-example-chips .example-chip").classed("is-active-chip", d => d.u === p.username);

  const games = DATA.gameHistories[p.username] || [];
  const firstDate = games.length ? (games[0].date || "") : "";
  const lastDate = games.length ? (games[games.length - 1].date || "") : "";
  const lcPct = p.totLoss > 0 ? (p.upLoss / p.totLoss) * 100 : 0;
  const betMult = p.minBet > 0 ? p.maxBet / p.minBet : 1;

  // Aviso honesto de amostra curta (< 5 jogadas)
  if (p.games < 5) {
    d3.select("#vis3-low-n-warning")
      .style("display", "flex")
      .html(`<div class="srij-info-left"><span class="srij-i-circle">i</span><span><strong>Amostra curta:</strong> «${p.username}» só aparece em <strong>${p.games} ${p.games === 1 ? "jogada" : "jogadas"}</strong> nesta amostra aleatória — insuficiente para diagnosticar padrão consistente de risco.</span></div>`);
  } else {
    d3.select("#vis3-low-n-warning").style("display", "none");
  }

  // KPIs do Jogador
  d3.select("#prof-games").text(`${fmtInt(p.games)} ${p.games === 1 ? "jogada" : "jogadas"}`);
  d3.select("#prof-dates").text(firstDate ? `${firstDate} → ${lastDate}` : "Amostra Out–Dez 2016");
  d3.select("#prof-total-bet").text(`${fmtInt(p.totalBet)} bits`);
  d3.select("#prof-roi-desc").text(`Retorno ${fmtSignedDec(p.roi, 1)}% sobre o apostado`);
  d3.select("#prof-balance")
    .attr("class", `kpi-val ${p.balance < 0 ? "text-loss" : "text-win"}`)
    .text(fmtBits(p.balance));
  d3.select("#prof-balance-desc").text(p.balance >= 0 ? "Lucro líquido nesta amostra" : "Prejuízo acumulado nesta amostra");
  d3.select("#prof-winrate").text(`${fmtDec(p.winRate, 1)}% (${p.wins}/${p.games})`);
  d3.select("#prof-medco-desc").text(p.medCo !== null ? `Saída mediana: ${fmtDec(p.medCo, 2)}×` : "Sem vitórias registadas");
  d3.select("#prof-chase")
    .attr("class", `kpi-val ${lcPct >= 40 || p.chasePct > 50 ? "text-loss" : ""}`)
    .text(p.totLoss > 0 ? `${fmtDec(lcPct, 0)}% (${p.upLoss}/${p.totLoss})` : "Sem derrotas");
  d3.select("#prof-chase-desc").text(`Subida média após perda: ${p.chasePct > 0 ? "+" : ""}${fmtDec(p.chasePct, 1)}%`);
  d3.select("#prof-max-bet").text(`${fmtInt(p.maxBet)} bits`);
  d3.select("#prof-bet-range-desc").text(`Mínima ${fmtInt(p.minBet)} b · Escalada ${fmtInt(Math.round(betMult))}×`);

  // Semáforo de Risco Familiar
  const pal = getPalette();
  const borderColor = p.riskLevel === "CRÍTICO" ? pal.loss : p.riskLevel === "ELEVADO" ? pal.chase : pal.navy;
  const absLossStr = `${fmtInt(Math.abs(p.balance))} bits`;
  let summary = "";

  if (p.chasePct > 100 && p.balance < 0) {
    summary = `<strong>${p.username}</strong> acumulou um prejuízo de <strong>${absLossStr}</strong>. Após cada derrota, aumentou a aposta seguinte em média <strong>+${fmtDec(p.chasePct, 1)}%</strong> (padrão de perseguição de perdas / Martingale).`;
  } else if (p.winRate >= 50 && p.balance < 0) {
    summary = `Apesar de <strong>${p.username}</strong> ter ganho <strong>${fmtDec(p.winRate, 1)}%</strong> das rondas, terminou com prejuízo de <strong>${absLossStr}</strong>: pequenos ganhos frequentes foram anulados por derrotas de valor elevado.`;
  } else if (p.balance > 0) {
    summary = `<strong>${p.username}</strong> apresenta saldo positivo de <strong>${fmtBits(p.balance)}</strong> após arriscar <strong>${fmtInt(p.totalBet)} bits</strong>. Com a margem estrutural da casa, a exposição contínua tende a reverter este saldo.`;
  } else {
    summary = `<strong>${p.username}</strong> disputou <strong>${p.games} rondas</strong> e acumulou um prejuízo de <strong>${absLossStr}</strong>.`;
  }

  d3.select("#prof-diagnostic")
    .style("border-left-color", borderColor)
    .html(`
      <div class="kpi-top">
        <span class="diag-badge" style="color:${borderColor};">Semáforo Familiar: Risco ${p.riskLevel} · ${p.username}</span>
        <button class="info-i-btn" onclick="openKpiModal('prof-chase')" title="Detalhes sobre sinais de risco" aria-label="Detalhes sinais de risco">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6.5"/><line x1="8" y1="7" x2="8" y2="11.5"/><circle cx="8" cy="4.6" r="0.6" fill="currentColor" stroke="none"/></svg>
        </button>
      </div>
      <div class="diag-body">${summary}</div>
      <div class="risk-signals-list">
        <div class="risk-signal-item"><span style="color:${p.chasePct > 50 ? pal.loss : pal.win};">&#9679;</span><span>Martingale médio: <strong>${p.chasePct > 0 ? "+" : ""}${fmtDec(p.chasePct, 1)}%</strong></span></div>
        <div class="risk-signal-item"><span style="color:${(p.winRate >= 50 && p.balance < 0) ? pal.loss : pal.win};">&#9679;</span><span>Vitórias: <strong>${fmtDec(p.winRate, 1)}%</strong></span></div>
        <div class="risk-signal-item"><span style="color:${p.maxBet > 50000 ? pal.loss : pal.win};">&#9679;</span><span>Aposta máx.: <strong>${fmtInt(p.maxBet)} b</strong></span></div>
        <div class="risk-signal-item"><span style="color:${p.everPositive && p.balance < 0 ? pal.loss : pal.win};">&#9679;</span><span>Devolução de lucro: <strong>${p.everPositive && p.peak > 0 ? (p.balance < 0 ? `100% (pico ${fmtBitsShort(p.peak)} b)` : Math.round(p.givebackPct) + "%") : "N/A"}</strong></span></div>
        <div class="risk-signal-item"><span style="color:${p.escalation >= 5 ? pal.loss : pal.win};">&#9679;</span><span>Escalada (Tilt): <strong>${fmtDec(p.escalation, 1)}×</strong></span></div>
      </div>
    `);

  drawProfileGames(p.username);
  drawProfileCashedOut(p.username);
}

/** Fig. 5 (incorporada de teste_novo): Dual-panel sincronizado com stems, ▲ Loss Chasing, callouts e d3.brushX mini-mapa. */
function drawProfileGames(username) {
  const allPlays = DATA.gameHistories[username] || [];
  const p = DATA.playersRaw.find(item => item.username === username);
  const container = d3.select("#vis-profile-games");
  container.html("");

  if (!allPlays.length) {
    container.html("<p style='padding:16px; color:#64748b;'>Sem histórico detalhado disponível para este jogador.</p>");
    return;
  }

  const pal = getPalette();
  const needsMiniMap = allPlays.length > 45;
  const range = zoomRange3 || [1, allPlays.length];
  const visPlays = allPlays.filter(d => d.idx >= range[0] && d.idx <= range[1]);

  d3.select("#btn-reset-zoom3").style("display", zoomRange3 ? "inline-flex" : "none");

  const width = 980;
  const topH = 170;
  const gap = 36;
  const botH = 190;
  const miniGap = needsMiniMap ? 42 : 0;
  const miniH = needsMiniMap ? 42 : 0;
  const margin = { top: 20, right: 24, bottom: 36, left: 72 };
  const height = margin.top + topH + gap + botH + miniGap + miniH + margin.bottom;
  const w = width - margin.left - margin.right;

  const svg = container.append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", `Raio-X cronológico de apostas e saldo acumulado para ${username}`);

  const root = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const x = d3.scaleLinear().domain([range[0] - 0.65, range[1] + 0.65]).range([0, w]);

  const maxBet = d3.max(visPlays, d => d.bet) || 1;
  const yTop = d3.scaleLinear().domain([0, maxBet * 1.18]).range([topH, 0]);

  const minYBot = Math.min(0, d3.min(visPlays, d => d.cum), d3.min(visPlays, d => d.profit));
  const maxYBot = Math.max(0, d3.max(visPlays, d => d.cum), d3.max(visPlays, d => d.profit));
  const padBot = Math.max(Math.abs(maxYBot - minYBot) * 0.14, 10);
  const yBot = d3.scaleLinear().domain([minYBot - padBot, maxYBot + padBot]).range([botH, 0]);

  const gTop = root.append("g");
  const gBot = root.append("g").attr("transform", `translate(0,${topH + gap})`);
  const colW = Math.min(24, Math.max(3, (w / Math.max(visPlays.length, 1)) * 0.72));

  // Faixas âmbar verticais nas jogadas com escalada após derrota
  visPlays.filter(d => d.isChase).forEach(d => {
    gTop.append("rect")
      .attr("x", x(d.idx) - colW * 0.6).attr("width", colW * 1.2)
      .attr("y", 0).attr("height", topH)
      .attr("fill", pal.chaseBg).attr("opacity", 0.9);
    gBot.append("rect")
      .attr("x", x(d.idx) - colW * 0.6).attr("width", colW * 1.2)
      .attr("y", 0).attr("height", botH)
      .attr("fill", pal.chaseBg).attr("opacity", 0.6);
  });

  // Painel Superior: Aposta por Ronda
  gTop.append("g").attr("class", "grid").call(d3.axisLeft(yTop).ticks(4).tickSize(-w).tickFormat(""));
  gTop.append("g")
    .call(d3.axisLeft(yTop).ticks(4).tickFormat(v => v === 0 ? "0" : fmtBitsAxis(v).replace("+", "")))
    .selectAll("text").attr("font-size", 10.5).attr("fill", pal.muted);

  gTop.append("text")
    .attr("transform", "rotate(-90)").attr("x", -topH / 2).attr("y", -54)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text("Valor apostado (bits)");

  gTop.append("line").attr("x1", 0).attr("x2", w).attr("y1", yTop(0)).attr("y2", yTop(0)).attr("stroke", pal.muted);

  gTop.selectAll("line.stem")
    .data(visPlays)
    .join("line")
    .attr("x1", d => x(d.idx)).attr("x2", d => x(d.idx))
    .attr("y1", yTop(0)).attr("y2", d => yTop(d.bet))
    .attr("stroke", "#cbd5e1").attr("stroke-width", Math.min(2.2, Math.max(1, colW * 0.25)));

  const symCircle = d3.symbol().type(d3.symbolCircle).size(visPlays.length > 60 ? 28 : 48);
  const symTri = d3.symbol().type(d3.symbolTriangle).size(visPlays.length > 60 ? 34 : 62);

  gTop.selectAll("path.bet-dot")
    .data(visPlays)
    .join("path")
    .attr("transform", d => {
      const rot = !d.won && !d.isChase ? " rotate(180)" : "";
      return `translate(${x(d.idx)},${yTop(d.bet)})${rot}`;
    })
    .attr("d", d => (d.isChase || !d.won ? symTri() : symCircle()))
    .attr("fill", d => (d.isChase ? pal.chase : d.won ? pal.win : pal.loss))
    .attr("stroke", d => (d.isChase ? pal.navy : "#ffffff"))
    .attr("stroke-width", d => (d.isChase ? 1 : 0.6));

  const maxPlay = visPlays.reduce((acc, d) => (d.bet > acc.bet ? d : acc), visPlays[0]);
  if (p && p.minBet > 0 && maxPlay.bet / p.minBet >= 2.5) {
    const anchorEnd = x(maxPlay.idx) > w * 0.65;
    gTop.append("text")
      .attr("x", x(maxPlay.idx) + (anchorEnd ? -8 : 8))
      .attr("y", Math.max(14, yTop(maxPlay.bet) + 2))
      .attr("text-anchor", anchorEnd ? "end" : "start")
      .attr("font-size", 10.5).attr("font-weight", 700).attr("fill", pal.chaseStroke)
      .text(`Pico: ${fmtInt(maxPlay.bet)} b (${fmtInt(Math.round(maxPlay.bet / p.minBet))}× a mínima)`);
  }

  // Painel Inferior: Ganho/Perda por Jogada + Linha de Saldo Acumulado
  gBot.append("g").attr("class", "grid").call(d3.axisLeft(yBot).ticks(5).tickSize(-w).tickFormat(""));
  gBot.append("g")
    .call(d3.axisLeft(yBot).ticks(5).tickFormat(v => fmtBitsAxis(v)))
    .selectAll("text").attr("font-size", 10.5).attr("fill", pal.muted);

  gBot.append("text")
    .attr("transform", "rotate(-90)").attr("x", -botH / 2).attr("y", -54)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text("Ganho/perda e saldo");

  const areaNeg = d3.area()
    .x(d => x(d.idx))
    .y0(yBot(0))
    .y1(d => yBot(Math.min(0, d.cum)));
  gBot.append("path")
    .datum(visPlays)
    .attr("fill", pal.lossArea)
    .attr("d", areaNeg);

  gBot.selectAll("rect.pr-bar")
    .data(visPlays)
    .join("rect")
    .attr("x", d => x(d.idx) - colW * 0.4)
    .attr("width", colW * 0.8)
    .attr("y", d => (d.profit >= 0 ? yBot(d.profit) : yBot(0)))
    .attr("height", d => Math.max(1, Math.abs(yBot(d.profit) - yBot(0))))
    .attr("fill", d => (d.profit >= 0 ? pal.win : pal.loss))
    .attr("opacity", 0.68);

  gBot.append("line").attr("x1", 0).attr("x2", w).attr("y1", yBot(0)).attr("y2", yBot(0))
    .attr("stroke", pal.navy).attr("stroke-width", 1.2);

  gBot.append("path")
    .datum(visPlays)
    .attr("fill", "none")
    .attr("stroke", pal.navy)
    .attr("stroke-width", 2.2)
    .attr("d", d3.line().x(d => x(d.idx)).y(d => yBot(d.cum)));

  if (visPlays.length <= 80) {
    gBot.selectAll("circle.cum-dot")
      .data(visPlays)
      .join("circle")
      .attr("cx", d => x(d.idx))
      .attr("cy", d => yBot(d.cum))
      .attr("r", 2.6)
      .attr("fill", pal.navy);
  }

  // Pill Badge SRIJ no ponto mínimo (pior saldo acumulado)
  const minPlay = visPlays.reduce((acc, d) => (d.cum < acc.cum ? d : acc), visPlays[0]);
  if (minPlay.cum < 0) {
    const px = Math.max(46, Math.min(w - 46, x(minPlay.idx)));
    const py = Math.min(botH - 12, yBot(minPlay.cum) + 14);
    drawSrijPillBadge(gBot, px, py, `Mín (#${minPlay.idx}): ${fmtBitsShort(minPlay.cum)}`, pal.loss);
  }

  // Eixo X partilhado
  const xTicks = d3.ticks(range[0], range[1], Math.min(10, visPlays.length)).filter(t => Number.isInteger(t));
  gBot.append("g")
    .attr("transform", `translate(0,${botH})`)
    .call(d3.axisBottom(x).tickValues(xTicks.length ? xTicks : [range[0]]).tickFormat(v => `#${v}`))
    .selectAll("text").attr("font-size", 10.5).attr("fill", pal.muted);

  gBot.append("text")
    .attr("x", w / 2).attr("y", botH + 29)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text(`Sequência cronológica das jogadas (${visPlays[0].idx} a ${visPlays[visPlays.length - 1].idx} de ${allPlays.length})`);

  // Crosshair unificado
  const crossTop = gTop.append("line").attr("y1", 0).attr("y2", topH).attr("stroke", pal.navy).attr("stroke-dasharray", "3 3").style("opacity", 0);
  const crossBot = gBot.append("line").attr("y1", 0).attr("y2", botH).attr("stroke", pal.navy).attr("stroke-dasharray", "3 3").style("opacity", 0);

  const hitW = Math.max(6, w / Math.max(visPlays.length, 1));
  root.selectAll("rect.hit-col")
    .data(visPlays)
    .join("rect")
    .attr("x", d => x(d.idx) - hitW / 2)
    .attr("width", hitW)
    .attr("y", 0)
    .attr("height", topH + gap + botH)
    .attr("fill", "transparent")
    .on("mousemove", (event, d) => {
      crossTop.attr("x1", x(d.idx)).attr("x2", x(d.idx)).style("opacity", 0.65);
      crossBot.attr("x1", x(d.idx)).attr("x2", x(d.idx)).style("opacity", 0.65);
      const outTxt = d.won
        ? `<strong style="color:${pal.winTooltip};">Retirou a ${fmtDec(d.cashedOut, 2)}&times;</strong> (cortou em ${fmtDec(d.bustedAt, 2)}&times;)`
        : `<strong style="color:${pal.lossTooltip};">Perdeu −100%</strong> (cortou em ${fmtDec(d.bustedAt, 2)}&times;)`;

      showTooltip(
        `<div class="tt-title">Jogada #${d.idx} · ${d.shortDate} UTC</div>`
        + `<div>Apostou: <strong>${fmtInt(d.bet)} bits</strong></div>`
        + `<div>${outTxt}</div>`
        + `<div>Resultado: <strong style="color:${d.profit < 0 ? pal.lossTooltip : pal.winTooltip};">${fmtBits(d.profit)}</strong></div>`
        + `<div>Saldo acumulado: <strong>${fmtBits(d.cum)}</strong></div>`
        + (d.isChase ? `<div class="tt-warn">&#9650; Subiu a aposta +${fmtDec(d.risePct, 0)}% logo após derrota</div>` : ""),
        event
      );
    })
    .on("mouseleave", () => {
      crossTop.style("opacity", 0);
      crossBot.style("opacity", 0);
      hideTooltip();
    });

  // Mini-mapa horizontal (d3.brushX) automático quando >45 jogadas
  if (needsMiniMap) {
    const gMini = root.append("g").attr("transform", `translate(0,${topH + gap + botH + miniGap})`);
    const xMini = d3.scaleLinear().domain([1, allPlays.length]).range([0, w]);
    const yMini = d3.scaleLinear()
      .domain([Math.min(0, d3.min(allPlays, d => d.cum)), Math.max(0, d3.max(allPlays, d => d.cum))])
      .range([miniH, 0]);

    gMini.append("rect").attr("width", w).attr("height", miniH).attr("rx", 4).attr("fill", "#f7f9fb").attr("stroke", pal.grid);
    gMini.append("path")
      .datum(allPlays)
      .attr("fill", "none")
      .attr("stroke", pal.muted)
      .attr("stroke-width", 1.3)
      .attr("d", d3.line().x(d => xMini(d.idx)).y(d => yMini(d.cum)));

    gMini.append("text")
      .attr("x", 0).attr("y", -6).attr("font-size", 10).attr("font-weight", 700).attr("fill", pal.muted)
      .text(`Arraste no mini-mapa para fazer zoom num intervalo das ${allPlays.length} jogadas:`);

    const brushX = d3.brushX()
      .extent([[0, 0], [w, miniH]])
      .on("end", (event) => {
        if (!event.sourceEvent) return;
        if (!event.selection) {
          zoomRange3 = null;
          drawProfileGames(username);
          drawProfileCashedOut(username);
          return;
        }
        const [x0, x1] = event.selection;
        const a = Math.max(1, Math.round(xMini.invert(x0)));
        const b = Math.min(allPlays.length, Math.max(a + 2, Math.round(xMini.invert(x1))));
        zoomRange3 = [a, b];
        drawProfileGames(username);
        drawProfileCashedOut(username);
      });

    const brushNode = gMini.append("g").attr("class", "brush").call(brushX);
    if (zoomRange3) {
      brushNode.call(brushX.move, [xMini(range[0]), xMini(range[1])]);
    }
  }
}

/** Fig. 6: CashedOut vs BustedAt (respeitando o zoom ativo). */
function drawProfileCashedOut(username) {
  const allPlays = DATA.gameHistories[username] || [];
  const container = d3.select("#vis-profile-cashedout");
  container.html("");

  if (!allPlays.length) {
    container.html("<p style='padding:16px; color:#64748b;'>Sem dados de multiplicadores disponíveis para este jogador.</p>");
    return;
  }

  const range = zoomRange3 || [1, allPlays.length];
  const games = allPlays.filter(d => d.idx >= range[0] && d.idx <= range[1]);

  const pal = getPalette();
  const width = 980;
  const height = 240;
  const margin = { top: 24, right: 170, bottom: 38, left: 72 };
  const w = width - margin.left - margin.right;

  const svg = container.append("svg").attr("viewBox", [0, 0, width, height]);

  const x = d3.scaleBand()
    .domain(games.map(d => d.idx))
    .range([margin.left, width - margin.right])
    .padding(0.24);

  const maxMult = Math.min(20, d3.max(games, d => Math.max(d.bustedAt, d.cashedOut || 1)) || 8);
  const y = d3.scaleLinear()
    .domain([1.0, Math.max(3.0, maxMult * 1.08)])
    .range([height - margin.bottom, margin.top]);

  svg.selectAll("line.grid-line")
    .data(y.ticks(5))
    .join("line")
    .attr("class", "grid-line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", d => y(d)).attr("y2", d => y(d));

  svg.append("line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", y(2.0)).attr("y2", y(2.0))
    .attr("stroke", pal.muted).attr("stroke-dasharray", "4,4").attr("stroke-width", 1.2);
  svg.append("text")
    .attr("x", width - margin.right + 8).attr("y", y(2.0) + 4)
    .attr("font-size", "10.5px").attr("font-weight", "600").attr("fill", pal.muted)
    .text("2,00× (Meta comum)");

  svg.append("line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", y(1.0)).attr("y2", y(1.0))
    .attr("stroke", pal.loss).attr("stroke-width", 1.4);
  svg.append("text")
    .attr("x", width - margin.right + 8).attr("y", y(1.0) + 4)
    .attr("font-size", "10.5px").attr("font-weight", "700").attr("fill", pal.loss)
    .text("1,00× (Perda Instantânea)");

  const step = Math.max(1, Math.ceil(games.length / 18));
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).tickValues(x.domain().filter((_d, i) => i % step === 0)).tickFormat(d => `#${d}`).tickSize(0).tickPadding(8));

  svg.append("text")
    .attr("x", margin.left + w / 2).attr("y", height - 6)
    .attr("text-anchor", "middle").attr("font-size", "11px").attr("font-weight", "600").attr("fill", pal.muted)
    .text("Sequência de Rondas Disputadas (limitado visualmente a 20×)");

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => `${fmtDec(d, 1)}×`).tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  svg.selectAll("line.bust-stem")
    .data(games)
    .join("line")
    .attr("x1", d => x(d.idx) + x.bandwidth() / 2)
    .attr("x2", d => x(d.idx) + x.bandwidth() / 2)
    .attr("y1", y(1.0))
    .attr("y2", d => y(Math.min(maxMult, Math.max(1.0, d.bustedAt))))
    .attr("stroke", d => (d.won ? "#cbd5e1" : pal.lossArea))
    .attr("stroke-width", 1.5)
    .attr("stroke-dasharray", d => (d.won ? "none" : "2,2"));

  svg.selectAll("circle.bust-dot")
    .data(games)
    .join("circle")
    .attr("cx", d => x(d.idx) + x.bandwidth() / 2)
    .attr("cy", d => y(Math.min(maxMult, Math.max(1.0, d.bustedAt))))
    .attr("r", games.length > 80 ? 2.8 : 3.8)
    .attr("fill", pal.loss)
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 0.9)
    .on("mousemove", (event, d) => {
      const status = d.won
        ? `<span style='color:${pal.winTooltip}; font-weight:700;'>Ganhou (retirou a ${fmtDec(d.cashedOut, 2)}×)</span>`
        : `<span style='color:${pal.lossTooltip}; font-weight:700;'>Perdeu 100% da aposta</span>`;
      showTooltip(
        `<div class="tt-title">Ronda #${d.idx}</div>`
        + `Corte da Banca: <strong>${fmtDec(d.bustedAt, 2)}×</strong><br>`
        + `Retirada: <strong>${d.cashedOut ? fmtDec(d.cashedOut, 2) + "×" : "Não conseguiu retirar"}</strong><br>`
        + `Resultado: ${status}`,
        event
      );
    })
    .on("mouseleave", hideTooltip);

  svg.selectAll("circle.cashout-dot")
    .data(games.filter(d => d.cashedOut !== null && d.won))
    .join("circle")
    .attr("cx", d => x(d.idx) + x.bandwidth() / 2)
    .attr("cy", d => y(Math.min(maxMult, Math.max(1.0, d.cashedOut))))
    .attr("r", games.length > 80 ? 3.2 : 4.2)
    .attr("fill", pal.win)
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 1)
    .on("mousemove", (event, d) => {
      showTooltip(
        `<div class="tt-title">Ronda #${d.idx} · Ganhou</div>`
        + `Retirou a: <strong>${fmtDec(d.cashedOut, 2)}×</strong><br>`
        + `Banca subiu até: <strong>${fmtDec(d.bustedAt, 2)}×</strong><br>`
        + `Lucro: <strong style="color:${pal.winTooltip};">${fmtBits(d.profit)}</strong>`,
        event
      );
    })
    .on("mouseleave", hideTooltip);
}

function openProfile(username) {
  const match = DATA.playersRaw.find(p => p.username === username);
  if (!match) return;
  activeProfileUser = match.username;
  zoomRange3 = null;
  d3.select("#select-player").property("value", match.username);
  showScreen("profile");
}

// ==========================================
// NAVEGAÇÃO ENTRE OS 3 ECRÃS
// ==========================================
function showScreen(screenId) {
  d3.selectAll(".screen").classed("active", false);
  d3.select(`#screen-${screenId}`).classed("active", true);

  d3.selectAll(".tablist button").classed("active", false).attr("aria-selected", "false");
  d3.select(`#btn-tab-${screenId}`).classed("active", true).attr("aria-selected", "true");

  const pageNum = screenId === "overview" ? "01" : screenId === "players" ? "02" : "03";
  d3.select("#header-page-num").text(pageNum);
  hideTooltip();

  if (screenId === "overview") {
    drawMirrorChart();
    drawCumulative();
    drawTiersChart();
  } else if (screenId === "players") {
    applyFilters();
  } else if (screenId === "profile") {
    drawPlayerProfile(activeProfileUser);
  }
}

// ==========================================
// INICIALIZAÇÃO GERAL
// ==========================================
function initUI() {
  filteredPlayers = [...DATA.playersRaw];
  const S = DATA.globalStats;

  // Datalist global com todos os 4.149 jogadores reais
  d3.select("#player-names-datalist")
    .selectAll("option")
    .data(DATA.playersRaw)
    .join("option")
    .attr("value", d => d.username);

  d3.select("#footer-sample-info").text(
    `${fmtInt(S.totalBets)} apostas reais · ${fmtInt(S.totalRounds)} rondas · ${fmtInt(S.totalPlayers)} jogadores (${S.dateStart} a ${S.dateEnd})`
  );

  populateOverviewCards();

  // KPIs da Secção 2
  const sortedLosers = [...DATA.playersRaw].sort((a, b) => a.balance - b.balance);
  const sortedWinners = [...DATA.playersRaw].sort((a, b) => b.balance - a.balance);

  if (sortedLosers.length) {
    const tl = sortedLosers[0];
    d3.select("#kpi-top-loser-val").text(fmtBits(tl.balance));
    d3.select("#kpi-top-loser-user").text(`${tl.username} (${tl.games} jogos, ${fmtInt(tl.totalBet)} b apostados)`);
  }
  if (sortedWinners.length) {
    const tw = sortedWinners[0];
    d3.select("#kpi-top-winner-val").text(fmtBits(tw.balance));
    d3.select("#kpi-top-winner-user").text(`${tw.username} (${tw.games} jogos)`);
  }
  if (S.totalBets) {
    d3.select("#kpi-avg-bet-val").text(`${fmtInt(S.totalBet / S.totalBets)} bits`);
  }
  if (DATA.playersRaw.length) {
    const avgBal = DATA.playersRaw.reduce((acc, p) => acc + p.balance, 0) / DATA.playersRaw.length;
    d3.select("#kpi-avg-balance-val")
      .attr("class", `kpi-val ${avgBal < 0 ? "text-loss" : "text-win"}`)
      .text(fmtBits(avgBal));
  }

  // Pesquisa com Enter
  d3.select("#vis2-search").on("keydown", e => { if (e.key === "Enter") triggerPlayerSearch("vis2-search"); });
  d3.select("#prof-search").on("keydown", e => { if (e.key === "Enter") triggerPlayerSearch("prof-search"); });

  initExampleChips("vis2-example-chips");
  initExampleChips("vis3-example-chips");
  setupProfileDropdown();
  setupComparisonSelectors();
  showScreen("overview");
}
