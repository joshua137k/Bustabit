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

// ESTADO GLOBAL DE FILTROS E JOGADORES
let filteredPlayers = [];
let scatterDots = null;
let currentBrushSelection = null;

// ==========================================
// MODAIS DE INFORMAÇÃO E GUIA FAMILIAR
// ==========================================
const KPI_EXPLANATIONS = {
  "loss-rate": {
    title: "Taxa de Perda Geral",
    body: `
      <p><strong>O que mede:</strong> Percentagem de todas as apostas realizadas no jogo em que o valor foi 100% perdido (o multiplicador explodiu antes de o apostador conseguir retirar).</p>
      <p><strong>Significado para a família:</strong> Quase metade de todas as tentativas resulta na perda total imediata da aposta. Não há "segunda oportunidade" nem "reembolso parcial": o dinheiro desaparece num segundo.</p>
      <p><strong>Sinal de alarme:</strong> À medida que o jogador disputa dezenas ou centenas de rondas, a probabilidade matemática de ser atingido por sequências de derrotas devastadoras torna-se de quase 100%.</p>
    `
  },
  "win-rate": {
    title: "Percentagem de Ganho (Apostas)",
    body: `
      <p><strong>O que mede:</strong> Percentagem de rondas em que o jogador conseguiu retirar a tempo com algum lucro positivo (57.4% no total da base de dados).</p>
      <p><strong>Significado para a família (A Ilusão do Ganho Frequente):</strong> Esta é a principal armadilha psicológica dos jogos de colisão (Crash games). Os jogadores ganham frequentemente quantias minúsculas (retirando a 1.05x ou 1.1x), o que ativa descargas de dopamina e cria a falsa convicção de que "a técnica é infalível".</p>
      <p><strong>O perigo real:</strong> Quando a derrota inevitável acontece, perde-se 100% da aposta. Bastam 1 ou 2 rondas de azar para anular os lucros acumulados de 20 vitórias seguidas.</p>
    `
  },
  "whale-balance": {
    title: "Saldo Coletivo dos Jogadores (Sem Baleias)",
    body: `
      <p><strong>O que mede:</strong> O saldo conjunto de todos os apostadores regulares da plataforma, excluindo apostas extremas acima de 50.000 bits (as chamadas "baleias").</p>
      <p><strong>Significado para a família:</strong> Desmascara o mito de que os utilizadores comuns ganham dinheiro. O saldo total dos apostadores normais é de <strong>-1.29 milhões de bits</strong> no vermelho. As poucas contas que aparecem no verde são exceções temporárias de altíssimo risco ou contas gigantes que distorcem as médias.</p>
    `
  },
  "top-loser": {
    title: "Maior Perdedor Registado",
    body: `
      <p><strong>O que mede:</strong> O apostador que sofreu o maior prejuízo financeiro líquido absoluto no período analisado.</p>
      <p><strong>Significado para a família:</strong> O jogador <em>Alexy</em> perdeu mais de 1.46 milhões de bits em apenas 47 rondas. Demonstra com que rapidez um jogador compulsivo pode queimar quantias astronómicas através de apostas sucessivas e escaladas de desespero.</p>
    `
  },
  "top-winner": {
    title: "Maior Vencedor (Caso Atípico)",
    body: `
      <p><strong>O que mede:</strong> O jogador com maior saldo positivo temporário na amostra.</p>
      <p><strong>Significado para a família:</strong> No jogo de azar, os ganhos de um indivíduo vêm diretamente do dinheiro perdido por centenas de outros. A existência de um vencedor serve como "isco" de marketing para incentivar os restantes a continuarem a arriscar as suas poupanças.</p>
    `
  },
  "avg-bet": {
    title: "Aposta Média Coletiva",
    body: `
      <p><strong>O que mede:</strong> A média aritmética do valor colocado em risco por ronda disputada.</p>
      <p><strong>Significado para a família:</strong> Permite avaliar se o montante que o seu familiar está a arriscar por jogada se enquadra na norma ou se está em níveis de risco excessivo e desproporcionado.</p>
    `
  },
  "avg-balance": {
    title: "Saldo Médio por Jogador",
    body: `
      <p><strong>O que mede:</strong> O retorno financeiro médio esperado por cada participante ativo (-311 bits).</p>
      <p><strong>Significado para a família:</strong> Confirma que a expectativa matemática a longo prazo de qualquer participante no Bustabit é terminar com prejuízo líquido.</p>
    `
  },
  "prof-games": {
    title: "Total de Apostas Disputadas",
    body: `
      <p><strong>O que mede:</strong> Quantidade de rondas de jogo disputadas por este utilizador.</p>
      <p><strong>Significado para a família:</strong> Indica o grau de envolvimento e tempo gasto na plataforma. Volumes elevados são um sinal direto de perda de controlo sobre o hábito.</p>
    `
  },
  "prof-total-bet": {
    title: "Total Dinheiro Apostado (Volume em Risco)",
    body: `
      <p><strong>O que mede:</strong> A soma de todas as apostas realizadas pelo jogador.</p>
      <p><strong>Significado para a família:</strong> Muitas vezes o apostador esconde a dimensão real do problema dizendo "só perdi uma quantia pequena hoje". Esta métrica expõe a fortuna real que já passou pelas mãos dele e foi colocada em perigo.</p>
    `
  },
  "prof-balance": {
    title: "Saldo Líquido Final",
    body: `
      <p><strong>O que mede:</strong> O balanço financeiro absoluto: Lucros Totais menos Apostas Totais.</p>
      <p><strong>Significado para a família:</strong> É a verdade nua e crua. Se este valor estiver a vermelho (negativo), o jogador está objetivamente no prejuízo, desmentindo qualquer argumento de que "o jogo compensa".</p>
    `
  },
  "prof-win-rate": {
    title: "Taxa de Vitória do Jogador",
    body: `
      <p><strong>O que mede:</strong> Percentagem de rondas ganhas por este jogador individualmente.</p>
      <p><strong>Significado para a família:</strong> Jogadores com taxas de vitória de 60% ou mais (como <em>maras</em>) continuam no prejuízo profundo porque as poucas derrotas foram com valores muito maiores do que os ganhos obtidos.</p>
    `
  },
  "prof-chase": {
    title: "Perseguição de Perdas (Chase / Martingale)",
    body: `
      <p><strong>O que mede:</strong> A percentagem média de aumento no valor da aposta logo após o jogador sofrer uma derrota.</p>
      <p><strong>Significado para a família (O Sinal de Alarme Mais Crítico):</strong> Quando um jogador perde, se tiver autocontrolo reduz a aposta ou para de jogar. Um valor de +100% ou +250% significa que o jogador dobra ou triplica a aposta na ronda seguinte para tentar recuperar rapidamente o dinheiro perdido. Este padrão aditivo destrói poupanças familiares em questão de minutos.</p>
    `
  },
  "prof-max-bet": {
    title: "Maior Aposta Única",
    body: `
      <p><strong>O que mede:</strong> A aposta de pico mais elevada registada numa única jogada.</p>
      <p><strong>Significado para a família:</strong> Revela momentos de desespero e desregulação emocional, onde o jogador arrisca montantes desmedidos de uma só vez.</p>
    `
  }
};

