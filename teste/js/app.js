// FORMATADORES
let fmtNumber = d3.format(",");
let fmtBits = function(val) {
  if (val === undefined || val === null || isNaN(val)) return "0 bits";
  return (val > 0 ? "+" : "") + d3.format(",.0f")(val) + " bits";
};

// TOOLTIP GLOBAL
let tooltip = d3.select("#tooltip");

function showTooltip(html, event) {
  tooltip
    .html(html)
    .style("left", (event.clientX + 14) + "px")
    .style("top", (event.clientY + 14) + "px")
    .style("opacity", 1);
}

function hideTooltip() {
  tooltip.style("opacity", 0);
}

// ESTADO GLOBAL
let filteredPlayers = [];
let scatterDots = null;
let currentBrushSelection = null;
let showWhales = false;
let isColorblindMode = false;

function toggleColorblindMode() {
  isColorblindMode = !isColorblindMode;
  let btn = d3.select("#btn-toggle-cb");
  if (!btn.empty()) {
    btn.classed("active", isColorblindMode);
    btn.html(`
      <svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
      ${isColorblindMode ? "Modo Padrão" : "Modo Daltonismo (Okabe-Ito)"}
    `);
  }
  let activeTab = d3.select("nav button.active");
  let screenId = activeTab.empty() ? "overview" : activeTab.attr("id").replace("btn-tab-", "");
  showScreen(screenId);
}

// ==========================================
// EXPLICAÇÕES DOS KPIS DEDICADAS À FAMÍLIA
// ==========================================
const KPI_EXPLANATIONS = {
  "q1": {
    title: "Quem Ganha no Bustabit? (O Mito do Vencedor)",
    body: `
      <p><strong>A Verdade:</strong> Menos de 1% dos utilizadores com atividade regular conseguem sustentar lucros a médio e longo prazo.</p>
      <p><strong>O Isco Psicológico:</strong> No dataset de 50.000 apostas, existe apenas 1 caso isolado de lucro astronómico (+3.18M bits pelo jogador <em>allg1124</em>). Trata-se de uma anomalia estatística temporária de alguém que arriscou milhões. Esses poucos casos são amplamente divulgados pela plataforma para criar a falsa esperança de que qualquer pessoa pode enriquecer.</p>
      <p><strong>Impacto na Família:</strong> O seu familiar pode usar estes casos como desculpa ("conheço quem tenha ganho fortunas"). Lembre-se: para um apostador ganhar 3 milhões, centenas de outras famílias perderam as suas poupanças.</p>
    `
  },
  "q2": {
    title: "Quem Perde? (A Esmagadora Maioria)",
    body: `
      <p><strong>A Verdade:</strong> 99% dos apostadores comuns perdem dinheiro de forma contínua.</p>
      <p><strong>O Colapso Oculto:</strong> Ao remover apenas duas apostas gigantes de 1 milhão de bits feitas por baleias no dia 18 de Novembro, o saldo de todos os outros jogadores da plataforma afunda para <strong>-1.29 milhões de bits</strong> negativos.</p>
      <p><strong>Impacto na Família:</strong> A perda não é uma exceção ou falta de habilidade do seu familiar: é a regra biológica e matemática do jogo.</p>
    `
  },
  "q3": {
    title: "Quem Perde Mais? (O Preço da Persistência)",
    body: `
      <p><strong>A Verdade:</strong> Quem joga com mais frequência, por mais tempo e aposta quantias maiores é quem sofre as perdas mais catastróficas.</p>
      <p><strong>O Caso Alexy:</strong> O maior perdedor absoluto da plataforma perdeu mais de <strong>-1.46 milhões de bits</strong> em apenas 47 rondas de jogo. Quem aposta poucas vezes perde pouco porque se afasta a tempo; quem continua a jogar é inevitavelmente devorado pela banca.</p>
      <p><strong>Impacto na Família:</strong> Se o seu familiar joga todos os dias ou várias horas por dia, ele está no grupo de maior perigo de ruína financeira acelerada.</p>
    `
  },
  "q4": {
    title: "Porque Perdem Sempre? (A Anatomia da Armadilha)",
    body: `
      <p><strong>Fator 1 (51.1% dos jogos crasham &lt; 2.0x):</strong> Mais de metade das rondas rebentam prematuramente, desmontando a ilusão de que 'é fácil duplicar o dinheiro'.</p>
      <p><strong>Fator 2 (Crashes Instantâneos a 1.00x):</strong> O jogo rebenta no milissegundo inicial. É impossível retirar a tempo e o jogador perde 100% da aposta de imediato.</p>
      <p><strong>Fator 3 (Assimetria Fatal):</strong> O apostador ganha pequenos trocos (+10% a +20%), mas quando perde, perde 100%. Uma única derrota apaga 10 a 20 vitórias consecutivas.</p>
      <p><strong>Fator 4 (Loss Chasing / Martingale):</strong> Quando perde, em vez de parar, o apostador dobra ou triplica a aposta seguinte (aumento médio de +259% no dataset) na tentativa desesperada de recuperar o dinheiro, o que consome as economias familiares em poucos minutos.</p>
    `
  },
  "top-loser": {
    title: "Maior Prejuízo Individual Registado",
    body: `
      <p><strong>Alexy:</strong> Perdeu -1.465.228 bits em 47 rondas. Apesar de tentar sair em alvos aparentemente conservadores (1.10x), entrou num ciclo violento de Martingale onde apostou até 1 milhão de bits numa única jogada de desespero.</p>
    `
  },
  "top-winner": {
    title: "Maior Vencedor Atípico (Outlier)",
    body: `
      <p><strong>allg1124:</strong> Apresenta saldo de +3.18M bits. É um caso atípico de altíssimo risco que serve de chamariz, mas que a longo prazo tem elevada probabilidade de reversão se continuar exposto.</p>
    `
  },
  "avg-bet": {
    title: "Aposta Média Global (2,935 bits)",
    body: `
      <p>Representa a média do valor colocado em risco por ronda no sistema. Compare este montante com o que o seu familiar costuma apostar para avaliar o nível de gravidade.</p>
    `
  },
  "avg-balance": {
    title: "Saldo Médio por Jogador (-311 bits)",
    body: `
      <p>A expectativa matemática de qualquer pessoa que entra no Bustabit é perder dinheiro (-311 bits em média por conta).</p>
    `
  },
  "prof-games": {
    title: "Rondas Disputadas",
    body: `<p>Mede o tempo e exposição do jogador. Volumes altos (&gt; 20 rondas) indicam forte envolvimento compulsivo.</p>`
  },
  "prof-total-bet": {
    title: "Volume Total em Risco",
    body: `<p>A soma de todas as apostas. Mostra quanto capital já passou pelas mãos do jogador e esteve em perigo imediato de desaparecimento.</p>`
  },
  "prof-balance": {
    title: "Saldo Final",
    body: `<p>A prova objetiva e inegável: se o valor for negativo e vermelho, o jogador está a perder dinheiro, mesmo que afirme o contrário.</p>`
  },
  "prof-win-rate": {
    title: "Taxa de Vitória",
    body: `<p>Percentagem de rondas ganhas. Jogadores com taxas de 60% ou 70% continuam frequentemente no vermelho porque as derrotas ocorrem com apostas muito maiores do que os pequenos ganhos.</p>`
  },
  "prof-chase": {
    title: "Perseguição de Perdas (Martingale)",
    body: `<p><strong>O Sinal Mais Perigoso:</strong> Mede quanto o jogador aumenta a aposta imediatamente após uma derrota. Valores superiores a +50% indicam descontrolo emocional grave e tentativa desesperada de recuperação.</p>`
  },
  "prof-max-bet": {
    title: "Maior Aposta Única",
    body: `<p>Pico máximo de risco assumido numa única ronda. Revela momentos de colapso do autocontrolo.</p>`
  }
};