function openGameModal() {
  d3.select("#modal-game").classed("open", true);
}

function closeGameModal() {
  d3.select("#modal-game").classed("open", false);
}

function openKpiModal(kpiKey) {
  let info = KPI_EXPLANATIONS[kpiKey] || {
    title: "Informação do Indicador",
    body: "<p>Informação detalhada não disponível.</p>"
  };
  d3.select("#modal-kpi-title").text(info.title);
  d3.select("#modal-kpi-content").html(info.body);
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
// ECRÃ 1: VISÃO GLOBAL
// ==========================================
function drawHistogram() {
  let container = d3.select("#vis-histogram");
  container.html("");

  let width = 500;
  let height = 240;
  let margin = { top: 25, right: 20, bottom: 40, left: 50 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let bins = DATA.periodsRaw.all.hist || [];
  if (!bins.length) return;

  let x = d3.scaleBand()
    .domain(bins.map(d => d.label))
    .range([margin.left, width - margin.right])
    .padding(0.28);

  let y = d3.scaleLinear()
    .domain([0, d3.max(bins, d => d.pct) * 1.18])
    .range([height - margin.bottom, margin.top]);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).tickSize(0).tickPadding(8));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d => d + "%").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  // Barras com cores distintas (< 2x escuro para alertar de perda imediata)
  svg.selectAll("rect.hist-bar")
    .data(bins)
    .join("rect")
      .attr("class", "hist-bar")
      .attr("x", d => x(d.label))
      .attr("y", d => y(d.pct))
      .attr("width", x.bandwidth())
      .attr("height", d => y(0) - y(d.pct))
      .attr("fill", d => d.under2 ? "#1a1a1a" : "#b0b0b8")
      .attr("rx", 3)
      .on("mousemove", function(event, d) {
        let note = d.under2 
          ? "<br><span style='color:#fca5a5;'>⚠️ Mais de metade de todos os jogos crasham aqui!</span>" 
          : "";
        showTooltip("<strong>Intervalo: " + d.label + "</strong><br>Percentagem: " + d.pct.toFixed(1) + "% (" + fmtNumber(d.count) + " jogos)" + note, event);
      })
      .on("mouseleave", hideTooltip);

  // Rótulos nas barras
  svg.selectAll("text.bar-label")
    .data(bins)
    .join("text")
      .attr("class", "bar-label")
      .attr("x", d => x(d.label) + x.bandwidth() / 2)
      .attr("y", d => y(d.pct) - 5)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "700")
      .attr("fill", "#374151")
      .text(d => d.pct.toFixed(1) + "%");
}