// ==========================================
// GESTÃO DE MODAIS
// ==========================================
function openSupportModal() {
  d3.select("#modal-support").classed("open", true);
}

function closeSupportModal() {
  d3.select("#modal-support").classed("open", false);
}

function openGameModal() {
  d3.select("#modal-game").classed("open", true);
}

function closeGameModal() {
  d3.select("#modal-game").classed("open", false);
}

function openKpiModal(key) {
  let item = KPI_EXPLANATIONS[key] || {
    title: "Informação",
    body: "<p>Informação detalhada não disponível.</p>"
  };
  d3.select("#modal-kpi-title").text(item.title);
  d3.select("#modal-kpi-content").html(item.body);
  d3.select("#modal-kpi").classed("open", true);
}

function closeKpiModal() {
  d3.select("#modal-kpi").classed("open", false);
}

function closeModalOnBackdrop(event, modalId) {
  if (event.target && event.target.id === modalId) {
    d3.select("#" + modalId).classed("open", false);
  }
}

// ==========================================
// ECRÃ 1: DIAGNÓSTICO INICIAL ("LOGO DE CARA")
// ==========================================
function setWhalesFilter(enableWhales) {
  showWhales = enableWhales;
  d3.select("#btn-whales-off").classed("active", !showWhales);
  d3.select("#btn-whales-on").classed("active", showWhales);
  drawCumulative();
}

function drawCumulative() {
  let container = d3.select("#vis-cumulative");
  container.html("");

  let width = 520;
  let height = 260;
  let margin = { top: 25, right: 25, bottom: 40, left: 75 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let parseDate = d3.timeParse("%Y-%m-%d");
  let rawSeries = showWhales 
    ? DATA.periodsRaw.all.dailyWithWhales 
    : DATA.periodsRaw.all.dailyWithoutWhales;

  let series = (rawSeries || [])
    .map(d => ({ dt: parseDate(d.date), cum: d.cum }))
    .filter(d => d.dt instanceof Date && !isNaN(d.dt) && !isNaN(d.cum));

  if (!series.length) return;

  let x = d3.scaleTime()
    .domain(d3.extent(series, d => d.dt))
    .range([margin.left, width - margin.right]);

  let minVal = Math.min(0, d3.min(series, d => d.cum) || 0);
  let maxVal = Math.max(0, d3.max(series, d => d.cum) || 0);

  let y = d3.scaleLinear()
    .domain([minVal * 1.15, maxVal * 1.15])
    .range([height - margin.bottom, margin.top]);

  let zeroY = y(0);

  // Linha 0 (Equilíbrio)
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", zeroY)
    .attr("y2", zeroY)
    .attr("stroke", "#94a3b8")
    .attr("stroke-dasharray", "4,4")
    .attr("stroke-width", 1.5);

  svg.append("text")
    .attr("x", width - margin.right)
    .attr("y", zeroY - 6)
    .attr("text-anchor", "end")
    .attr("font-size", "10px")
    .attr("font-weight", "600")
    .attr("fill", "#64748b")
    .text("0 bits (Ponto de Equilíbrio)");

  // Área sombreada de perda
  let area = d3.area()
    .x(d => x(d.dt))
    .y0(zeroY)
    .y1(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(series)
    .attr("fill", showWhales ? "rgba(37, 99, 235, 0.08)" : "rgba(220, 38, 38, 0.12)")
    .attr("d", area);

  // Linha contínua
  let line = d3.line()
    .x(d => x(d.dt))
    .y(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(series)
    .attr("fill", "none")
    .attr("stroke", showWhales ? "#2563eb" : "#0f172a")
    .attr("stroke-width", 2.4)
    .attr("d", line);

  // Eixos
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.timeFormat("%d %b")).tickSize(0).tickPadding(8));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => (d === 0 ? "0 b" : (d > 0 ? "+" : "") + d3.format("~s")(d) + " b")).tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  // Marcadores de ponto
  let step = Math.max(1, Math.floor(series.length / 10));
  svg.selectAll("circle.cum-dot")
    .data(series.filter((d, i) => i % step === 0 || i === series.length - 1))
    .join("circle")
      .attr("class", "cum-dot")
      .attr("cx", d => x(d.dt))
      .attr("cy", d => y(d.cum))
      .attr("r", 4.5)
      .attr("fill", showWhales ? "#2563eb" : "#dc2626")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 1.2)
      .on("mousemove", function(event, d) {
        let label = showWhales 
          ? "<br><span style='color:#93c5fd;'>Com baleias atípicas incluídas</span>" 
          : "<br><span style='color:#fca5a5;'>Prejuízo real das famílias comuns</span>";
        showTooltip("<strong>Data: " + d3.timeFormat("%d/%m/%Y")(d.dt) + "</strong><br>Saldo Acumulado: <strong>" + fmtBits(d.cum) + "</strong>" + label, event);
      })
      .on("mouseleave", hideTooltip);
}

function drawHistogram() {
  let container = d3.select("#vis-histogram");
  container.html("");

  let width = 520;
  let height = 260;
  let margin = { top: 25, right: 20, bottom: 42, left: 52 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let bins = DATA.periodsRaw.all.hist || [];
  if (!bins.length) return;

  let x = d3.scaleBand()
    .domain(bins.map(d => d.label))
    .range([margin.left, width - margin.right])
    .padding(0.24);

  let y = d3.scaleLinear()
    .domain([0, (d3.max(bins, d => d.pct) || 50) * 1.18])
    .range([height - margin.bottom, margin.top]);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).tickSize(0).tickPadding(8))
    .selectAll("text")
    .style("font-size", "10px");

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d => d + "%").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  // Barras
  svg.selectAll("rect.hist-bar")
    .data(bins)
    .join("rect")
      .attr("class", "hist-bar")
      .attr("x", d => x(d.label))
      .attr("y", d => y(d.pct))
      .attr("width", x.bandwidth())
      .attr("height", d => y(0) - y(d.pct))
      .attr("fill", d => d.instant ? "#b91c1c" : d.under2 ? "#1e293b" : "#cbd5e1")
      .attr("rx", 3)
      .on("mousemove", function(event, d) {
        let warning = d.instant 
          ? "<br><span style='color:#fca5a5; font-weight:700;'>Perda imediata a 1.00x: É impossível retirar a tempo!</span>"
          : d.under2 
            ? "<br><span style='color:#fca5a5;'>Mais de metade dos jogos termina antes dos 2x.</span>"
            : "";
        showTooltip("<strong>Multiplicador: " + d.label + "</strong><br>Frequência: " + d.pct.toFixed(1) + "% (" + fmtNumber(d.count) + " rondas)" + warning, event);
      })
      .on("mouseleave", hideTooltip);

  // Labels no topo
  svg.selectAll("text.bar-label")
    .data(bins)
    .join("text")
      .attr("class", "bar-label")
      .attr("x", d => x(d.label) + x.bandwidth() / 2)
      .attr("y", d => y(d.pct) - 6)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "700")
      .attr("fill", d => d.instant ? "#b91c1c" : "#334155")
      .text(d => d.pct.toFixed(1) + "%");
}

function drawTiersChart() {
  let container = d3.select("#vis-tiers");
  container.html("");

  let width = 1100;
  let height = 200;
  let margin = { top: 25, right: 30, bottom: 40, left: 160 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let players = DATA.playersRaw || [];
  if (!players.length) return;

  let tiers = [
    { label: "1 a 4 Jogos (Início)", min: 1, max: 4, players: [] },
    { label: "5 a 19 Jogos (Casual)", min: 5, max: 19, players: [] },
    { label: "20 a 49 Jogos (Regular)", min: 20, max: 49, players: [] },
    { label: "50+ Jogos (Alta Frequência)", min: 50, max: Infinity, players: [] }
  ];

  players.forEach(p => {
    let t = tiers.find(tier => p.games >= tier.min && p.games <= tier.max);
    if (t) t.players.push(p);
  });

  let tierData = tiers.map(t => {
    let count = t.players.length;
    let losingCount = t.players.filter(p => p.balance < 0).length;
    let losingPct = count > 0 ? (losingCount / count) * 100 : 0;
    let totalBal = t.players.reduce((sum, p) => sum + p.balance, 0);
    let avgBal = count > 0 ? totalBal / count : 0;
    return {
      label: t.label,
      count: count,
      losingPct: losingPct,
      avgBal: avgBal
    };
  });

  let y = d3.scaleBand()
    .domain(tierData.map(d => d.label))
    .range([margin.top, height - margin.bottom])
    .padding(0.3);

  let minBal = d3.min(tierData, d => d.avgBal) || -100000;
  let maxBal = Math.max(0, d3.max(tierData, d => d.avgBal) || 0);

  let x = d3.scaleLinear()
    .domain([minBal * 1.15, Math.max(1000, maxBal)])
    .range([margin.left, width - margin.right]);

  // Linha 0 bits
  svg.append("line")
    .attr("x1", x(0))
    .attr("x2", x(0))
    .attr("y1", margin.top)
    .attr("y2", height - margin.bottom)
    .attr("stroke", "#94a3b8")
    .attr("stroke-dasharray", "4,3")
    .attr("stroke-width", 1.5);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).tickSize(0).tickPadding(10))
    .selectAll("text")
    .style("font-size", "12px")
    .style("font-weight", "600");

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).ticks(6).tickFormat(d => (d === 0 ? "0 b" : (d > 0 ? "+" : "") + d3.format("~s")(d) + " b")).tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  // Barras horizontais
  svg.selectAll("rect.tier-bar")
    .data(tierData)
    .join("rect")
      .attr("class", "tier-bar")
      .attr("y", d => y(d.label))
      .attr("x", d => Math.min(x(0), x(d.avgBal)))
      .attr("height", y.bandwidth())
      .attr("width", d => Math.abs(x(d.avgBal) - x(0)))
      .attr("fill", d => d.avgBal < 0 ? "#dc2626" : "#16a34a")
      .attr("rx", 3)
      .on("mousemove", function(event, d) {
        showTooltip(
          "<strong>" + d.label + "</strong> (" + fmtNumber(d.count) + " jogadores)<br>" +
          "Saldo Médio: <strong style='color:" + (d.avgBal < 0 ? "#fca5a5" : "#86efac") + ";'>" + fmtBits(d.avgBal) + "</strong><br>" +
          "Jogadores no Vermelho: <strong>" + d.losingPct.toFixed(1) + "%</strong>",
          event
        );
      })
      .on("mouseleave", hideTooltip);

  // Texto explicativo nas barras
  svg.selectAll("text.tier-val")
    .data(tierData)
    .join("text")
      .attr("class", "tier-val")
      .attr("y", d => y(d.label) + y.bandwidth() / 2 + 4)
      .attr("x", d => d.avgBal < 0 ? x(d.avgBal) - 10 : x(d.avgBal) + 10)
      .attr("text-anchor", d => d.avgBal < 0 ? "end" : "start")
      .attr("font-size", "11px")
      .attr("font-weight", "700")
      .attr("fill", d => d.avgBal < 0 ? "#dc2626" : "#16a34a")
      .text(d => fmtBits(d.avgBal) + " (" + d.losingPct.toFixed(0) + "% no prejuízo)");
}

// ==========================================
// ECRÃ 2: QUEM PERDE MAIS & BRUSHING COORDENADO
// ==========================================
function applyFilters() {
  let typeFilter = d3.select("#filter-type").property("value");
  let multFilter = d3.select("#filter-mult").property("value");
  let gamesFilter = d3.select("#filter-games").property("value");

  filteredPlayers = DATA.playersRaw.filter(p => {
    if (typeFilter !== "all" && p.type !== typeFilter) return false;
    if (multFilter !== "all" && p.multGroup !== multFilter) return false;
    if (gamesFilter === "1-10" && (p.games < 1 || p.games > 10)) return false;
    if (gamesFilter === "10-50" && (p.games <= 10 || p.games > 50)) return false;
    if (gamesFilter === "50+" && p.games <= 50) return false;
    return true;
  });

  drawScatter();
  updateTable(filteredPlayers);
  updateSelectionKpis(filteredPlayers);
}

function resetFiltersAndBrush() {
  d3.select("#filter-type").property("value", "all");
  d3.select("#filter-mult").property("value", "all");
  d3.select("#filter-games").property("value", "all");
  d3.select("#scatter-x-axis").property("value", "games");
  if (!d3.select("#scatter-y-scale").empty()) {
    d3.select("#scatter-y-scale").property("value", "symlog");
  }

  filteredPlayers = [...DATA.playersRaw];
  currentBrushSelection = null;

  let brushGroup = d3.select(".brush");
  if (!brushGroup.empty()) {
    brushGroup.call(d3.brush().clear);
  }

  drawScatter();
  updateTable(filteredPlayers);
  updateSelectionKpis(filteredPlayers);
}

function updateSelectionKpis(list) {
  let count = list.length;
  let losingCount = list.filter(p => p.balance < 0).length;
  let losingPct = count > 0 ? (losingCount / count) * 100 : 0;
  let totalBal = list.reduce((acc, p) => acc + p.balance, 0);
  let avgBal = count > 0 ? totalBal / count : 0;
  let totalBet = list.reduce((acc, p) => acc + p.totalBet, 0);
  let totalGames = list.reduce((acc, p) => acc + p.games, 0);
  let avgBet = totalGames > 0 ? totalBet / totalGames : 0;

  d3.select("#sel-count").text(fmtNumber(count) + " jogadores");
  d3.select("#sel-losing-pct")
    .attr("class", "selection-kpi-val " + (losingPct >= 70 ? "text-loss" : ""))
    .text(losingPct.toFixed(1) + "%");
  d3.select("#sel-avg-bal")
    .attr("class", "selection-kpi-val " + (avgBal < 0 ? "text-loss" : "text-win"))
    .text(fmtBits(avgBal));
  d3.select("#sel-avg-bet").text(fmtNumber(Math.round(avgBet)) + " bits");
}