function drawCumulative() {
  let container = d3.select("#vis-cumulative");
  container.html("");

  let width = 500;
  let height = 240;
  let margin = { top: 25, right: 25, bottom: 40, left: 65 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let parseDate = d3.timeParse("%Y-%m-%d");
  let series = (DATA.periodsRaw.all.daily || [])
    .map(d => ({ dt: parseDate(d.date), cum: d.cum }))
    .filter(d => d.dt instanceof Date && !isNaN(d.dt) && !isNaN(d.cum));

  if (!series.length) return;

  let x = d3.scaleTime()
    .domain(d3.extent(series, d => d.dt))
    .range([margin.left, width - margin.right]);

  let minVal = Math.min(0, d3.min(series, d => d.cum) || 0);
  let maxVal = Math.max(0, d3.max(series, d => d.cum) || 0);

  let y = d3.scaleLinear()
    .domain([minVal * 1.12, maxVal * 1.12])
    .range([height - margin.bottom, margin.top]);

  // Linha de equilíbrio 0
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", y(0))
    .attr("y2", y(0))
    .attr("stroke", "#9ca3af")
    .attr("stroke-dasharray", "4,4")
    .attr("stroke-width", 1.5);

  svg.append("text")
    .attr("x", width - margin.right)
    .attr("y", y(0) - 5)
    .attr("text-anchor", "end")
    .attr("font-size", "10px")
    .attr("fill", "#6b7280")
    .text("0 bits (Equilíbrio)");

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.timeFormat("%d %b")).tickSize(0).tickPadding(8));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d => d3.format("~s")(d) + " b").tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  // Área sombreada do saldo negativo
  let area = d3.area()
    .x(d => x(d.dt))
    .y0(y(0))
    .y1(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(series)
    .attr("fill", "rgba(217, 56, 41, 0.08)")
    .attr("d", area);

  // Linha de saldo acumulado
  let line = d3.line()
    .x(d => x(d.dt))
    .y(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(series)
    .attr("fill", "none")
    .attr("stroke", "#111827")
    .attr("stroke-width", 2.2)
    .attr("d", line);

  // Pontos de hover com tooltip
  svg.selectAll("circle.cum-dot")
    .data(series.filter((d, i) => i % Math.ceil(series.length / 10) === 0))
    .join("circle")
      .attr("class", "cum-dot")
      .attr("cx", d => x(d.dt))
      .attr("cy", d => y(d.cum))
      .attr("r", 4)
      .attr("fill", "#111827")
      .on("mousemove", function(event, d) {
        showTooltip("<strong>Data: " + d3.timeFormat("%d/%m/%Y")(d.dt) + "</strong><br>Saldo Acumulado: " + fmtBits(d.cum), event);
      })
      .on("mouseleave", hideTooltip);
}

// ==========================================
// ECRÃ 2: JOGADORES, FILTROS E COMPARAÇÃO
// ==========================================
function applyFilters() {
  let typeFilter = d3.select("#filter-type").property("value");
  let multFilter = d3.select("#filter-mult").property("value");
  let gamesFilter = d3.select("#filter-games").property("value");

  filteredPlayers = DATA.playersRaw.filter(p => {
    // Filtro por Perfil de Risco
    if (typeFilter !== "all" && p.type !== typeFilter) return false;

    // Filtro por Multiplicador Alvo
    if (multFilter !== "all" && p.multGroup !== multFilter) return false;

    // Filtro por Volume de Jogos
    if (gamesFilter === "1-10" && (p.games < 1 || p.games > 10)) return false;
    if (gamesFilter === "10-50" && (p.games <= 10 || p.games > 50)) return false;
    if (gamesFilter === "50+" && p.games <= 50) return false;

    return true;
  });

  drawScatter();
  updateTable(filteredPlayers);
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
}

function drawScatter() {
  let container = d3.select("#vis-scatter");
  container.html("");

  let width = 500;
  let height = 360;
  let margin = { top: 25, right: 25, bottom: 42, left: 68 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let xMetric = d3.select("#scatter-x-axis").empty() ? "games" : d3.select("#scatter-x-axis").property("value");
  let yScaleType = d3.select("#scatter-y-scale").empty() ? "symlog" : d3.select("#scatter-y-scale").property("value");
  
  let dataset = filteredPlayers.length ? filteredPlayers : DATA.playersRaw;
  let plotData = dataset;

  // Se o utilizador optar por ocultar o outlier extremo (+3.18M bits)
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
    // Escala Simétrica: posiciona o 0 exatamente no meio do gráfico!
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
    // Escala Linear (normal ou sem outlier)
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

  // Fundo subtil: Zona de Ganho (verde suave)
  if (zeroY > margin.top) {
    svg.append("rect")
      .attr("x", margin.left)
      .attr("y", margin.top)
      .attr("width", width - margin.left - margin.right)
      .attr("height", Math.max(0, zeroY - margin.top))
      .attr("fill", "rgba(46, 125, 50, 0.035)");

    svg.append("text")
      .attr("x", width - margin.right - 8)
      .attr("y", margin.top + 13)
      .attr("text-anchor", "end")
      .attr("font-size", "10px")
      .attr("font-weight", "600")
      .attr("fill", "#2e7d32")
      .attr("opacity", 0.65)
      .text("▲ ZONA DE GANHO (+)");
  }

  // Fundo subtil: Zona de Prejuízo (vermelho suave)
  if (zeroY < height - margin.bottom) {
    svg.append("rect")
      .attr("x", margin.left)
      .attr("y", zeroY)
      .attr("width", width - margin.left - margin.right)
      .attr("height", Math.max(0, (height - margin.bottom) - zeroY))
      .attr("fill", "rgba(217, 56, 41, 0.045)");

    svg.append("text")
      .attr("x", width - margin.right - 8)
      .attr("y", height - margin.bottom - 8)
      .attr("text-anchor", "end")
      .attr("font-size", "10px")
      .attr("font-weight", "600")
      .attr("fill", "#d93829")
      .attr("opacity", 0.65)
      .text("▼ ZONA DE PREJUÍZO (-)");
  }

  // Linha de Saldo Neutro (0) bem nítida e visível
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", zeroY)
    .attr("y2", zeroY)
    .attr("stroke", "#444444")
    .attr("stroke-dasharray", "4,3")
    .attr("stroke-width", 1.4);

  svg.append("text")
    .attr("x", margin.left + 6)
    .attr("y", zeroY - 4)
    .attr("font-size", "10px")
    .attr("font-weight", "700")
    .attr("fill", "#444444")
    .text("0 bits (Ponto Neutro)");

  // Eixo X
  let xAxis = d3.axisBottom(x).ticks(5).tickSize(0).tickPadding(8);
  if (xMetric === "totalBet") {
    xAxis.tickFormat(d => d3.format("~s")(d) + " b");
  }
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(xAxis);

  // Rótulo Eixo X
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", height - 8)
    .attr("text-anchor", "middle")
    .attr("font-size", "11px")
    .attr("font-weight", "600")
    .attr("fill", "#666666")
    .text(xMetric === "games" ? "Número de Jogos Realizados (Frequência)" : "Dinheiro Total Apostado em Bits (Volume)");

  // Eixo Y
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(yAxisGenerator)
    .call(g => g.select(".domain").remove());

  // Cores semânticas originais simples
  let colors = {
    "Alto Risco": "#d93829",
    "Moderado": "#111111",
    "Ocasional": "#888888"
  };

  // Círculos com raio dependente do valor apostado
  scatterDots = svg.selectAll("circle.dot")
    .data(plotData)
    .join("circle")
      .attr("class", "dot")
      .attr("cx", d => x(d[xMetric]))
      .attr("cy", d => y(d.balance))
      .attr("r", d => Math.max(3.5, Math.min(10, Math.sqrt(d.totalBet) / 350)))
      .attr("fill", d => colors[d.type] || "#111111")
      .attr("opacity", 0.75)
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 0.6)
      .on("mousemove", function(event, d) {
        showTooltip(
          "<strong>" + d.username + "</strong> (" + d.type + ")<br>" +
          "Jogos: " + d.games + "<br>" +
          "Total Apostado: " + fmtNumber(Math.round(d.totalBet)) + " bits<br>" +
          "Saldo Líquido: <span style='color:" + (d.balance < 0 ? "#fca5a5" : "#86efac") + "; font-weight:700;'>" + fmtBits(d.balance) + "</span><br>" +
          "Taxa de Vitória: " + d.winRate.toFixed(1) + "%<br>" +
          "<span style='font-size:10px; color:#cccccc;'>Clique para ver o perfil completo</span>",
          event
        );
      })
      .on("mouseleave", hideTooltip)
      .on("click", function(event, d) {
        openProfile(d.username);
      });

  // Brushing
  let brush = d3.brush()
    .extent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]])
    .on("brush end", function(event) {
      let selection = event.selection;
      if (!selection) {
        scatterDots.attr("opacity", 0.75).attr("r", d => Math.max(3.5, Math.min(10, Math.sqrt(d.totalBet) / 350)));
        updateTable(plotData);
        return;
      }

      let [[x0, y0], [x1, y1]] = selection;
      let selected = [];

      scatterDots.each(function(d) {
        let cx = x(d[xMetric]);
        let cy = y(d.balance);
        let inside = (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1);
        d3.select(this)
          .attr("opacity", inside ? 1 : 0.12)
          .attr("r", inside ? 6.5 : 2.5);
        if (inside) {
          selected.push(d);
        }
      });

      updateTable(selected);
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
    tr.append("td").html("<span class='comp-badge " + (p.type === "Alto Risco" ? "badge-danger" : p.type === "Moderado" ? "badge-info" : "badge-neutral") + "'>" + p.type + "</span>");
    tr.append("td").attr("class", "num").text(p.games);
    tr.append("td").attr("class", "num").text(fmtNumber(Math.round(p.totalBet)));
    tr.append("td").attr("class", "num " + (p.balance < 0 ? "text-loss" : "text-win")).text(fmtBits(p.balance));
  });
}