function drawScatter() {
  let container = d3.select("#vis-scatter");
  container.html("");

  let width = 540;
  let height = 370;
  let margin = { top: 25, right: 25, bottom: 42, left: 72 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let xMetric = d3.select("#scatter-x-axis").empty() ? "games" : d3.select("#scatter-x-axis").property("value");
  let yScaleType = d3.select("#scatter-y-scale").empty() ? "symlog" : d3.select("#scatter-y-scale").property("value");
  
  let dataset = filteredPlayers.length ? filteredPlayers : DATA.playersRaw;
  let plotData = dataset;

  if (yScaleType === "linear-no-outlier") {
    plotData = dataset.filter(d => d.balance < 2000000);
  }

  let xMax = d3.max(plotData, d => d[xMetric]) || 10;
  let x = d3.scaleLinear()
    .domain([0, xMax * 1.08])
    .range([margin.left, width - margin.right]);

  let yMin = d3.min(plotData, d => d.balance) || -100;
  let yMax = d3.max(plotData, d => d.balance) || 100;

  let y;
  let yAxisGenerator;

  if (yScaleType === "symlog") {
    let absMax = Math.max(Math.abs(yMin), Math.abs(yMax));
    y = d3.scaleSymlog()
      .constant(3000)
      .domain([-absMax * 1.06, absMax * 1.06])
      .range([height - margin.bottom, margin.top]);

    let candidateTicks = [
      -3000000, -1000000, -300000, -100000, -30000, -10000,
      0,
      10000, 30000, 100000, 300000, 1000000, 3000000
    ];
    let activeTicks = candidateTicks.filter(t => t >= -absMax * 1.06 && t <= absMax * 1.06);
    if (!activeTicks.includes(0)) activeTicks.push(0);
    activeTicks.sort((a, b) => a - b);

    yAxisGenerator = d3.axisLeft(y)
      .tickValues(activeTicks)
      .tickFormat(d => (d === 0 ? "0 b" : (d > 0 ? "+" : "") + d3.format("~s")(d) + " b"))
      .tickSize(0)
      .tickPadding(8);
  } else {
    let minB = Math.min(0, yMin);
    let maxB = Math.max(0, yMax);
    y = d3.scaleLinear()
      .domain([minB * 1.15, maxB * 1.15])
      .range([height - margin.bottom, margin.top]);

    yAxisGenerator = d3.axisLeft(y)
      .ticks(6)
      .tickFormat(d => (d === 0 ? "0 b" : (d > 0 ? "+" : "") + d3.format("~s")(d) + " b"))
      .tickSize(0)
      .tickPadding(8);
  }

  let zeroY = y(0);

  // Zona de Ganho (Verde suave)
  if (zeroY > margin.top) {
    svg.append("rect")
      .attr("x", margin.left)
      .attr("y", margin.top)
      .attr("width", width - margin.left - margin.right)
      .attr("height", Math.max(0, zeroY - margin.top))
      .attr("fill", "rgba(22, 163, 74, 0.04)");

    svg.append("text")
      .attr("x", width - margin.right - 8)
      .attr("y", margin.top + 14)
      .attr("text-anchor", "end")
      .attr("font-size", "10px")
      .attr("font-weight", "700")
      .attr("fill", "#16a34a")
      .attr("opacity", 0.75)
      .text("▲ ZONA DE GANHO (+)");
  }

  // Zona de Prejuízo (Vermelho suave)
  if (zeroY < height - margin.bottom) {
    svg.append("rect")
      .attr("x", margin.left)
      .attr("y", zeroY)
      .attr("width", width - margin.left - margin.right)
      .attr("height", Math.max(0, (height - margin.bottom) - zeroY))
      .attr("fill", "rgba(220, 38, 38, 0.05)");

    svg.append("text")
      .attr("x", width - margin.right - 8)
      .attr("y", height - margin.bottom - 8)
      .attr("text-anchor", "end")
      .attr("font-size", "10px")
      .attr("font-weight", "700")
      .attr("fill", "#dc2626")
      .attr("opacity", 0.75)
      .text("▼ ZONA DE PREJUÍZO (-)");
  }

  // Linha 0 bits (Neutro)
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", zeroY)
    .attr("y2", zeroY)
    .attr("stroke", "#475569")
    .attr("stroke-dasharray", "4,3")
    .attr("stroke-width", 1.4);

  svg.append("text")
    .attr("x", margin.left + 6)
    .attr("y", zeroY - 4)
    .attr("font-size", "10px")
    .attr("font-weight", "700")
    .attr("fill", "#475569")
    .text("0 bits (Neutro)");

  // Eixo X
  let xAxis = d3.axisBottom(x).ticks(5).tickSize(0).tickPadding(8);
  if (xMetric === "totalBet") {
    xAxis.tickFormat(d => d3.format("~s")(d) + " b");
  }
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(xAxis);

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", height - 8)
    .attr("text-anchor", "middle")
    .attr("font-size", "11px")
    .attr("font-weight", "600")
    .attr("fill", "#64748b")
    .text(xMetric === "games" ? "Número de Jogos Disputados (Frequência)" : "Volume Total Apostado em Bits");

  // Eixo Y
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(yAxisGenerator)
    .call(g => g.select(".domain").remove());

  // Símbolos geométricos redundantes (Heurística Zuk & Carpendale #5 e #7)
  let symbolTypes = {
    "Alto Risco": d3.symbolTriangle,
    "Moderado": d3.symbolCircle,
    "Ocasional": d3.symbolSquare
  };

  // Cores semânticas de perfil (com suporte a Modo Daltonismo Okabe-Ito)
  let colors = {
    "Alto Risco": isColorblindMode ? "#ea580c" : "#dc2626",
    "Moderado": isColorblindMode ? "#0284c7" : "#0f172a",
    "Ocasional": "#94a3b8"
  };

  // Símbolos dos jogadores com canal duplo (Forma + Cor)
  scatterDots = svg.selectAll("path.dot")
    .data(plotData)
    .join("path")
      .attr("class", "dot")
      .attr("transform", d => `translate(${x(d[xMetric])}, ${y(d.balance)})`)
      .attr("d", d => {
        let size = Math.max(28, Math.min(140, Math.sqrt(d.totalBet) * 1.8));
        return d3.symbol().type(symbolTypes[d.type] || d3.symbolCircle).size(size)();
      })
      .attr("fill", d => colors[d.type] || "#0f172a")
      .attr("opacity", 0.78)
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 0.7)
      .on("mousemove", function(event, d) {
        showTooltip(
          "<strong>" + d.username + "</strong> (" + d.type + ")<br>" +
          "Risco Familiar: <span class='comp-badge " + (d.riskLevel === "CRÍTICO" ? "badge-danger" : d.riskLevel === "ELEVADO" ? "badge-warning" : "badge-neutral") + "'>" + d.riskLevel + "</span><br>" +
          "Jogos: " + d.games + "<br>" +
          "Total Apostado: " + fmtNumber(Math.round(d.totalBet)) + " bits<br>" +
          "Saldo Final: <span style='color:" + (d.balance < 0 ? (isColorblindMode ? "#fdba74" : "#fca5a5") : (isColorblindMode ? "#7dd3fc" : "#86efac")) + "; font-weight:700;'>" + fmtBits(d.balance) + "</span><br>" +
          "Taxa de Vitória: " + d.winRate.toFixed(1) + "%<br>" +
          "<span style='font-size:10px; color:#cbd5e1;'>Clique para abrir o Raio-X detalhado</span>",
          event
        );
      })
      .on("mouseleave", hideTooltip)
      .on("click", function(event, d) {
        openProfile(d.username);
      });

  // Brushing com seleção coordenada
  let brush = d3.brush()
    .extent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]])
    .on("brush end", function(event) {
      let selection = event.selection;
      if (!selection) {
        scatterDots.attr("opacity", 0.78);
        updateTable(plotData);
        updateSelectionKpis(plotData);
        return;
      }

      let [[x0, y0], [x1, y1]] = selection;
      let selected = [];

      scatterDots.each(function(d) {
        let cx = x(d[xMetric]);
        let cy = y(d.balance);
        let inside = (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1);
        d3.select(this)
          .attr("opacity", inside ? 1 : 0.12);
        if (inside) {
          selected.push(d);
        }
      });

      updateTable(selected);
      updateSelectionKpis(selected);
    });

  svg.append("g")
    .attr("class", "brush")
    .call(brush);
}

function updateTable(list) {
  let topLosers = [...list].sort((a, b) => a.balance - b.balance).slice(0, 30);
  d3.select("#table-count").text("A mostrar " + topLosers.length + " jogadores selecionados (ordenados por maior prejuízo)");

  let tbody = d3.select("#table-body");
  tbody.html("");

  topLosers.forEach(p => {
    let tr = tbody.append("tr").on("click", () => openProfile(p.username));
    tr.append("td").html("<strong>" + p.username + "</strong>");
    
    let badgeClass = p.riskLevel === "CRÍTICO" ? "badge-danger" : p.riskLevel === "ELEVADO" ? "badge-warning" : "badge-neutral";
    tr.append("td").html("<span class='comp-badge " + badgeClass + "'>" + p.riskLevel + "</span>");
    
    tr.append("td").attr("class", "num").text(p.games);
    tr.append("td").attr("class", "num").text(fmtNumber(Math.round(p.totalBet)));
    tr.append("td").attr("class", "num " + (p.balance < 0 ? "text-loss" : "text-win")).text(fmtBits(p.balance));
  });
}

function setupComparisonSelectors() {
  let select1 = d3.select("#select-comp-1");
  let select2 = d3.select("#select-comp-2");
  select1.html("");
  select2.html("");

  let notable = getNotablePlayers();

  notable.forEach(p => {
    select1.append("option").attr("value", p.username).text(p.username + " (" + fmtBits(p.balance) + ", " + p.games + " jogos)");
    select2.append("option").attr("value", p.username).text(p.username + " (" + fmtBits(p.balance) + ", " + p.games + " jogos)");
  });

  select1.property("value", "Alexy");
  select2.property("value", notable.find(p => p.username === "maras") ? "maras" : (notable[1] ? notable[1].username : "inside"));

  updateComparison();
}

function updateComparison() {
  let user1 = d3.select("#select-comp-1").property("value") || "Alexy";
  let user2 = d3.select("#select-comp-2").property("value") || "inside";

  let p1 = DATA.playersRaw.find(p => p.username === user1) || DATA.playersRaw[0];
  let p2 = DATA.playersRaw.find(p => p.username === user2) || DATA.playersRaw[1];

  if (!p1 || !p2) return;

  d3.select("#comp-head-p1").html("<strong>" + p1.username + "</strong> (" + p1.riskLevel + ") <button class='btn-reset' style='padding:2px 6px; font-size:11px;' onclick=\"openProfile('" + p1.username + "')\">Ver Raio-X</button>");
  d3.select("#comp-head-p2").html("<strong>" + p2.username + "</strong> (" + p2.riskLevel + ") <button class='btn-reset' style='padding:2px 6px; font-size:11px;' onclick=\"openProfile('" + p2.username + "')\">Ver Raio-X</button>");

  let tbody = d3.select("#compare-tbody");
  tbody.html("");

  function addRow(label, v1, v2, isLoss1 = false, isLoss2 = false) {
    let tr = tbody.append("tr");
    tr.append("td").html("<strong>" + label + "</strong>");
    tr.append("td").attr("class", isLoss1 ? "text-loss" : "").html(v1);
    tr.append("td").attr("class", isLoss2 ? "text-loss" : "").html(v2);
  }

  addRow("Rondas Disputadas", p1.games + " rondas", p2.games + " rondas");
  addRow("Dinheiro Total Apostado", fmtNumber(Math.round(p1.totalBet)) + " bits", fmtNumber(Math.round(p2.totalBet)) + " bits");
  addRow("Saldo Líquido", fmtBits(p1.balance), fmtBits(p2.balance), p1.balance < 0, p2.balance < 0);
  addRow("Taxa de Vitória (%)", p1.winRate.toFixed(1) + "% (" + p1.wins + "V / " + p1.losses + "D)", p2.winRate.toFixed(1) + "% (" + p2.wins + "V / " + p2.losses + "D)");
  addRow("Aposta Média", fmtNumber(Math.round(p1.avgBet)) + " bits", fmtNumber(Math.round(p2.avgBet)) + " bits");
  addRow("Perseguição de Perdas (Chase)", (p1.chasePct > 0 ? "+" : "") + p1.chasePct.toFixed(1) + "%", (p2.chasePct > 0 ? "+" : "") + p2.chasePct.toFixed(1) + "%", p1.chasePct > 50, p2.chasePct > 50);

  function getEval(p) {
    if (p.chasePct > 100 && p.balance < 0) return "<span style='color:#dc2626; font-weight:700;'>Alerta Crítico:</span> Perseguição violenta de perdas (+ " + p.chasePct.toFixed(1) + "% após derrota). Risco iminente de colapso de poupanças.";
    if (p.winRate > 55 && p.balance < 0) return "<span style='color:#dc2626; font-weight:700;'>Ilusão de Vitória:</span> Ganhou " + p.winRate.toFixed(1) + "% das vezes mas está em forte prejuízo porque as poucas derrotas foram catastróficas.";
    if (p.balance > 0) return "<span style='color:#16a34a; font-weight:700;'>Temporariamente Positivo:</span> Exposição contínua à margem de 1% da casa tende a reverter este ganho.";
    return "Prejuízo financeiro moderado acumulado ao longo de " + p.games + " jogos.";
  }

  addRow("Diagnóstico para a Família", getEval(p1), getEval(p2));
}