// ==========================================
// COMPARAÇÃO DIRETA DE 2 JOGADORES (HEAD-TO-HEAD)
// ==========================================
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

  // Defaults: Alexy vs maras (ou allg1124)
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

  d3.select("#comp-head-p1").html("<strong>" + p1.username + "</strong> (" + p1.type + ") <button class='btn-reset' style='padding:2px 6px; font-size:11px;' onclick=\"openProfile('" + p1.username + "')\">Ver Perfil</button>");
  d3.select("#comp-head-p2").html("<strong>" + p2.username + "</strong> (" + p2.type + ") <button class='btn-reset' style='padding:2px 6px; font-size:11px;' onclick=\"openProfile('" + p2.username + "')\">Ver Perfil</button>");

  let tbody = d3.select("#compare-tbody");
  tbody.html("");

  function addRow(label, v1, v2, isLoss1 = false, isLoss2 = false) {
    let tr = tbody.append("tr");
    tr.append("td").html("<strong>" + label + "</strong>");
    tr.append("td").attr("class", isLoss1 ? "text-loss" : "").html(v1);
    tr.append("td").attr("class", isLoss2 ? "text-loss" : "").html(v2);
  }

  addRow("Jogos Disputados", p1.games + " rondas", p2.games + " rondas");
  addRow("Dinheiro Total Apostado", fmtNumber(Math.round(p1.totalBet)) + " bits", fmtNumber(Math.round(p2.totalBet)) + " bits");
  addRow("Saldo Líquido", fmtBits(p1.balance), fmtBits(p2.balance), p1.balance < 0, p2.balance < 0);
  addRow("Taxa de Vitória (%)", p1.winRate.toFixed(1) + "% (" + p1.wins + "V / " + p1.losses + "D)", p2.winRate.toFixed(1) + "% (" + p2.wins + "V / " + p2.losses + "D)");
  addRow("Aposta Média", fmtNumber(Math.round(p1.avgBet)) + " bits", fmtNumber(Math.round(p2.avgBet)) + " bits");
  addRow("Perseguição de Perdas (Chase)", (p1.chasePct > 0 ? "+" : "") + p1.chasePct.toFixed(1) + "%", (p2.chasePct > 0 ? "+" : "") + p2.chasePct.toFixed(1) + "%", p1.chasePct > 50, p2.chasePct > 50);

  function getEval(p) {
    if (p.chasePct > 100 && p.balance < 0) return "⚠️ Padrão crítico: perseguição de perdas agressiva (+ " + p.chasePct.toFixed(1) + "% após derrotas).";
    if (p.winRate > 55 && p.balance < 0) return "⚠️ Falsa sensação de vitória: ganhou " + p.winRate.toFixed(1) + "% das rondas mas está no prejuízo.";
    if (p.balance > 0) return "ℹ️ Temporariamente positivo, mas alto risco de reversão.";
    return "ℹ️ Perdas moderadas ao longo de " + p.games + " jogos.";
  }

  addRow("Avaliação Familiar", getEval(p1), getEval(p2));
}