// ==========================================
// ECRÃ 3: RAIO-X DO JOGADOR
// ==========================================
function getNotablePlayers() {
  let losers = [...DATA.playersRaw].sort((a, b) => a.balance - b.balance).slice(0, 15);
  let winners = [...DATA.playersRaw].sort((a, b) => b.balance - a.balance).slice(0, 6);
  let active = [...DATA.playersRaw].sort((a, b) => b.games - a.games).slice(0, 10);

  let map = new Map();
  [...losers, ...active, ...winners].forEach(p => map.set(p.username, p));
  return Array.from(map.values());
}

function setupProfileDropdown() {
  let select = d3.select("#select-player");
  select.html("");

  let notable = getNotablePlayers();

  notable.forEach(p => {
    let note = p.balance < 0 ? "Perdeu " + fmtBits(p.balance) : "Ganhou " + fmtBits(p.balance);
    select.append("option")
      .attr("value", p.username)
      .text(p.username + " (" + note + ", " + p.games + " jogos)");
  });

  select.property("value", "Alexy");
}

function drawPlayerProfile(username) {
  let p = DATA.playersRaw.find(item => item.username === username);
  if (!p) {
    p = {
      username: username,
      games: 47,
      totalBet: 12216534,
      balance: -1465227.5,
      winRate: 46.8,
      chasePct: 259.3,
      maxBet: 1000000,
      type: "Alto Risco",
      riskLevel: "CRÍTICO"
    };
  }

  // Atualizar KPIs
  d3.select("#prof-games").text(p.games);
  d3.select("#prof-total-bet").text(fmtNumber(Math.round(p.totalBet)) + " bits");
  d3.select("#prof-balance")
    .attr("class", "kpi-val " + (p.balance < 0 ? "text-loss" : "text-win"))
    .text(fmtBits(p.balance));
  d3.select("#prof-winrate").text((p.winRate || 0).toFixed(1) + "%");
  d3.select("#prof-chase")
    .attr("class", "kpi-val " + (p.chasePct > 50 ? "text-loss" : ""))
    .text((p.chasePct > 0 ? "+" : "") + (p.chasePct || 0).toFixed(1) + "%");
  d3.select("#prof-max-bet").text(fmtNumber(Math.round(p.maxBet)) + " bits");

  // Diagnóstico Familiar Aprofundado
  let diagCard = d3.select("#prof-diagnostic");
  let badgeColor = p.riskLevel === "CRÍTICO" ? "#fee2e2" : p.riskLevel === "ELEVADO" ? "#ffedd5" : "#f1f5f9";
  let badgeTextColor = p.riskLevel === "CRÍTICO" ? "#991b1b" : p.riskLevel === "ELEVADO" ? "#9a3412" : "#334155";
  let borderColor = p.riskLevel === "CRÍTICO" ? "#dc2626" : p.riskLevel === "ELEVADO" ? "#ea580c" : "#0f172a";

  let title = "Diagnóstico Familiar: Perfil " + p.username;
  let summary = "";

  if (p.chasePct > 100 && p.balance < 0) {
    summary = `O jogador <strong>${p.username}</strong> sofreu um prejuízo severo de <strong>${fmtBits(Math.abs(p.balance))}</strong>. Apresenta o sinal de alarme mais perigoso da medicina aditiva: após cada derrota, aumentou a aposta seguinte em média <strong>+${p.chasePct.toFixed(1)}%</strong>. Este comportamento de tentar recuperar prejuízos anteriores dobrando as apostas levou à destruição quase instantânea do capital.`;
  } else if (p.winRate >= 55 && p.balance < 0) {
    summary = `Apesar de <strong>${p.username}</strong> ter ganho <strong>${p.winRate.toFixed(1)}%</strong> das rondas disputadas, o saldo final é um prejuízo de <strong>${fmtBits(Math.abs(p.balance))}</strong>. Este é o exemplo perfeito da ilusão do jogo: vitórias pequenas e frequentes mascaram perdas totais severas.`;
  } else if (p.balance > 0) {
    summary = `O jogador <strong>${p.username}</strong> acumula <strong>${fmtBits(p.balance)}</strong> positivos, tendo colocado em risco <strong>${fmtNumber(Math.round(p.totalBet))} bits</strong>. A literatura matemática e a margem de 1% da casa provam que a continuação do jogo reverterá este saldo favorável para perdas no longo prazo.`;
  } else {
    summary = `O jogador <strong>${p.username}</strong> disputou <strong>${p.games} rondas</strong> e acumulou um prejuízo de <strong>${fmtBits(Math.abs(p.balance))}</strong>.`;
  }

  diagCard
    .style("border-left-color", borderColor)
    .html(`
      <span class="diag-badge" style="background:${badgeColor}; color:${badgeTextColor};">Nível de Alarme: ${p.riskLevel}</span>
      <div class="diag-title">${title}</div>
      <div class="diag-body">${summary}</div>
      <div class="risk-signals-list">
        <div class="risk-signal-item">
          <div class="risk-signal-title">
            <span style="color:${p.chasePct > 50 ? '#dc2626' : '#16a34a'};">●</span> 1. Escalada de Apostas (Martingale)
          </div>
          <div class="risk-signal-desc">
            ${p.chasePct > 50 ? 'Aumenta em média <strong>+' + p.chasePct.toFixed(1) + '%</strong> a aposta após perder. Sinal crítico de perda de controlo.' : 'Não apresenta escalada agressiva de apostas após derrotas.'}
          </div>
        </div>

        <div class="risk-signal-item">
          <div class="risk-signal-title">
            <span style="color:${(p.winRate > 50 && p.balance < 0) ? '#dc2626' : '#16a34a'};">●</span> 2. Ilusão da Vitória Fácil
          </div>
          <div class="risk-signal-desc">
            ${(p.winRate > 50 && p.balance < 0) ? 'Ganha com frequência (' + p.winRate.toFixed(1) + '%), mas o dinheiro final desaparece. Ganhos minúsculos vs perdas totais.' : 'Relação coerente entre vitórias obtidas e resultado financeiro.'}
          </div>
        </div>

        <div class="risk-signal-item">
          <div class="risk-signal-title">
            <span style="color:${p.maxBet > 50000 ? '#dc2626' : '#16a34a'};">●</span> 3. Aposta Máxima Desmedida
          </div>
          <div class="risk-signal-desc">
            ${p.maxBet > 50000 ? 'Arriscou até <strong>' + fmtNumber(p.maxBet) + ' bits</strong> numa única ronda. Evidencia desespero em momentos de derrota.' : 'Apostas individuais mantidas dentro de valores proporcionais.'}
          </div>
        </div>

        <div class="risk-signal-item">
          <div class="risk-signal-title">
            <span style="color:${p.everPositive && p.balance < 0 ? '#dc2626' : '#16a34a'};">●</span> 4. Devolução de Lucro (Giveback)
          </div>
          <div class="risk-signal-desc">
            ${p.everPositive && p.peak > 0 ? 'Chegou a ter <strong>' + fmtBits(p.peak) + '</strong> de lucro e devolveu <strong>' + p.givebackPct.toFixed(0) + '%</strong> desse pico à banca. Desmonta a justificação "hoje à tarde eu estava a ganhar".' : 'Nunca esteve em saldo positivo no período analisado.'}
          </div>
        </div>

        <div class="risk-signal-item">
          <div class="risk-signal-title">
            <span style="color:${p.escalation >= 5 ? '#dc2626' : '#16a34a'};">●</span> 5. Fator de Escalada (Tilt)
          </div>
          <div class="risk-signal-desc">
            A maior aposta (${fmtNumber(p.maxBet)} b) foi <strong>${p.escalation.toFixed(1)}×</strong> superior à aposta típica mediana (${fmtNumber(Math.round(p.medianBet))} b).
          </div>
        </div>
      </div>
    `);

  drawProfileGames(username);
  drawProfileCashedOut(username);
}