// ==========================================
// ECRÃ 3: PERFIL DO JOGADOR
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
      type: "Alto Risco"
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

  // Diagnóstico para o Familiar (Estilo Simples)
  let diagCard = d3.select("#prof-diagnostic");
  let diagTitle = "";
  let diagText = "";
  let diagBorder = "#111111";

  if (p.chasePct > 100 && p.balance < 0) {
    diagBorder = "#d93829";
    diagTitle = "Padrão de Risco: Perseguição de Perdas (Martingale)";
    diagText = `O jogador <strong>${p.username}</strong> perdeu um total de <strong>${fmtBits(Math.abs(p.balance))}</strong>. Após cada derrota, aumentou a aposta seguinte em média <strong>+${p.chasePct.toFixed(1)}%</strong>. Este comportamento de tentar recuperar o dinheiro aumentando a aposta é o principal fator de perdas rápidas.`;
  } else if (p.winRate >= 55 && p.balance < 0) {
    diagBorder = "#d93829";
    diagTitle = "Ilusão do Ganho Frequente";
    diagText = `Apesar de ter ganho <strong>${p.winRate.toFixed(1)}%</strong> das rondas disputadas, o saldo final de <strong>${p.username}</strong> é negativo em <strong>${fmtBits(Math.abs(p.balance))}</strong>. Isto demonstra como pequenos ganhos frequentes mascaram perdas totais severas.`;
  } else if (p.balance > 0) {
    diagBorder = "#2e7d32";
    diagTitle = "Saldo Positivo Temporário";
    diagText = `O jogador <strong>${p.username}</strong> acumula <strong>${fmtBits(p.balance)}</strong> positivos, tendo arriscado <strong>${fmtNumber(Math.round(p.totalBet))} bits</strong>. A continuação de apostas frequentes tende matematicamente a reverter este ganho.`;
  } else {
    diagBorder = "#111111";
    diagTitle = "Perfil de Perdas Moderado";
    diagText = `O jogador <strong>${p.username}</strong> disputou <strong>${p.games} rondas</strong> e apresenta um prejuízo líquido de <strong>${fmtBits(Math.abs(p.balance))}</strong>.`;
  }

  diagCard
    .style("border-left-color", diagBorder)
    .html(`
      <div style="font-weight:700; margin-bottom:4px; color:${diagBorder === '#111111' ? '#111111' : diagBorder};">${diagTitle}</div>
      <div style="color:#555555; line-height:1.45;">${diagText}</div>
    `);

  // Gráfico Ronda a Ronda
  let games = DATA.gameHistories[username] || [];
  let container = d3.select("#vis-profile-games");
  container.html("");

  if (!games.length) {
    container.html("<p style='padding:20px; color:#6b7280;'>Sem histórico detalhado disponível para este jogador.</p>");
    return;
  }

  let width = 1000;
  let height = 240;
  let margin = { top: 25, right: 75, bottom: 40, left: 75 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let x = d3.scaleBand()
    .domain(games.map(d => d.idx))
    .range([margin.left, width - margin.right])
    .padding(0.28);

  let yBar = d3.scaleLinear()
    .domain([0, d3.max(games, d => d.bet) * 1.15])
    .range([height - margin.bottom, margin.top]);

  let minCum = d3.min(games, d => d.cum) || 0;
  let maxCum = d3.max(games, d => d.cum) || 0;
  let yLine = d3.scaleLinear()
    .domain([minCum * 1.15, Math.max(0, maxCum) * 1.15])
    .range([height - margin.bottom, margin.top]);

  // Eixo X
  let step = Math.ceil(games.length / 18);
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
    .attr("font-weight", "600")
    .attr("fill", "#6b7280")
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
    .attr("font-weight", "600")
    .attr("fill", "#2b5c8f")
    .text("Saldo Líquido Acumulado");

  // Linha de Saldo 0
  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", yLine(0))
    .attr("y2", yLine(0))
    .attr("stroke", "#cbd5e1")
    .attr("stroke-dasharray", "3,3");

  // Barras de apostas (Verde = Ganhou, Vermelho = Perdeu)
  svg.selectAll("rect.game-bar")
    .data(games)
    .join("rect")
      .attr("class", "game-bar")
      .attr("x", d => x(d.idx))
      .attr("y", d => yBar(d.bet))
      .attr("width", x.bandwidth())
      .attr("height", d => yBar(0) - yBar(d.bet))
      .attr("fill", d => d.won ? "#2e7d32" : "#d93829")
      .attr("rx", 2)
      .attr("opacity", 0.85)
      .on("mousemove", function(event, d) {
        showTooltip(
          "<strong>Ronda #" + d.idx + "</strong><br>" +
          "Aposta: " + fmtNumber(d.bet) + " bits<br>" +
          "Resultado: <span style='color:" + (d.won ? "#86efac" : "#fca5a5") + "; font-weight:700;'>" + (d.won ? "Ganhou (+" + fmtNumber(Math.round(d.profit)) + " bits)" : "Perdeu (-" + fmtNumber(d.bet) + " bits)") + "</span><br>" +
          "Bust da Ronda: " + d.bustedAt + "x<br>" +
          "Saldo Acumulado: " + fmtBits(d.cum),
          event
        );
      })
      .on("mouseleave", hideTooltip);

  // Linha de Saldo Acumulado (Simples)
  let line = d3.line()
    .x(d => x(d.idx) + x.bandwidth() / 2)
    .y(d => yLine(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(games)
    .attr("fill", "none")
    .attr("stroke", "#111111")
    .attr("stroke-width", 2)
    .attr("d", line);

  // Marcadores na linha de saldo
  svg.selectAll("circle.line-dot")
    .data(games)
    .join("circle")
      .attr("class", "line-dot")
      .attr("cx", d => x(d.idx) + x.bandwidth() / 2)
      .attr("cy", d => yLine(d.cum))
      .attr("r", 2.5)
      .attr("fill", "#111111");
}

function openProfile(username) {
  d3.select("#select-player").property("value", username);
  showScreen("profile");
  drawPlayerProfile(username);
}

// ==========================================
// NAVEGAÇÃO DE ECRÃS
// ==========================================
function showScreen(screenId) {
  d3.selectAll(".screen").classed("active", false);
  d3.select("#screen-" + screenId).classed("active", true);

  d3.selectAll("nav button").classed("active", false);
  d3.select("#btn-tab-" + screenId).classed("active", true);

  if (screenId === "overview") {
    drawHistogram();
    drawCumulative();
  } else if (screenId === "players") {
    drawScatter();
    updateTable(filteredPlayers.length ? filteredPlayers : DATA.playersRaw);
    setupComparisonSelectors();
  } else if (screenId === "profile") {
    let user = d3.select("#select-player").property("value") || "Alexy";
    drawPlayerProfile(user);
  }
}

// INICIALIZAÇÃO GERAL APÓS LEITURA DO CSV
function initUI() {
  filteredPlayers = [...DATA.playersRaw];

  // Atualizar KPIs da Visão Global
  if (DATA.globalStats) {
    if (DATA.globalStats.lossRate) {
      d3.select("#kpi-loss-rate").text(DATA.globalStats.lossRate.toFixed(1) + "%");
    }
    if (DATA.globalStats.winRate) {
      d3.select("#kpi-win-rate").text(DATA.globalStats.winRate.toFixed(1) + "%");
    }
    if (DATA.globalStats.nonWhalesProfit) {
      let b = DATA.globalStats.nonWhalesProfit / 1000000;
      d3.select("#kpi-whale-balance").text(b.toFixed(2) + "M bits");
    }
  }

  // Atualizar KPIs do Ecrã 2 (Jogadores)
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

  // Preparar dropdowns
  setupProfileDropdown();
  setupComparisonSelectors();

  // Desenhar ecrã inicial
  showScreen("overview");
}