function drawProfileGames(username) {
  let games = DATA.gameHistories[username] || [];
  let container = d3.select("#vis-profile-games");
  container.html("");

  if (!games.length) {
    container.html("<p style='padding:20px; color:#64748b;'>Sem histórico detalhado disponível para este jogador.</p>");
    return;
  }

  let width = 1100;
  let height = 260;
  let margin = { top: 25, right: 80, bottom: 42, left: 80 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let x = d3.scaleBand()
    .domain(games.map(d => d.idx))
    .range([margin.left, width - margin.right])
    .padding(0.24);

  let yBar = d3.scaleLinear()
    .domain([0, d3.max(games, d => d.bet) * 1.15])
    .range([height - margin.bottom, margin.top]);

  let minCum = d3.min(games, d => d.cum) || 0;
  let maxCum = d3.max(games, d => d.cum) || 0;
  let yLine = d3.scaleLinear()
    .domain([minCum * 1.15, Math.max(0, maxCum) * 1.15])
    .range([height - margin.bottom, margin.top]);

  // Eixo X
  let step = Math.max(1, Math.ceil(games.length / 20));
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).tickValues(x.domain().filter((d, i) => i % step === 0)).tickSize(0).tickPadding(8));

  // Eixo Esquerdo (Apostas)
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(yBar).ticks(4).tickFormat(d => d3.format("~s")(d) + " b").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  svg.append("text")
    .attr("x", margin.left)
    .attr("y", margin.top - 8)
    .attr("text-anchor", "start")
    .attr("font-size", "10px")
    .attr("font-weight", "700")
    .attr("fill", "#64748b")
    .text("Aposta por Ronda (Bits)");

  // Eixo Direito (Saldo Acumulado)
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + (width - margin.right) + ",0)")
    .call(d3.axisRight(yLine).ticks(4).tickFormat(d => d3.format("~s")(d) + " b").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  svg.append("text")
    .attr("x", width - margin.right)
    .attr("y", margin.top - 8)
    .attr("text-anchor", "end")
    .attr("font-size", "10px")
    .attr("font-weight", "700")
    .attr("fill", "#0f172a")
    .text("Saldo Líquido Acumulado");

  // Linha de Saldo 0
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", yLine(0))
    .attr("y2", yLine(0))
    .attr("stroke", "#94a3b8")
    .attr("stroke-dasharray", "3,3");

  // Barras de aposta
  svg.selectAll("rect.game-bar")
    .data(games)
    .join("rect")
      .attr("class", "game-bar")
      .attr("x", d => x(d.idx))
      .attr("y", d => yBar(d.bet))
      .attr("width", x.bandwidth())
      .attr("height", d => yBar(0) - yBar(d.bet))
      .attr("fill", d => d.isChase ? "#ea580c" : d.won ? "#16a34a" : "#dc2626")
      .attr("stroke", d => d.isChase ? "#9a3412" : "none")
      .attr("stroke-width", d => d.isChase ? 1.5 : 0)
      .attr("rx", 2)
      .attr("opacity", 0.9)
      .on("mousemove", function(event, d) {
        let chaseNote = d.isChase 
          ? "<br><strong style='color:#f97316;'><span class='comp-badge badge-warning'>Alerta Martingale</span> Aumentou a aposta em " + d.chaseMultiplier.toFixed(1) + "x após derrota!</strong>" 
          : "";
        showTooltip(
          "<strong>Ronda #" + d.idx + "</strong><br>" +
          "Aposta: " + fmtNumber(d.bet) + " bits<br>" +
          "Resultado: <strong style='color:" + (d.won ? "#86efac" : "#fca5a5") + ";'>" + (d.won ? "Ganhou (+" + fmtNumber(Math.round(d.profit)) + " bits)" : "Perdeu (-" + fmtNumber(d.bet) + " bits)") + "</strong><br>" +
          "Crash da Ronda: " + d.bustedAt + "x<br>" +
          "Saldo Acumulado: " + fmtBits(d.cum) + chaseNote,
          event
        );
      })
      .on("mouseleave", hideTooltip);

  // Linha de saldo contínua
  let line = d3.line()
    .x(d => x(d.idx) + x.bandwidth() / 2)
    .y(d => yLine(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(games)
    .attr("fill", "none")
    .attr("stroke", "#0f172a")
    .attr("stroke-width", 2.2)
    .attr("d", line);

  // Marcadores na linha de saldo
  svg.selectAll("circle.line-dot")
    .data(games)
    .join("circle")
      .attr("class", "line-dot")
      .attr("cx", d => x(d.idx) + x.bandwidth() / 2)
      .attr("cy", d => yLine(d.cum))
      .attr("r", 2.5)
      .attr("fill", "#0f172a");
}

function drawProfileCashedOut(username) {
  let games = DATA.gameHistories[username] || [];
  let container = d3.select("#vis-profile-cashedout");
  container.html("");

  if (!games.length) {
    container.html("<p style='padding:20px; color:#64748b;'>Sem dados de multiplicadores disponíveis para este jogador.</p>");
    return;
  }

  let width = 1100;
  let height = 260;
  let margin = { top: 25, right: 80, bottom: 42, left: 80 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let x = d3.scaleBand()
    .domain(games.map(d => d.idx))
    .range([margin.left, width - margin.right])
    .padding(0.24);

  let maxMult = Math.min(25, d3.max(games, d => Math.max(d.bustedAt, d.cashedOut || 1)) || 10);
  let y = d3.scaleLinear()
    .domain([1.0, Math.max(3.0, maxMult * 1.08)])
    .range([height - margin.bottom, margin.top]);

  // Linha de Referência 2.00x
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", y(2.0))
    .attr("y2", y(2.0))
    .attr("stroke", "#94a3b8")
    .attr("stroke-dasharray", "4,4")
    .attr("stroke-width", 1.2);

  svg.append("text")
    .attr("x", width - margin.right)
    .attr("y", y(2.0) - 5)
    .attr("text-anchor", "end")
    .attr("font-size", "10px")
    .attr("font-weight", "600")
    .attr("fill", "#64748b")
    .text("2.00x (Meta comum)");

  // Linha de Referência 1.00x (Crash Instantâneo)
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", y(1.0))
    .attr("y2", y(1.0))
    .attr("stroke", "#dc2626")
    .attr("stroke-width", 1.5);

  svg.append("text")
    .attr("x", margin.left)
    .attr("y", y(1.0) - 5)
    .attr("font-size", "10px")
    .attr("font-weight", "700")
    .attr("fill", "#dc2626")
    .text("1.00x (Perda Total Instantânea)");

  // Eixo X
  let step = Math.max(1, Math.ceil(games.length / 20));
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).tickValues(x.domain().filter((d, i) => i % step === 0)).tickSize(0).tickPadding(8));

  // Eixo Y
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => d.toFixed(1) + "x").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  // Haste vertical de cada ronda
  svg.selectAll("line.bust-stem")
    .data(games)
    .join("line")
      .attr("class", "bust-stem")
      .attr("x1", d => x(d.idx) + x.bandwidth() / 2)
      .attr("x2", d => x(d.idx) + x.bandwidth() / 2)
      .attr("y1", y(1.0))
      .attr("y2", d => y(Math.min(maxMult, d.bustedAt)))
      .attr("stroke", d => d.won ? "#cbd5e1" : "#fca5a5")
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", d => d.won ? "none" : "2,2");

  // Pontos de BustedAt (onde a ronda crashou)
  svg.selectAll("circle.bust-dot")
    .data(games)
    .join("circle")
      .attr("class", "bust-dot")
      .attr("cx", d => x(d.idx) + x.bandwidth() / 2)
      .attr("cy", d => y(Math.min(maxMult, d.bustedAt)))
      .attr("r", 4)
      .attr("fill", "#dc2626")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 1)
      .on("mousemove", function(event, d) {
        let status = d.won 
          ? "<span style='color:#86efac; font-weight:700;'>Ganhou (Retirou a " + d.cashedOut.toFixed(2) + "x)</span>" 
          : "<span style='color:#fca5a5; font-weight:700;'>Perdeu 100% da aposta</span>";
        showTooltip(
          "<strong>Ronda #" + d.idx + "</strong><br>" +
          "Crash da Banca: <strong>" + d.bustedAt.toFixed(2) + "x</strong><br>" +
          "Retirada (Cash Out): <strong>" + (d.cashedOut ? d.cashedOut.toFixed(2) + "x" : "Não conseguiu retirar") + "</strong><br>" +
          "Resultado: " + status,
          event
        );
      })
      .on("mouseleave", hideTooltip);

  // Pontos de CashedOut (quando retirou com sucesso)
  svg.selectAll("circle.cashout-dot")
    .data(games.filter(d => d.cashedOut !== null && d.won))
    .join("circle")
      .attr("class", "cashout-dot")
      .attr("cx", d => x(d.idx) + x.bandwidth() / 2)
      .attr("cy", d => y(Math.min(maxMult, d.cashedOut)))
      .attr("r", 4.5)
      .attr("fill", "#16a34a")
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 1.2)
      .on("mousemove", function(event, d) {
        showTooltip(
          "<strong>Ronda #" + d.idx + " · Ganhou</strong><br>" +
          "Retirou com Sucesso a: <strong>" + d.cashedOut.toFixed(2) + "x</strong><br>" +
          "A banca subiu até: <strong>" + d.bustedAt.toFixed(2) + "x</strong><br>" +
          "Lucro Obtido: +" + fmtNumber(Math.round(d.profit)) + " bits",
          event
        );
      })
      .on("mouseleave", hideTooltip);
}

function openProfile(username) {
  d3.select("#select-player").property("value", username);
  showScreen("profile");
  drawPlayerProfile(username);
}

// ==========================================
// NAVEGAÇÃO ENTRE ECRÃS (3 ECRÃS CANÓNICOS)
// ==========================================
function showScreen(screenId) {
  d3.selectAll(".screen").classed("active", false);
  d3.select("#screen-" + screenId).classed("active", true);

  d3.selectAll("nav button").classed("active", false);
  d3.select("#btn-tab-" + screenId).classed("active", true);

  if (screenId === "overview") {
    drawCumulative();
    drawHistogram();
    drawTiersChart();
  } else if (screenId === "players") {
    drawScatter();
    updateTable(filteredPlayers.length ? filteredPlayers : DATA.playersRaw);
    updateSelectionKpis(filteredPlayers.length ? filteredPlayers : DATA.playersRaw);
    setupComparisonSelectors();
  } else if (screenId === "profile") {
    let user = d3.select("#select-player").property("value") || "Alexy";
    drawPlayerProfile(user);
  }
}

// ==========================================
// INICIALIZAÇÃO GERAL
// ==========================================
function initUI() {
  filteredPlayers = [...DATA.playersRaw];

  // Preencher os 4 blocos de perguntas chave
  if (DATA.globalStats) {
    if (DATA.globalStats.regularLosingPct) {
      d3.select("#q1-winner-pct").text((100 - DATA.globalStats.regularLosingPct).toFixed(1) + "%");
    }
    if (DATA.globalStats.nonWhalesProfit) {
      let b = DATA.globalStats.nonWhalesProfit / 1000000;
      d3.select("#q2-loss-balance").text(b.toFixed(2) + "M");
    }
    if (DATA.globalStats.topLoser) {
      d3.select("#q3-top-loser-val").text(fmtBits(DATA.globalStats.topLoser.balance));
      d3.select("#q3-top-loser-user").text(DATA.globalStats.topLoser.username + " (" + fmtBits(DATA.globalStats.topLoser.balance) + ")");
    }
    if (DATA.globalStats.bustsUnder2Pct) {
      d3.select("#q4-bust-under2").text(DATA.globalStats.bustsUnder2Pct.toFixed(1) + "%");
    }
  }

  // Preencher KPIs de jogadores
  let sortedLosers = [...DATA.playersRaw].sort((a, b) => a.balance - b.balance);
  let sortedWinners = [...DATA.playersRaw].sort((a, b) => b.balance - a.balance);

  if (sortedLosers.length) {
    let topLoser = sortedLosers[0];
    d3.select("#kpi-top-loser-val").text(fmtBits(topLoser.balance));
    d3.select("#kpi-top-loser-user").text(topLoser.username + " (" + topLoser.games + " jogos, " + fmtNumber(Math.round(topLoser.totalBet)) + " bits apostados)");
  }

  if (sortedWinners.length) {
    let topWinner = sortedWinners[0];
    d3.select("#kpi-top-winner-val").text(fmtBits(topWinner.balance));
    d3.select("#kpi-top-winner-user").text(topWinner.username + " (" + topWinner.games + " jogos)");
  }

  if (DATA.globalStats && DATA.globalStats.totalRounds) {
    let avgBet = DATA.globalStats.totalBet / DATA.globalStats.totalRounds;
    d3.select("#kpi-avg-bet-val").text(fmtNumber(Math.round(avgBet)) + " bits");
  }

  if (DATA.playersRaw.length) {
    let totalBal = DATA.playersRaw.reduce((acc, p) => acc + p.balance, 0);
    let avgBal = totalBal / DATA.playersRaw.length;
    d3.select("#kpi-avg-balance-val")
      .attr("class", "kpi-val " + (avgBal < 0 ? "text-loss" : "text-win"))
      .text(fmtBits(avgBal));
  }

  setupProfileDropdown();
  setupComparisonSelectors();
  showScreen("overview");
}
