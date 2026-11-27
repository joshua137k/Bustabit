// ==========================================
// FORMATADORES EM PORTUGUÊS
// ==========================================
const fmtInt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const fmtDec = (n, d = 1) => {
  const parts = Number(n).toFixed(d).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return parts.length > 1 ? `${parts[0]},${parts[1]}` : parts[0];
};
const fmtSignedDec = (n, d = 1) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${fmtDec(Math.abs(n), d)}`;
const unitBits = (n) => (Math.round(Math.abs(n)) === 1 ? "bit" : "bits");
const unitRondas = (n) => (Math.round(Math.abs(n)) === 1 ? "ronda" : "rondas");
const EUR_PER_BTC_2016 = 720; // Preço médio do Bitcoin em Out–Dez 2016 (1.000.000 bits = 1 BTC ≈ 720 €)

function fmtEurFromBits(bits) {
  const eur = (bits / 1_000_000) * EUR_PER_BTC_2016;
  const absE = Math.abs(eur);
  const sign = eur < 0 ? "−" : eur > 0 ? "+" : "";
  if (absE >= 10) return `${sign}${fmtInt(Math.round(absE))} €`;
  return `${sign}${fmtDec(absE, 2)} €`;
}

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
let activePattern = "all"; // "all" | "trap" | "chaser" | "tilt" | "giveback" | "active" | "whales" | "ultrasafe"
let activeBinFilter = null; // id 0..7 vindo da Fig. 1
let brushSelectedUsernames = null; // Set ou null
let activeProfileUser = "Alexy";
let zoomRange3 = null; // [startIdx, endIdx] na Fig. 7 & 8
let currentScreen = "overview";
let navHistory = [];

const SCREEN_LABELS = {
  overview: "Página Inicial (Diagnóstico)",
  stats: "Estatísticas e Rankings",
  players: "Explorar Padrões",
  profile: "Raio-X do Jogador"
};

const EXAMPLE_USERS = [
  { u: "Alexy", tag: "Alexy (−1,47M)", isLoss: true },
  { u: "maras", tag: "maras (62,5% vit · −752k)", isLoss: true },
  { u: "meanmachine1", tag: "meanmachine1 (75,7% vit · −61k)", isLoss: true },
  { u: "char999", tag: "char999 (68,2% vit · −75k)", isLoss: true },
  { u: "allg1124", tag: "allg1124 (+3,18M)", isLoss: false }
];

function getPalette() {
  return {
    navy: "#0f172a",
    win: "#15803d",
    winSoft: "#4ade80",
    winBg: "#ecfdf5",
    winArea: "rgba(21, 128, 61, 0.15)",
    winZone: "rgba(21, 128, 61, 0.06)",
    winTooltip: "#86efac",
    loss: "#dc2626",
    lossSoft: "#f87171",
    lossBg: "#fef2f2",
    lossArea: "rgba(220, 38, 38, 0.14)",
    lossZone: "rgba(220, 38, 38, 0.06)",
    lossTooltip: "#fca5a5",
    instant: "#991b1b",
    chase: "#d97706",
    chaseBg: "#fffbeb",
    chaseStroke: "#78350f",
    moderate: "#15803d",
    occasional: "#64748b",
    neutral: "#0f172a",
    muted: "#334155",
    grid: "#cbd5e1"
  };
}

function drawSrijPillBadge(parent, x, y, text, fill = "#132a46") {
  const padX = 8;
  const h = 20;
  const w = Math.max(46, text.length * 6.6 + padX * 2);
  const g = parent.append("g").attr("transform", `translate(${x - w / 2}, ${y - h / 2})`).style("pointer-events", "none");
  g.append("rect").attr("width", w).attr("height", h).attr("rx", 3).attr("fill", fill);
  g.append("text")
    .attr("x", w / 2).attr("y", h / 2 + 4)
    .attr("text-anchor", "middle").attr("font-size", "10.5px").attr("font-weight", "700").attr("fill", "#ffffff")
    .text(text);
}

// ==========================================
// EXPLICAÇÕES DOS KPIS DEDICADAS À FAMÍLIA
// ==========================================
const KPI_EXPLANATIONS = {
  "q1": {
    title: "Quem Ganha no Bustabit? (O Mito do Vencedor)",
    body: `
      <p><strong>A Verdade:</strong> Entre os jogadores habituais (&ge;20 rondas), cerca de metade tem pequenos saldos positivos de poucos bits, mas os grandes lucros concentram-se em casos extremos isolados.</p>
      <p><strong>O Outlier Principal:</strong> <em>allg1124</em> ganhou <strong>+3.182.621 bits</strong> em 101 jogos — um caso atípico que distorce as médias globais.</p>
    `
  },
  "q2": {
    title: "Quem Perde? (A Esmagadora Maioria das Apostas)",
    body: `
      <p><strong>A Verdade:</strong> Ao remover apenas ~1% de apostas gigantes (&gt;50.000 bits), o saldo coletivo das restantes 49.507 jogadas comuns afunda para <strong>−1,29 milhões de bits</strong>.</p>
    `
  },
  "q3": {
    title: "Quem Perde Mais? (O Preço da Persistência)",
    body: `
      <p><strong>O Caso Alexy:</strong> Perdeu <strong>−1.465.228 bits</strong> em apenas 47 rondas ao escalar apostas até 1.000.000 bits após derrotas.</p>
    `
  },
  "q4": {
    title: "Porque Perdem Sempre? (A Anatomia da Armadilha)",
    body: `
      <p><strong>1. Rebentamentos &lt; 2,00× (51,1%):</strong> Mais de metade das 42.152 rondas únicas cortam antes de duplicar.</p>
      <p><strong>2. Cortes Instantâneos &le; 1,00× (889 rondas):</strong> É matematicamente impossível retirar a tempo; perde-se 100% no arranque.</p>
      <p><strong>3. Assimetria Fatal:</strong> A saída mediana é de 1,21× (+23%), mas perder custa −100%. Uma derrota apaga ~4 a 5 vitórias típicas.</p>
    `
  },
  "top-loser": {
    title: "Maior Prejuízo Individual Registado",
    body: `<p><strong>Alexy:</strong> Perdeu −1.465.228 bits em 47 rondas. Entrou num ciclo violento de Martingale onde chegou a arriscar 1.000.000 bits numa única jogada.</p>`
  },
  "top-winner": {
    title: "Maior Vencedor Atípico (Outlier)",
    body: `<p><strong>allg1124:</strong> Saldo de +3.182.621 bits em 101 jogos. Em vez de o apagar do gráfico, mostramos a bolinha dele com o valor real para transparência total.</p>`
  },
  "avg-bet": {
    title: "Aposta Média Global",
    body: `<p>Média do valor colocado em risco por aposta em toda a amostra (2.935 bits).</p>`
  },
  "avg-balance": {
    title: "Saldo Médio (+551 bits) vs. Realidade sem Outlier (−216 bits)",
    body: `<p>A média aritmética das 4.149 contas dá <strong>+551 bits</strong> apenas porque 1 único outlier (<em>allg1124</em>, +3,18M) puxa a média para cima. Sem esse único jogador, a média cai para <strong>−216 bits/conta</strong> (e a mediana global é apenas +1,5 bits).</p>`
  },
  "prof-games": {
    title: "Rondas na Amostra",
    body: `<p>Número de apostas observadas para este jogador nesta amostra aleatória de 50.000 registos.</p>`
  },
  "prof-total-bet": {
    title: "Volume Total em Risco",
    body: `<p>Soma de todo o capital arriscado pelo jogador nas rondas observadas.</p>`
  },
  "prof-balance": {
    title: "Saldo Líquido Acumulado",
    body: `<p>Soma real de lucros e perdas (com registos <code>NA</code> contabilizados rigorosamente como perda de 100% da aposta).</p>`
  },
  "prof-win-rate": {
    title: "Taxa de Vitória (%)",
    body: `<p>Percentagem de apostas ganhas. Muitos jogadores com 60%–75% de vitórias têm prejuízo pesado porque ganham trocos e perdem apostas grandes.</p>`
  },
  "prof-chase": {
    title: "Perseguição de Perdas (Loss Chasing / Martingale)",
    body: `<p>Mede a subida do valor apostado imediatamente após uma derrota. Triângulos âmbar (&#9650;) na Fig. 7 assinalam cada escalada.</p>`
  },
  "prof-max-bet": {
    title: "Maior Aposta Única",
    body: `<p>Pico máximo colocado em risco numa só ronda. Comparado com a aposta mínima, revela escaladas de desespero (<em>tilt</em>).</p>`
  },
  "chart-cum": {
    title: "Fig. 2 · Evolução do Saldo Coletivo",
    body: `<p>Acompanha a soma acumulada dos resultados diários. No modo <strong>Sem Baleias (&le;50k)</strong>, vê-se a queda constante até <strong>−1,29M bits</strong>.</p>`
  },
  "chart-hist": {
    title: "Fig. 1 · Onde Retiram vs. Onde o Jogo Rebenta",
    body: `<p>As barras superiores mostram onde os vencedores fizeram <em>Cash Out</em>; as inferiores mostram onde cada uma das 42.152 rondas únicas cortou.</p>`
  },
  "chart-tiers": {
    title: "Fig. 3 · Maioria vs. Outliers Reais (Bolinhas)",
    body: `<p>As barras centrais mostram o saldo médio dos <strong>98% jogadores comuns</strong> (|saldo| &le; 100.000 bits), todos negativos. Nas faixas laterais, em vez de esconder os outliers extremos (&gt; 100k), desenhamos a <strong>bolinha (●) de cada outlier</strong> com o seu nome e valor real. Clique em qualquer bolinha para abrir o Raio-X.</p>`
  },
  "chart-scatter": {
    title: "Fig. 6 · Mapa de Padrões dos Jogadores",
    body: `<p><strong>Quadrante «Falsa Segurança»:</strong> À direita da linha dos 50% de vitórias e abaixo de 0 estão os jogadores que ganham a maioria das rondas mas perdem dinheiro. Na vista linear, os outliers extremos surgem como bolinhas na borda superior com o valor real.</p>`
  },
  "chart-prof-games": {
    title: "Fig. 7 · Aposta vs. Saldo Acumulado",
    body: `<p>O painel superior mostra o valor apostado (âmbar &#9650; = subiu aposta após perder); o inferior mostra o saldo acumulado. Para &gt;45 jogadas, use o mini-mapa em baixo para fazer zoom.</p>`
  },
  "chart-patterns": {
    title: "Fig. 5 · Tipos de Jogadores e Padrões de Risco",
    body: `
      <p>Cada barra identifica um perfil comportamental real observado nos 4.149 jogadores:</p>
      <ul>
        <li><strong>Conservador (Saída &lt; 1,30× · Verde):</strong> jogadores cuja saída mediana é muito baixa para tentar «garantir» pequenas vitórias frequentes.</li>
        <li><strong>Escalada / Tilt (&ge; 5× · Vermelho):</strong> contas (com &ge;5 jogos) cuja aposta máxima atingiu pelo menos 5 vezes a sua aposta mediana — forte sinal de perda de controlo emocional.</li>
        <li><strong>Devolveu Todo o Lucro (Giveback · Vermelho):</strong> jogadores que chegaram a estar positivos na amostra mas continuaram a jogar até terminarem no prejuízo.</li>
        <li><strong>Falsa Segurança (&ge; 50% vit. · Vermelho):</strong> contas que ganharam metade ou mais das suas apostas, mas acabaram com saldo negativo.</li>
        <li><strong>Perseguidor de Perdas / Loss Chasing (Vermelho):</strong> jogadores que aumentaram a aposta imediatamente após perder em pelo menos 50% das suas derrotas (estratégia tipo Martingale).</li>
        <li><strong>Baleia (&gt; 50.000 bits · Âmbar):</strong> contas que colocaram pelo menos uma aposta gigante acima de 50.000 bits (~36 € em 2016) numa única ronda.</li>
      </ul>
    `
  },
  "chart-prof-cashout": {
    title: "Fig. 8 · Intenção (Cashed Out) vs. Realidade (Busted At)",
    body: `<p>Nas rondas ganhas, a linha vertical é <strong>verde</strong> da base até onde o jogador retirou (<em>Cashed Out</em>) e <strong>vermelha</strong> daí até onde a banca cortou (<em>Busted At</em>). Nas derrotas, toda a linha surge a <strong>vermelho</strong>.</p>`
  }
};

// ==========================================
// GESTÃO DE MODAIS + SIMULADOR JOGÁVEL FIEL AO BUSTABIT
// ==========================================
const SIM_START_BALANCE = 500;
const SIM_GROWTH_K = 0.115; // m(t) = exp(0.115 * t)

const simState = {
  balance: SIM_START_BALANCE,
  rounds: 0,
  wins: 0,
  history: [],
  phase: "idle", // "idle" | "running" | "cashed_out" | "crashed"
  bet: 50,
  autoCashout: null,
  bustedAt: 1.0,
  cashoutMult: null,
  cashoutT: null,
  profit: 0,
  startTs: 0,
  lastTs: 0,
  simElapsed: 0,
  postCashoutRealTime: 0,
  currentMult: 1.0,
  points: [],
  rafId: null
};

function sampleRealBust() {
  const arr = DATA && DATA.bustedAtArray;
  if (arr && arr.length > 0) {
    const raw = arr[Math.floor(Math.random() * arr.length)];
    return raw <= 1.0 ? 1.0 : Number(raw.toFixed(2));
  }
  if (Math.random() < 0.021) return 1.0;
  return Math.max(1.01, Math.floor(99 / Math.max(0.0001, 1 - Math.random())) / 100);
}

function stopSimRaf() {
  if (simState.rafId !== null) {
    cancelAnimationFrame(simState.rafId);
    simState.rafId = null;
  }
}

function updateSimHud() {
  const pill = d3.select("#sim-balance-pill");
  if (pill.empty()) return;
  pill
    .text(`Saldo: ${fmtInt(simState.balance)} ${unitBits(simState.balance)}`)
    .classed("is-win", simState.balance > SIM_START_BALANCE)
    .classed("is-loss", simState.balance < SIM_START_BALANCE);

  const eurStr = fmtEurFromBits(simState.balance).replace("+", "");
  d3.select("#sim-eur-equiv").text(`(≈ ${eurStr} em 2016)`);
  d3.select("#sim-round-stats").html(
    `Rondas: <strong>${fmtInt(simState.rounds)}</strong> · Vitórias: <strong>${fmtInt(simState.wins)}</strong>`
  );

  const betInput = document.getElementById("sim-bet-input");
  const autoInput = document.getElementById("sim-auto-input");
  const isBusy = simState.phase === "running" || simState.phase === "cashed_out";

  if (betInput) {
    betInput.max = Math.max(1, simState.balance);
    betInput.disabled = isBusy;
  }
  if (autoInput) autoInput.disabled = isBusy;
  d3.selectAll(".sim-quick-btns .sim-quick-btn").property("disabled", isBusy);

  const btn = d3.select("#sim-action-btn");
  if (simState.phase === "running") {
    const livePayout = Math.round(simState.bet * simState.currentMult);
    const liveGain = Math.max(0, livePayout - simState.bet);
    btn
      .classed("is-cashout", true)
      .property("disabled", false)
      .text(`RETIRAR AGORA (+${fmtInt(liveGain)} ${unitBits(liveGain)})`);
  } else if (simState.phase === "cashed_out") {
    btn
      .classed("is-cashout", false)
      .property("disabled", true)
      .text(`Retiraste a ${fmtDec(simState.cashoutMult, 2)}× · A aguardar crash...`);
  } else if (simState.balance <= 0) {
    btn
      .classed("is-cashout", false)
      .property("disabled", false)
      .text("Saldo a 0 — Repor 500 bits");
  } else {
    btn
      .classed("is-cashout", false)
      .property("disabled", false)
      .text("Apostar e Jogar");
  }

  const histEl = d3.select("#sim-history");
  if (!simState.history.length) {
    histEl.html(`<span>Últimos crashes reais (amostrados das 42.152 rondas de <code>bustabit.csv</code>): —</span>`);
  } else {
    const chips = simState.history.slice(0, 10).map(h => {
      const cls = h.won ? "win" : "loss";
      const lbl = h.won ? `${fmtDec(h.bust, 2)}× (saíste ${fmtDec(h.co, 2)}×)` : `${fmtDec(h.bust, 2)}×`;
      return `<span class="sim-hist-chip ${cls}">${lbl}</span>`;
    }).join("");
    histEl.html(`<span>Últimas rondas:</span> ${chips}`);
  }
}

function drawSimSvg() {
  const container = d3.select("#demo-game-svg");
  if (container.empty()) return;
  container.html("");

  const pal = getPalette();
  const width = 580;
  const height = 185;
  const margin = { top: 20, right: 24, bottom: 26, left: 52 };
  const w = width - margin.left - margin.right;
  const h = height - margin.top - margin.bottom;

  const svg = container.append("svg").attr("viewBox", [0, 0, width, height]);
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const maxT = Math.max(6, simState.simElapsed * 1.15);
  const maxM = Math.max(2.2, simState.currentMult * 1.2);

  const x = d3.scaleLinear().domain([0, maxT]).range([0, w]);
  const y = d3.scaleLinear().domain([1.0, maxM]).range([h, 0]);

  g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(4).tickSize(-w).tickFormat(""));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(4).tickFormat(v => `${fmtDec(v, 2)}×`).tickSize(0).tickPadding(6)).call(sel => sel.select(".domain").remove());
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => `${fmtDec(v, 0)}s`).tickSize(0).tickPadding(6));

  if (simState.autoCashout && simState.autoCashout > 1 && simState.autoCashout <= maxM) {
    g.append("line")
      .attr("x1", 0).attr("x2", w)
      .attr("y1", y(simState.autoCashout)).attr("y2", y(simState.autoCashout))
      .attr("stroke", pal.win).attr("stroke-dasharray", "4,4").attr("stroke-width", 1.2);
    g.append("text")
      .attr("x", w - 4).attr("y", y(simState.autoCashout) - 4)
      .attr("text-anchor", "end").attr("font-size", 10).attr("font-weight", 700).attr("fill", pal.win)
      .text(`Auto-retirar: ${fmtDec(simState.autoCashout, 2)}×`);
  }

  const pts = simState.points;
  if (pts.length >= 2) {
    const lineGen = d3.line().x(d => x(d.t)).y(d => y(d.m));
    if (simState.cashoutT !== null) {
      const winPts = pts.filter(p => p.t <= simState.cashoutT);
      if (!winPts.length || winPts[winPts.length - 1].t < simState.cashoutT) {
        winPts.push({ t: simState.cashoutT, m: simState.cashoutMult });
      }
      const afterPts = [{ t: simState.cashoutT, m: simState.cashoutMult }, ...pts.filter(p => p.t > simState.cashoutT)];

      g.append("path").datum(winPts).attr("fill", "none").attr("stroke", pal.win).attr("stroke-width", 3).attr("d", lineGen);
      if (afterPts.length >= 2) {
        g.append("path").datum(afterPts).attr("fill", "none").attr("stroke", pal.loss).attr("stroke-width", 2.2).attr("stroke-dasharray", "5,4").attr("d", lineGen);
      }
      g.append("circle")
        .attr("cx", x(simState.cashoutT)).attr("cy", y(simState.cashoutMult))
        .attr("r", 6).attr("fill", pal.win).attr("stroke", "#ffffff").attr("stroke-width", 2);
    } else {
      const strokeCol = simState.phase === "crashed" ? pal.loss : pal.win;
      const areaCol = simState.phase === "crashed" ? pal.lossArea : pal.winArea;
      const areaGen = d3.area().x(d => x(d.t)).y0(h).y1(d => y(d.m));
      g.append("path").datum(pts).attr("fill", areaCol).attr("d", areaGen);
      g.append("path").datum(pts).attr("fill", "none").attr("stroke", strokeCol).attr("stroke-width", 3).attr("d", lineGen);
    }

    const lastPt = pts[pts.length - 1];
    g.append("circle")
      .attr("cx", x(lastPt.t)).attr("cy", y(lastPt.m))
      .attr("r", simState.phase === "running" ? 5 : 6.2)
      .attr("fill", simState.phase === "running" ? pal.win : pal.loss)
      .attr("stroke", "#ffffff").attr("stroke-width", 2);
  } else if (simState.phase === "crashed" && simState.bustedAt <= 1.0) {
    g.append("circle")
      .attr("cx", x(0)).attr("cy", y(1.0))
      .attr("r", 7).attr("fill", pal.loss).attr("stroke", "#ffffff").attr("stroke-width", 2);
  }
}

function setSimBetQuick(kind, val) {
  const input = document.getElementById("sim-bet-input");
  if (!input || simState.phase === "running" || simState.phase === "cashed_out") return;
  const maxB = Math.max(1, simState.balance);
  let next = Number(input.value) || 50;
  if (kind === "fixed") next = Math.min(val, maxB);
  else if (kind === "double") next = Math.min(Math.max(1, next * 2), maxB);
  else if (kind === "all") next = maxB;
  input.value = Math.max(1, Math.floor(next));
}

function resetBustabitSim() {
  stopSimRaf();
  simState.balance = SIM_START_BALANCE;
  simState.rounds = 0;
  simState.wins = 0;
  simState.history = [];
  simState.phase = "idle";
  simState.bet = 50;
  simState.autoCashout = null;
  simState.bustedAt = 1.0;
  simState.cashoutMult = null;
  simState.cashoutT = null;
  simState.simElapsed = 0;
  simState.currentMult = 1.0;
  simState.points = [];

  const betInput = document.getElementById("sim-bet-input");
  if (betInput) betInput.value = 50;

  d3.select("#sim-mult-val").attr("class", "sim-mult-val").text("1,00×");
  d3.select("#sim-mult-sub").text("Pronto — escolhe a aposta e clica em «Apostar e Jogar»");
  d3.select("#demo-game-caption").html(
    `Começa com <strong>500 bits</strong> (≈ 0,36 € em 2016). Cada ponto de crash é sorteado diretamente das <strong>42.152 rondas reais</strong> de <code>bustabit.csv</code>.`
  );
  updateSimHud();
  drawSimSvg();
}

function cashOutSim(forcedMult = null) {
  if (simState.phase !== "running") return;
  const pal = getPalette();
  const co = forcedMult !== null ? forcedMult : Number(simState.currentMult.toFixed(2));
  simState.cashoutMult = Math.max(1.01, Math.min(co, simState.bustedAt));
  simState.cashoutT = Math.log(simState.cashoutMult) / SIM_GROWTH_K;

  const payout = Math.round(simState.bet * simState.cashoutMult);
  const gain = payout - simState.bet;
  simState.profit = gain;
  simState.balance += payout;
  simState.phase = "cashed_out";
  simState.postCashoutRealTime = 0;

  d3.select("#sim-mult-sub").html(
    `<span style="color:${pal.win};">Retiraste a ${fmtDec(simState.cashoutMult, 2)}× (+${fmtInt(gain)} bits)! A ver onde rebenta...</span>`
  );
  d3.select("#demo-game-caption").html(
    `<strong style="color:${pal.win};">Boa saída (+${fmtInt(gain)} bits)!</strong> Apostaste <strong>${fmtInt(simState.bet)} bits</strong> e retiraste a <strong>${fmtDec(simState.cashoutMult, 2)}×</strong>. O gráfico continua até ao crash real desta ronda.`
  );
  updateSimHud();
}

function finishSimRound() {
  stopSimRaf();
  const pal = getPalette();
  const didWin = simState.phase === "cashed_out";
  const bust = simState.bustedAt;
  const tBust = bust <= 1.0 ? 0 : Math.log(bust) / SIM_GROWTH_K;

  simState.currentMult = bust;
  simState.simElapsed = tBust;
  if (bust > 1.0 && (!simState.points.length || simState.points[simState.points.length - 1].m < bust)) {
    simState.points.push({ t: tBust, m: bust });
  }

  simState.rounds += 1;
  if (didWin) simState.wins += 1;
  simState.history.unshift({ bust, won: didWin, co: simState.cashoutMult });
  if (simState.history.length > 12) simState.history.pop();

  if (didWin) {
    simState.phase = "idle";
    d3.select("#sim-mult-val").attr("class", "sim-mult-val is-crashed").text(`CRASH ${fmtDec(bust, 2)}×`);
    d3.select("#sim-mult-sub").html(
      `<span style="color:${pal.win};">Ganhaste +${fmtInt(simState.profit)} bits (saíste a ${fmtDec(simState.cashoutMult, 2)}× antes do crash a ${fmtDec(bust, 2)}×)</span>`
    );
    d3.select("#demo-game-caption").html(
      `<strong style="color:${pal.win};">Vitória (+${fmtInt(simState.profit)} bits):</strong> Retiraste a <strong>${fmtDec(simState.cashoutMult, 2)}×</strong> e a ronda real rebentou a <strong>${fmtDec(bust, 2)}×</strong>. Saldo atual: <strong>${fmtInt(simState.balance)} bits</strong>.`
    );
  } else {
    simState.phase = "crashed";
    simState.profit = -simState.bet;
    d3.select("#sim-mult-val").attr("class", "sim-mult-val is-crashed").text(`REBENTOU ${fmtDec(bust, 2)}×`);
    d3.select("#sim-mult-sub").html(
      `<span style="color:${pal.loss};">Perdeste −${fmtInt(simState.bet)} ${unitBits(simState.bet)} (100% da aposta)</span>`
    );
    const instantMsg = bust <= 1.0
      ? ` <strong>Corte instantâneo logo a 1,00×!</strong> (acontece em 2,1% das rondas reais — impossível retirar a tempo).`
      : ` Não retiraste antes do corte — uma única derrota apaga várias vitórias pequenas.`;
    const zeroMsg = simState.balance <= 0 ? ` <strong>Ficaste a 0 bits!</strong> Clica em «Repor 500 bits» para testar outra vez.` : "";
    d3.select("#demo-game-caption").html(
      `<strong style="color:${pal.loss};">Derrota (−${fmtInt(simState.bet)} bits):</strong> O jogo rebentou a <strong>${fmtDec(bust, 2)}×</strong>.${instantMsg}${zeroMsg}`
    );
  }

  const betInput = document.getElementById("sim-bet-input");
  if (betInput && simState.balance > 0 && Number(betInput.value) > simState.balance) {
    betInput.value = simState.balance;
  }

  updateSimHud();
  drawSimSvg();
}

function simTick(ts) {
  if (!simState.startTs) {
    simState.startTs = ts;
    simState.lastTs = ts;
  }
  const realDt = Math.min(0.1, (ts - simState.lastTs) / 1000);
  simState.lastTs = ts;

  const speed = simState.phase === "cashed_out" ? 4.5 : 1.0;
  simState.simElapsed += realDt * speed;
  if (simState.phase === "cashed_out") {
    simState.postCashoutRealTime += realDt;
  }

  const nextMult = Math.exp(SIM_GROWTH_K * simState.simElapsed);

  if (simState.phase === "running" && simState.autoCashout && nextMult >= simState.autoCashout && simState.autoCashout <= simState.bustedAt) {
    simState.currentMult = simState.autoCashout;
    simState.points.push({ t: Math.log(simState.autoCashout) / SIM_GROWTH_K, m: simState.autoCashout });
    cashOutSim(simState.autoCashout);
  }

  if (nextMult >= simState.bustedAt || (simState.phase === "cashed_out" && simState.postCashoutRealTime >= 2.2)) {
    finishSimRound();
    return;
  }

  simState.currentMult = nextMult;
  simState.points.push({ t: simState.simElapsed, m: nextMult });

  d3.select("#sim-mult-val")
    .attr("class", `sim-mult-val ${simState.phase === "running" ? "is-running" : ""}`)
    .text(`${fmtDec(nextMult, 2)}×`);

  if (simState.phase === "running") {
    const liveGain = Math.max(0, Math.round(simState.bet * nextMult) - simState.bet);
    d3.select("#sim-action-btn").text(`RETIRAR AGORA (+${fmtInt(liveGain)} ${unitBits(liveGain)})`);
  }

  drawSimSvg();
  simState.rafId = requestAnimationFrame(simTick);
}

function startSimRound() {
  if (simState.balance <= 0) {
    resetBustabitSim();
    return;
  }
  const betInput = document.getElementById("sim-bet-input");
  const autoInput = document.getElementById("sim-auto-input");
  let bet = Math.floor(Number(betInput ? betInput.value : 50));
  if (!Number.isFinite(bet) || bet < 1) bet = 1;
  if (bet > simState.balance) bet = simState.balance;
  if (betInput) betInput.value = bet;

  let autoCo = autoInput && autoInput.value.trim() !== "" ? Number(autoInput.value.replace(",", ".")) : null;
  if (autoCo !== null && (!Number.isFinite(autoCo) || autoCo < 1.01)) autoCo = null;

  stopSimRaf();
  simState.bet = bet;
  simState.autoCashout = autoCo;
  simState.balance -= bet;
  simState.bustedAt = sampleRealBust();
  simState.cashoutMult = null;
  simState.cashoutT = null;
  simState.profit = 0;
  simState.startTs = 0;
  simState.lastTs = 0;
  simState.simElapsed = 0;
  simState.postCashoutRealTime = 0;
  simState.currentMult = 1.0;
  simState.points = [{ t: 0, m: 1.0 }];

  if (simState.bustedAt <= 1.0) {
    simState.phase = "running";
    finishSimRound();
    return;
  }

  simState.phase = "running";
  d3.select("#sim-mult-val").attr("class", "sim-mult-val is-running").text("1,00×");
  d3.select("#sim-mult-sub").text(`Aposta ativa: ${fmtInt(bet)} bits · Clica em «RETIRAR AGORA» antes do crash!`);
  d3.select("#demo-game-caption").html(
    `Ronda a decorrer com <strong>${fmtInt(bet)} bits</strong> em jogo. Quanto mais esperares, maior o prémio — mas pode rebentar a qualquer décima de segundo!`
  );

  updateSimHud();
  drawSimSvg();
  simState.rafId = requestAnimationFrame(simTick);
}

function handleSimAction() {
  if (simState.phase === "running") {
    cashOutSim();
  } else if (simState.phase === "cashed_out") {
    return;
  } else {
    startSimRound();
  }
}

function openSupportModal() { d3.select("#modal-support").classed("open", true); }
function closeSupportModal() { d3.select("#modal-support").classed("open", false); }
function openGameModal() {
  d3.select("#modal-game").classed("open", true);
  updateSimHud();
  drawSimSvg();
}
function closeGameModal() {
  stopSimRaf();
  if (simState.phase === "running") {
    simState.balance += simState.bet;
    simState.phase = "idle";
    simState.points = [];
    simState.currentMult = 1.0;
  } else if (simState.phase === "cashed_out") {
    simState.rounds += 1;
    simState.wins += 1;
    simState.history.unshift({ bust: simState.bustedAt, won: true, co: simState.cashoutMult });
    simState.phase = "idle";
  }
  d3.select("#modal-game").classed("open", false);
}

function openKpiModal(key) {
  const item = KPI_EXPLANATIONS[key] || { title: "Informação", body: "<p>Informação não disponível.</p>" };
  const mentionsBits = /\bbit(s)?\b/i.test(item.body) || /\bbit(s)?\b/i.test(item.title);
  const euroNote = mentionsBits
    ? `<p style="margin-top:10px; padding-top:8px; border-top:1px solid #cbd5e1; font-size:12px; color:#0f172a;"><strong>Equivalência em Euros (2016):</strong> 1.000.000 bits = 1 Bitcoin (BTC) &approx; <strong>720 €</strong> (1.000 bits &approx; 0,72 € · ~1.389 bits &approx; 1 €).</p>`
    : "";
  d3.select("#modal-kpi-title").text(item.title);
  d3.select("#modal-kpi-content").html(item.body + euroNote);
  d3.select("#modal-kpi").classed("open", true);
}
function closeKpiModal() { d3.select("#modal-kpi").classed("open", false); }

function closeModalOnBackdrop(event, modalId) {
  if (event.target && event.target.id === modalId) {
    if (modalId === "modal-game") {
      closeGameModal();
    } else {
      d3.select("#" + modalId).classed("open", false);
    }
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
function updateWhaleDetailBox() {
  const box = d3.select("#whale-detail-box");
  if (!showWhales) {
    box.style("display", "none");
    return;
  }
  const S = DATA.globalStats;
  box.style("display", "block").html(`
    <div><strong>O que é uma «Baleia» neste estudo?</strong> Considerámos <em>baleia</em> qualquer jogada única acima de <strong>50.000 bits</strong> (≈ <strong>36 €</strong> em 2016) — mais de <strong>${fmtInt(Math.round(50000 / Math.max(1, S.commonMedianBet)))}×</strong> acima da aposta típica mediana dos jogadores comuns (${fmtInt(S.commonMedianBet)} bits). Embora sejam menos de 1% das jogadas, dominam o volume total e invertem artificialmente o saldo global e as barras da Fig. 3.</div>
    <div class="whale-stats-grid">
      <div class="whale-stat-pill">
        <div class="wk">Apostas Baleia (&gt;50k)</div>
        <div class="wv">${fmtInt(S.whaleBets)} (${fmtDec(S.whalePct, 2)}%)</div>
      </div>
      <div class="whale-stat-pill">
        <div class="wk">Volume das Baleias</div>
        <div class="wv">${fmtBitsShort(S.whaleBetSum).replace("+", "")} bits (${fmtDec(S.whaleVolumePct, 1)}%)</div>
      </div>
      <div class="whale-stat-pill">
        <div class="wk">Aposta Média Baleia</div>
        <div class="wv">${fmtInt(S.whaleAvgBet)} bits (${fmtEurFromBits(S.whaleAvgBet).replace("+", "")})</div>
      </div>
      <div class="whale-stat-pill">
        <div class="wk">Aposta Base Comum (&le;50k)</div>
        <div class="wv">Mediana ${fmtInt(S.commonMedianBet)} · Média ${fmtInt(S.commonAvgBet)}</div>
      </div>
    </div>
  `);
}

function setWhalesFilter(enableWhales) {
  showWhales = enableWhales;
  d3.select("#btn-whales-off").classed("active", !showWhales);
  d3.select("#btn-whales-on").classed("active", showWhales);
  updateWhaleDetailBox();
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
      body: `Clique em qualquer barra do gráfico acima para saltar para a Secção 3 e explorar os jogadores reais com esse perfil de saída.`
    }
  ];

  d3.select("#vis1-explain-cards")
    .selectAll("div.explain-box")
    .data(explainData)
    .join("div")
    .attr("class", d => `explain-box ${d.cls}`)
    .html(d => `<strong>${d.title}</strong>${d.body}`);
}

/** Fig. 1: Gráfico Espelhado CashedOut (cima) vs BustedAt (baixo). */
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
        + `<div style="margin-top:5px;color:#cbd5e1;">Clique para filtrar jogadores na Secção 3 &rarr;</div>`,
        event
      );
    })
    .on("mouseleave", hideTooltip)
    .on("click", (_e, d) => {
      activeBinFilter = d.id;
      activePattern = "all";
      brushSelectedUsernames = null;
      showScreen("players", true);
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
  const height = 275;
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
    .attr("x", width - margin.right).attr("y", zeroY - 6)
    .attr("text-anchor", "end")
    .attr("font-size", "10px").attr("font-weight", "600").attr("fill", pal.muted)
    .text("0 bits (Equilíbrio)");

  const areaGen = d3.area()
    .x(d => x(d.dt))
    .y0(zeroY)
    .y1(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  const plotW = width - margin.left - margin.right;
  const defs = svg.append("defs");
  defs.append("clipPath")
    .attr("id", "cum-clip-pos")
    .append("rect")
    .attr("x", margin.left)
    .attr("y", margin.top)
    .attr("width", plotW)
    .attr("height", Math.max(0, zeroY - margin.top));

  defs.append("clipPath")
    .attr("id", "cum-clip-neg")
    .append("rect")
    .attr("x", margin.left)
    .attr("y", zeroY)
    .attr("width", plotW)
    .attr("height", Math.max(0, height - margin.bottom - zeroY));

  svg.append("path")
    .datum(series)
    .attr("clip-path", "url(#cum-clip-pos)")
    .attr("fill", pal.winArea)
    .attr("d", areaGen);

  svg.append("path")
    .datum(series)
    .attr("clip-path", "url(#cum-clip-neg)")
    .attr("fill", pal.lossArea)
    .attr("d", areaGen);

  svg.append("path")
    .datum(series)
    .attr("fill", "none")
    .attr("stroke", pal.navy)
    .attr("stroke-width", 2.4)
    .attr("d", d3.line().x(d => x(d.dt)).y(d => y(d.cum)).curve(d3.curveMonotoneX));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.timeFormat("%d %b")).tickSize(0).tickPadding(8));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => fmtBitsAxis(d)).tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  const step = Math.max(1, Math.floor(series.length / 8));
  svg.selectAll("circle.cum-dot")
    .data(series.filter((d, i) => i % step === 0 || i === series.length - 1))
    .join("circle")
    .attr("cx", d => x(d.dt))
    .attr("cy", d => y(d.cum))
    .attr("r", 4.2)
    .attr("fill", d => (d.cum < 0 ? pal.loss : pal.win))
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 1.2)
    .on("mousemove", (event, d) => {
      const label = showWhales
        ? `<br><span style='color:${d.cum < 0 ? pal.lossTooltip : pal.winTooltip};'>Com apostas gigantes (&gt;50k) incluídas</span>`
        : `<br><span style='color:${d.cum < 0 ? pal.lossTooltip : pal.winTooltip};'>Apostas comuns (&le;50k bits)</span>`;
      showTooltip(`<strong>Data: ${d3.timeFormat("%d/%m/%Y")(d.dt)}</strong><br>Saldo Acumulado: <strong>${fmtBits(d.cum)}</strong>${label}`, event);
    })
    .on("mouseleave", hideTooltip);

  const last = series[series.length - 1];
  const badgeX = Math.min(width - margin.right - 34, x(last.dt) - 6);
  const badgeY = Math.max(margin.top + 8, Math.min(height - margin.bottom - 14, y(last.cum) + (last.cum < 0 ? 18 : -18)));
  svg.append("line")
    .attr("x1", x(last.dt)).attr("y1", y(last.cum))
    .attr("x2", badgeX).attr("y2", badgeY)
    .attr("stroke", pal.navy).attr("stroke-width", 1);
  drawSrijPillBadge(svg, badgeX, badgeY, fmtBitsShort(last.cum), last.cum < 0 ? pal.loss : pal.win);
}

/**
 * Fig. 3: Em vez de apagar outliers, mostra barras da média dos 98% comuns (|saldo| <= 100k)
 * no centro + TODOS os outliers reais (> 100k) como bolinhas clicáveis nas faixas laterais
 * com o seu valor real rotulado!
 */
function drawTiersChart() {
  const container = d3.select("#vis-tiers");
  container.html("");

  const pal = getPalette();
  const width = 560;
  const height = 275;
  const margin = { top: 28, right: 16, bottom: 38, left: 108 };

  const svg = container.append("svg").attr("viewBox", [0, 0, width, height]);
  const allPlayers = DATA.playersRaw || [];
  if (!allPlayers.length) return;

  const OUTLIER_CUT = 100000;
  const tiers = [
    { label: "1–4 Jogos", sub: "Início", min: 1, max: 4, players: [] },
    { label: "5–19 Jogos", sub: "Casual", min: 5, max: 19, players: [] },
    { label: "20–49 Jogos", sub: "Regular", min: 20, max: 49, players: [] },
    { label: "50+ Jogos", sub: "Frequente", min: 50, max: Infinity, players: [] }
  ];

  allPlayers.forEach(p => {
    const t = tiers.find(tier => p.games >= tier.min && p.games <= tier.max);
    if (t) t.players.push(p);
  });

  const tierData = tiers.map(t => {
    const core = t.players.filter(p => Math.abs(p.balance) <= OUTLIER_CUT);
    const negOutliers = t.players.filter(p => p.balance < -OUTLIER_CUT).sort((a, b) => a.balance - b.balance);
    const posOutliers = t.players.filter(p => p.balance > OUTLIER_CUT).sort((a, b) => b.balance - a.balance);
    const coreMean = core.length ? core.reduce((s, p) => s + p.balance, 0) / core.length : 0;
    const allMean = t.players.length ? t.players.reduce((s, p) => s + p.balance, 0) / t.players.length : 0;
    const losingPct = t.players.length ? (t.players.filter(p => p.balance < 0).length / t.players.length) * 100 : 0;
    return {
      label: t.label,
      totalCount: t.players.length,
      coreCount: core.length,
      coreMean,
      allMean,
      losingPct,
      negOutliers,
      posOutliers,
      topNeg: negOutliers[0] || null,
      topPos: posOutliers[0] || null
    };
  });

  if (showWhales) {
    d3.select("#fig3-title").html(`<span class="fig-tri">&#9660;</span> Fig. 3 - Saldo Médio Total por Frequência (Com Baleias nas Barras)`);
    d3.select("#fig3-desc").text(`Inclui todas as ${fmtInt(allPlayers.length)} contas — incluindo baleias e outliers extremos somados diretamente às barras (em bits).`);
    d3.select("#fig3-legend").html(`
      <span class="legend-item"><span class="legend-swatch" style="background:var(--win);"></span> Saldo médio positivo (puxado por baleias)</span>
      <span class="legend-item"><span class="legend-swatch" style="background:var(--loss);"></span> Saldo médio negativo</span>
    `);

    const mAll = { top: 24, right: 64, bottom: 38, left: 108 };
    const yAll = d3.scaleBand().domain(tierData.map(d => d.label)).range([mAll.top, height - mAll.bottom]).padding(0.32);
    const minM = Math.min(-2000, d3.min(tierData, d => d.allMean) || -5000);
    const maxM = Math.max(2000, d3.max(tierData, d => d.allMean) || 5000);
    const xAll = d3.scaleLinear().domain([minM * 1.28, maxM * 1.28]).range([mAll.left, width - mAll.right]);

    svg.selectAll("line.grid-line").data(xAll.ticks(5)).join("line")
      .attr("class", "grid-line")
      .attr("x1", d => xAll(d)).attr("x2", d => xAll(d))
      .attr("y1", mAll.top).attr("y2", height - mAll.bottom);

    svg.append("line")
      .attr("x1", xAll(0)).attr("x2", xAll(0))
      .attr("y1", mAll.top).attr("y2", height - mAll.bottom)
      .attr("stroke", pal.navy).attr("stroke-dasharray", "4,3").attr("stroke-width", 1.4);

    svg.append("g").attr("class", "axis").attr("transform", `translate(${mAll.left},0)`)
      .call(d3.axisLeft(yAll).tickSize(0).tickPadding(8))
      .selectAll("text").style("font-size", "11px").style("font-weight", "700").style("fill", pal.navy);

    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${height - mAll.bottom})`)
      .call(d3.axisBottom(xAll).ticks(5).tickFormat(d => d === 0 ? "0" : fmtBitsAxis(d)).tickSize(3).tickPadding(5))
      .call(g => g.select(".domain").remove());

    svg.selectAll("rect.tier-all-bar")
      .data(tierData)
      .join("rect")
      .attr("x", d => Math.min(xAll(0), xAll(d.allMean)))
      .attr("y", d => yAll(d.label))
      .attr("width", d => Math.max(4, Math.abs(xAll(d.allMean) - xAll(0))))
      .attr("height", yAll.bandwidth())
      .attr("fill", d => (d.allMean < 0 ? pal.loss : pal.win))
      .attr("rx", 3)
      .on("mousemove", (event, d) => {
        showTooltip(
          `<div class="tt-title">${d.label} · Todas as Contas (${fmtInt(d.totalCount)})</div>`
          + `Saldo médio (com baleias): <strong style="color:${d.allMean < 0 ? pal.lossTooltip : pal.winTooltip};">${fmtBits(d.allMean)}</strong><br>`
          + `Sem outliers (98% comuns): <strong>${fmtBits(d.coreMean)}</strong><br>`
          + `Contas no prejuízo: <strong>${fmtDec(d.losingPct, 1)}%</strong>`,
          event
        );
      })
      .on("mouseleave", hideTooltip);

    svg.selectAll("text.all-val")
      .data(tierData)
      .join("text")
      .attr("y", d => yAll(d.label) + yAll.bandwidth() / 2 + 4)
      .attr("x", d => (d.allMean >= 0 ? xAll(d.allMean) + 6 : xAll(d.allMean) - 6))
      .attr("text-anchor", d => (d.allMean >= 0 ? "start" : "end"))
      .attr("font-size", "10.8px").attr("font-weight", "700").attr("fill", pal.navy)
      .text(d => fmtBitsShort(d.allMean));
    return;
  }

  d3.select("#fig3-title").html(`<span class="fig-tri">&#9660;</span> Fig. 3 - Saldo da Maioria vs. Outliers Reais (Bolinhas)`);
  d3.select("#fig3-desc").text(`Barras mostram a média em bits dos 98% comuns (|saldo| ≤ 100k); bolinhas mostram todos os outliers (> 100k) com valor real — clique para abrir o Raio-X`);
  d3.select("#fig3-legend").html(`
    <span class="legend-item"><span class="legend-swatch" style="background:var(--loss);"></span> Média comum negativa</span>
    <span class="legend-item"><span class="legend-dot" style="background:var(--loss);"></span> Outlier negativo (&lt; −100k)</span>
    <span class="legend-item"><span class="legend-dot" style="background:var(--win);"></span> Outlier positivo (&gt; +100k)</span>
  `);

  // 3 zonas horizontais no mesmo gráfico:
  // [Outliers Negativos: 108..198] // [Média Comum: 212..392] // [Outliers Positivos: 406..544]
  const negZone = [margin.left + 8, 200];
  const coreZone = [214, 392];
  const posZone = [406, width - margin.right];

  const y = d3.scaleBand()
    .domain(tierData.map(d => d.label))
    .range([margin.top, height - margin.bottom])
    .padding(0.32);

  const minNegOut = d3.min(tierData, d => d.topNeg ? d.topNeg.balance : -200000) || -1500000;
  const maxPosOut = d3.max(tierData, d => d.topPos ? d.topPos.balance : 200000) || 3200000;

  const xNeg = d3.scaleLinear().domain([minNegOut * 1.12, -100000]).range([negZone[0], negZone[1]]);
  const xCore = d3.scaleLinear().domain([-1300, 260]).range([coreZone[0], coreZone[1]]);
  const xPos = d3.scaleLinear().domain([100000, maxPosOut * 1.15]).range([posZone[0], posZone[1]]);

  // Fundos suaves para zonas de outliers
  svg.append("rect")
    .attr("x", negZone[0] - 4).attr("y", margin.top - 4)
    .attr("width", negZone[1] - negZone[0] + 8).attr("height", height - margin.top - margin.bottom + 8)
    .attr("rx", 4).attr("fill", pal.lossZone);
  svg.append("rect")
    .attr("x", posZone[0] - 4).attr("y", margin.top - 4)
    .attr("width", posZone[1] - posZone[0] + 8).attr("height", height - margin.top - margin.bottom + 8)
    .attr("rx", 4).attr("fill", pal.winZone);

  // Títulos das 3 zonas
  svg.append("text").attr("x", (negZone[0] + negZone[1]) / 2).attr("y", 16)
    .attr("text-anchor", "middle").attr("font-size", "9.5px").attr("font-weight", "700").attr("fill", pal.loss)
    .text("OUTLIERS (< −100k)");
  svg.append("text").attr("x", (coreZone[0] + coreZone[1]) / 2).attr("y", 16)
    .attr("text-anchor", "middle").attr("font-size", "9.5px").attr("font-weight", "700").attr("fill", pal.navy)
    .text("MÉDIA DA MAIORIA (98%)");
  svg.append("text").attr("x", (posZone[0] + posZone[1]) / 2).attr("y", 16)
    .attr("text-anchor", "middle").attr("font-size", "9.5px").attr("font-weight", "700").attr("fill", pal.win)
    .text("OUTLIERS (> +100k)");

  // Separadores de quebra de escala (//)
  [207, 399].forEach(bx => {
    svg.append("line")
      .attr("x1", bx).attr("x2", bx).attr("y1", margin.top).attr("y2", height - margin.bottom)
      .attr("stroke", "#cbd5e1").attr("stroke-dasharray", "3,3");
    svg.append("text")
      .attr("x", bx).attr("y", height - margin.bottom + 14)
      .attr("text-anchor", "middle").attr("font-size", "10px").attr("font-weight", "700").attr("fill", pal.muted)
      .text("//");
  });

  // Linha 0 bits no centro
  svg.append("line")
    .attr("x1", xCore(0)).attr("x2", xCore(0))
    .attr("y1", margin.top).attr("y2", height - margin.bottom)
    .attr("stroke", pal.navy).attr("stroke-dasharray", "4,3").attr("stroke-width", 1.3);

  // Eixo Y
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).tickSize(0).tickPadding(8))
    .selectAll("text").style("font-size", "11px").style("font-weight", "700").style("fill", pal.navy);

  // Eixos X das 3 zonas
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(xNeg).tickValues([-1500000, -500000]).tickFormat(d => fmtBitsAxis(d)).tickSize(3).tickPadding(5))
    .call(g => g.select(".domain").remove());
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(xCore).tickValues([-1000, -500, 0]).tickFormat(d => d === 0 ? "0" : fmtBitsAxis(d)).tickSize(3).tickPadding(5))
    .call(g => g.select(".domain").remove());
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(xPos).tickValues([1000000, 3000000]).tickFormat(d => fmtBitsAxis(d)).tickSize(3).tickPadding(5))
    .call(g => g.select(".domain").remove());

  // Barras centrais (Média da Maioria 98%)
  svg.selectAll("rect.tier-core-bar")
    .data(tierData)
    .join("rect")
    .attr("x", d => Math.min(xCore(0), xCore(d.coreMean)))
    .attr("y", d => y(d.label))
    .attr("width", d => Math.max(3, Math.abs(xCore(d.coreMean) - xCore(0))))
    .attr("height", y.bandwidth())
    .attr("fill", d => (d.coreMean < 0 ? pal.loss : pal.win))
    .attr("rx", 3)
    .on("mousemove", (event, d) => {
      showTooltip(
        `<div class="tt-title">${d.label} · Maioria Comum (${fmtInt(d.coreCount)} contas)</div>`
        + `Média dos 98% comuns (|saldo| &le; 100k): <strong style="color:${pal.lossTooltip};">${fmtBits(d.coreMean)}</strong><br>`
        + `Outliers extremos (&gt; 100k): <strong>${d.negOutliers.length + d.posOutliers.length}</strong> contas (bolinhas ao lado)`,
        event
      );
    })
    .on("mouseleave", hideTooltip);

  // Valor numérico da barra central
  svg.selectAll("text.core-val")
    .data(tierData)
    .join("text")
    .attr("y", d => y(d.label) + y.bandwidth() / 2 + 4)
    .attr("x", d => {
      const leftEdge = Math.min(xCore(0), xCore(d.coreMean));
      return leftEdge - coreZone[0] > 48 ? leftEdge - 5 : xCore(0) + 5;
    })
    .attr("text-anchor", d => {
      const leftEdge = Math.min(xCore(0), xCore(d.coreMean));
      return leftEdge - coreZone[0] > 48 ? "end" : "start";
    })
    .attr("font-size", "10px").attr("font-weight", "700").attr("fill", pal.navy)
    .text(d => fmtBitsShort(d.coreMean));

  // Bolinhas dos Outliers Negativos (< -100k)
  tierData.forEach(t => {
    const cy = y(t.label) + y.bandwidth() / 2;
    svg.selectAll(`circle.out-neg-${t.label.replace(/\W/g, "")}`)
      .data(t.negOutliers)
      .join("circle")
      .attr("cx", d => xNeg(d.balance))
      .attr("cy", cy)
      .attr("r", d => (t.topNeg && d.username === t.topNeg.username ? 5.2 : 3.4))
      .attr("fill", pal.loss)
      .attr("opacity", d => (t.topNeg && d.username === t.topNeg.username ? 1 : 0.45))
      .attr("stroke", "#ffffff").attr("stroke-width", 0.9)
      .style("cursor", "pointer")
      .on("mousemove", (event, d) => {
        showTooltip(
          `<div class="tt-title">Outlier Negativo: ${d.username}</div>`
          + `Saldo Real: <strong style="color:${pal.lossTooltip};">${fmtBits(d.balance)}</strong><br>`
          + `Rondas: ${fmtInt(d.games)} · Apostado: ${fmtInt(d.totalBet)} bits<br>`
          + `<span style="color:#cbd5e1;font-size:10.5px;">Clique para abrir Raio-X &rarr;</span>`,
          event
        );
      })
      .on("mouseleave", hideTooltip)
      .on("click", (_e, d) => openProfile(d.username));

    if (t.topNeg) {
      svg.append("text")
        .attr("x", Math.max(negZone[0], xNeg(t.topNeg.balance)))
        .attr("y", cy - 8)
        .attr("text-anchor", xNeg(t.topNeg.balance) < negZone[0] + 45 ? "start" : "middle")
        .attr("font-size", "9.3px").attr("font-weight", "700").attr("fill", pal.loss)
        .style("pointer-events", "none")
        .text(`${t.topNeg.username} (${fmtBitsShort(t.topNeg.balance)})`);
    }

    // Bolinhas dos Outliers Positivos (> +100k)
    svg.selectAll(`circle.out-pos-${t.label.replace(/\W/g, "")}`)
      .data(t.posOutliers)
      .join("circle")
      .attr("cx", d => xPos(d.balance))
      .attr("cy", cy)
      .attr("r", d => (t.topPos && d.username === t.topPos.username ? 5.2 : 3.4))
      .attr("fill", pal.win)
      .attr("opacity", d => (t.topPos && d.username === t.topPos.username ? 1 : 0.45))
      .attr("stroke", "#ffffff").attr("stroke-width", 0.9)
      .style("cursor", "pointer")
      .on("mousemove", (event, d) => {
        showTooltip(
          `<div class="tt-title">Outlier Positivo: ${d.username}</div>`
          + `Saldo Real: <strong style="color:${pal.winTooltip};">${fmtBits(d.balance)}</strong><br>`
          + `Rondas: ${fmtInt(d.games)} · Apostado: ${fmtInt(d.totalBet)} bits<br>`
          + `<span style="color:#cbd5e1;font-size:10.5px;">Clique para abrir Raio-X &rarr;</span>`,
          event
        );
      })
      .on("mouseleave", hideTooltip)
      .on("click", (_e, d) => openProfile(d.username));

    if (t.topPos) {
      const rawPosX = xPos(t.topPos.balance);
      const nearLeft = rawPosX < posZone[0] + 64;
      const nearRight = rawPosX > posZone[1] - 52;
      const posLblX = nearLeft ? posZone[0] + 4 : nearRight ? posZone[1] - 2 : rawPosX;
      const posAnchor = nearLeft ? "start" : nearRight ? "end" : "middle";
      svg.append("text")
        .attr("x", posLblX)
        .attr("y", cy - 8)
        .attr("text-anchor", posAnchor)
        .attr("font-size", "9.3px").attr("font-weight", "700").attr("fill", pal.win)
        .style("pointer-events", "none")
        .text(`${t.topPos.username} (${fmtBitsShort(t.topPos.balance)})`);
    }
  });
}

// ==========================================
// ECRÃ 2: NOVA ABA INTERMÉDIA DE ESTATÍSTICAS E RANKINGS
// ==========================================
function renderStatsScreen() {
  const players = DATA.playersRaw || [];
  const S = DATA.globalStats;
  if (!players.length) return;

  const active20 = players.filter(p => p.games >= 20).length;
  const active50 = players.filter(p => p.games >= 50).length;
  const givebackCount = players.filter(p => p.isGiveback).length;
  const whaleCount = players.filter(p => p.hasWhale).length;

  d3.select("#st-total-players").text(fmtInt(S.totalPlayers));
  d3.select("#st-win-loss-split").text(`${fmtInt(S.losingPlayers)} no prejuízo · ${fmtInt(S.winningPlayers)} no lucro · ${fmtInt(S.neutralPlayers)} neutros`);
  d3.select("#st-active-count").text(`${fmtInt(active20)} (${fmtDec((active20 / S.totalPlayers) * 100, 1)}%)`);
  d3.select("#st-freq50-desc").text(`Dos quais ${fmtInt(active50)} jogaram 50+ rondas`);
  d3.select("#st-giveback-count").text(`${fmtInt(givebackCount)} (${fmtDec((givebackCount / S.totalPlayers) * 100, 1)}%)`);
  d3.select("#st-whales-count").text(`${fmtInt(whaleCount)} (${fmtDec((whaleCount / S.totalPlayers) * 100, 1)}%)`);

  drawActivityCountChart(players);
  drawPatternCountChart(players);
  populateRankingTables(players);
}

/** Fig. 4: Quantos jogadores por frequência de jogo (Lucro vs Prejuízo). */
function drawActivityCountChart(players) {
  const container = d3.select("#vis-stats-activity");
  container.html("");

  const buckets = [
    { key: "1", label: "1 jogada (Teste)", min: 1, max: 1 },
    { key: "2-4", label: "2 a 4 jogadas", min: 2, max: 4 },
    { key: "5-19", label: "5 a 19 jogadas", min: 5, max: 19 },
    { key: "20-49", label: "20 a 49 jogadas", min: 20, max: 49 },
    { key: "50+", label: "50+ jogadas", min: 50, max: Infinity }
  ].map(b => {
    const sub = players.filter(p => p.games >= b.min && p.games <= b.max);
    const losses = sub.filter(p => p.balance < 0).length;
    const wins = sub.length - losses;
    return { ...b, total: sub.length, losses, wins };
  });

  const pal = getPalette();
  const width = 540;
  const height = 275;
  const margin = { top: 18, right: 86, bottom: 34, left: 125 };

  const svg = container.append("svg").attr("viewBox", [0, 0, width, height]);
  const y = d3.scaleBand().domain(buckets.map(d => d.label)).range([margin.top, height - margin.bottom]).padding(0.28);
  const x = d3.scaleLinear().domain([0, d3.max(buckets, d => d.total) * 1.05]).range([margin.left, width - margin.right]);

  svg.selectAll("line.grid-line").data(x.ticks(4)).join("line")
    .attr("class", "grid-line")
    .attr("x1", d => x(d)).attr("x2", d => x(d))
    .attr("y1", margin.top).attr("y2", height - margin.bottom);

  svg.append("g").attr("class", "axis").attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).tickSize(0).tickPadding(8))
    .selectAll("text").style("font-size", "11px").style("font-weight", "600").style("fill", pal.navy);

  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(4).tickFormat(d => fmtInt(d)).tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  const groups = svg.selectAll("g.act-row")
    .data(buckets)
    .join("g")
    .style("cursor", "pointer")
    .on("mousemove", (event, d) => {
      showTooltip(
        `<div class="tt-title">${d.label}</div>`
        + `Total de jogadores: <strong>${fmtInt(d.total)}</strong> (${fmtDec((d.total / players.length) * 100, 1)}%)<br>`
        + `No prejuízo: <strong style="color:${pal.lossTooltip};">${fmtInt(d.losses)} (${fmtDec((d.losses / d.total) * 100, 1)}%)</strong><br>`
        + `Positivos/neutros: <strong style="color:${pal.winTooltip};">${fmtInt(d.wins)}</strong><br>`
        + `<span style="color:#cbd5e1;font-size:10.5px;">Clique para explorar este grupo na Secção 3 &rarr;</span>`,
        event
      );
    })
    .on("mouseleave", hideTooltip)
    .on("click", (_e, d) => {
      resetFiltersAndBrush(true);
      d3.select("#filter-min-games").property("value", d.key);
      showScreen("players", true);
    });

  groups.append("rect")
    .attr("x", margin.left).attr("y", d => y(d.label))
    .attr("width", d => Math.max(0, x(d.losses) - margin.left))
    .attr("height", y.bandwidth()).attr("fill", pal.loss).attr("rx", 2);

  groups.append("rect")
    .attr("x", d => x(d.losses)).attr("y", d => y(d.label))
    .attr("width", d => Math.max(0, x(d.total) - x(d.losses)))
    .attr("height", y.bandwidth()).attr("fill", pal.win).attr("rx", 2);

  groups.append("text")
    .attr("x", d => x(d.total) + 7).attr("y", d => y(d.label) + y.bandwidth() / 2 + 4)
    .attr("font-size", "11px").attr("font-weight", "700").attr("fill", pal.navy)
    .text(d => `${fmtInt(d.total)} (${fmtDec((d.total / players.length) * 100, 1)}%)`);
}

/** Fig. 5: Quantos jogadores apresentam cada padrão comportamental (clicável!). */
function drawPatternCountChart(players) {
  const container = d3.select("#vis-stats-patterns");
  container.html("");

  const patterns = [
    { key: "ultrasafe", label: "Conservador (< 1,30×)", count: players.filter(p => p.isUltraSafe).length, cat: "safe" },
    { key: "tilt", label: "Escalada / Tilt (≥ 5×)", count: players.filter(p => p.isTilt).length, cat: "risk" },
    { key: "giveback", label: "Devolveu Todo o Lucro", count: players.filter(p => p.isGiveback).length, cat: "risk" },
    { key: "trap", label: "Falsa Segurança (≥50% vit.)", count: players.filter(p => p.isFalseSafety).length, cat: "risk" },
    { key: "chaser", label: "Loss Chasing (≥50% pós-perda)", count: players.filter(p => p.isLossChaser).length, cat: "risk" },
    { key: "whales", label: "Baleia (Aposta > 50k bits)", count: players.filter(p => p.hasWhale).length, cat: "whale" }
  ];

  const pal = getPalette();
  const width = 540;
  const height = 275;
  const margin = { top: 18, right: 86, bottom: 34, left: 175 };

  const svg = container.append("svg").attr("viewBox", [0, 0, width, height]);
  const y = d3.scaleBand().domain(patterns.map(d => d.label)).range([margin.top, height - margin.bottom]).padding(0.28);
  const x = d3.scaleLinear().domain([0, d3.max(patterns, d => d.count) * 1.06]).range([margin.left, width - margin.right]);

  svg.selectAll("line.grid-line").data(x.ticks(4)).join("line")
    .attr("class", "grid-line")
    .attr("x1", d => x(d)).attr("x2", d => x(d))
    .attr("y1", margin.top).attr("y2", height - margin.bottom);

  svg.append("g").attr("class", "axis").attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).tickSize(0).tickPadding(8))
    .selectAll("text").style("font-size", "10.8px").style("font-weight", "600").style("fill", pal.navy);

  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(4).tickFormat(d => fmtInt(d)).tickSize(0).tickPadding(8))
    .call(g => g.select(".domain").remove());

  svg.selectAll("rect.pat-bar")
    .data(patterns)
    .join("rect")
    .attr("x", margin.left).attr("y", d => y(d.label))
    .attr("width", d => Math.max(3, x(d.count) - margin.left))
    .attr("height", y.bandwidth())
    .attr("fill", d => (d.cat === "risk" ? pal.loss : d.cat === "whale" ? pal.chase : pal.win))
    .attr("rx", 3)
    .style("cursor", "pointer")
    .on("mousemove", (event, d) => {
      showTooltip(
        `<div class="tt-title">${d.label}</div>`
        + `Jogadores identificados: <strong>${fmtInt(d.count)}</strong> (${fmtDec((d.count / players.length) * 100, 1)}% do total)<br>`
        + `<span style="color:#cbd5e1;font-size:10.5px;">Clique para explorar estes ${fmtInt(d.count)} jogadores na Secção 3 &rarr;</span>`,
        event
      );
    })
    .on("mouseleave", hideTooltip)
    .on("click", (_e, d) => {
      resetFiltersAndBrush(true);
      if (d.key === "ultrasafe") {
        d3.select("#filter-co-band").property("value", "ultra");
      } else {
        activePattern = d.key;
      }
      showScreen("players", true);
    });

  svg.selectAll("text.pat-val")
    .data(patterns)
    .join("text")
    .attr("x", d => x(d.count) + 7)
    .attr("y", d => y(d.label) + y.bandwidth() / 2 + 4)
    .attr("font-size", "11px").attr("font-weight", "700").attr("fill", pal.navy)
    .text(d => `${fmtInt(d.count)} (${fmtDec((d.count / players.length) * 100, 1)}%)`);
}

function populateRankingTables(players) {
  // Top 8 Mais Rondas
  const topGames = [...players].sort((a, b) => b.games - a.games).slice(0, 8);
  const gBody = d3.select("#rank-games-tbody").html("");
  topGames.forEach((p, idx) => {
    const tr = gBody.append("tr").on("click", () => openProfile(p.username));
    tr.append("td").text(`${idx + 1}º`);
    tr.append("td").html(`<strong>${p.username}</strong>`);
    tr.append("td").attr("class", "num").text(fmtInt(p.games));
    tr.append("td").attr("class", `num ${p.balance < 0 ? "text-loss" : "text-win"}`).text(fmtBitsShort(p.balance));
    tr.append("td").attr("class", "num").html(`<button type="button" class="rank-select-btn" aria-label="Ver Raio-X de ${p.username}">Ver &rarr;</button>`);
  });

  // Top 8 Maior Volume Apostado
  const topWager = [...players].sort((a, b) => b.totalBet - a.totalBet).slice(0, 8);
  const wBody = d3.select("#rank-wager-tbody").html("");
  topWager.forEach((p, idx) => {
    const tr = wBody.append("tr").on("click", () => openProfile(p.username));
    tr.append("td").text(`${idx + 1}º`);
    tr.append("td").html(`<strong>${p.username}</strong>`);
    tr.append("td").attr("class", "num").text(fmtBitsShort(p.totalBet).replace("+", ""));
    tr.append("td").attr("class", `num ${p.balance < 0 ? "text-loss" : "text-win"}`).text(fmtBitsShort(p.balance));
    tr.append("td").attr("class", "num").html(`<button type="button" class="rank-select-btn" aria-label="Ver Raio-X de ${p.username}">Ver &rarr;</button>`);
  });

  // Top 4 Maiores Vencedores + Top 4 Maiores Perdedores
  const topWin = [...players].sort((a, b) => b.balance - a.balance).slice(0, 4);
  const topLose = [...players].sort((a, b) => a.balance - b.balance).slice(0, 4);
  const eBody = d3.select("#rank-extremes-tbody").html("");
  [...topWin.map(p => ({ p, win: true })), ...topLose.map(p => ({ p, win: false }))].forEach(({ p, win }) => {
    const tr = eBody.append("tr").on("click", () => openProfile(p.username));
    tr.append("td").html(`<span class="comp-badge ${win ? "badge-info" : "badge-danger"}">${win ? "GANHO" : "PERDA"}</span>`);
    tr.append("td").html(`<strong>${p.username}</strong>`);
    tr.append("td").attr("class", "num").text(fmtInt(p.games));
    tr.append("td").attr("class", `num ${p.balance < 0 ? "text-loss" : "text-win"}`).text(fmtBitsShort(p.balance));
    tr.append("td").attr("class", "num").html(`<button type="button" class="rank-select-btn" aria-label="Ver Raio-X de ${p.username}">Ver &rarr;</button>`);
  });
}

// ==========================================
// ECRÃ 3: EXPLORAR PADRÕES (SIMPLIFICADA)
// ==========================================
function updatePatternPillCounts() {
  const all = DATA.playersRaw || [];
  d3.select("#cnt-pat-all").text(`(${fmtInt(all.length)})`);
  d3.select("#cnt-pat-trap").text(`(${fmtInt(all.filter(p => p.isFalseSafety).length)})`);
  d3.select("#cnt-pat-chaser").text(`(${fmtInt(all.filter(p => p.isLossChaser).length)})`);
  d3.select("#cnt-pat-tilt").text(`(${fmtInt(all.filter(p => p.isTilt).length)})`);
  d3.select("#cnt-pat-giveback").text(`(${fmtInt(all.filter(p => p.isGiveback).length)})`);
  d3.select("#cnt-pat-active").text(`(${fmtInt(all.filter(p => p.games >= 20).length)})`);
  d3.select("#cnt-pat-whales").text(`(${fmtInt(all.filter(p => p.hasWhale).length)})`);
}

function getFilteredPlayersList() {
  const coBand = d3.select("#filter-co-band").property("value");
  const minGames = d3.select("#filter-min-games").property("value");
  const outcome = d3.select("#filter-outcome").property("value");

  return DATA.playersRaw.filter(p => {
    if (activePattern === "trap" && !p.isFalseSafety) return false;
    if (activePattern === "chaser" && !p.isLossChaser) return false;
    if (activePattern === "tilt" && !p.isTilt) return false;
    if (activePattern === "giveback" && !p.isGiveback) return false;
    if (activePattern === "active" && p.games < 20) return false;
    if (activePattern === "whales" && !p.hasWhale) return false;

    if (activeBinFilter !== null && p.medCoBin !== activeBinFilter) return false;

    if (coBand === "ultra" && !(p.medCo !== null && p.medCo < 1.3)) return false;
    if (coBand === "low" && !(p.medCo !== null && p.medCo >= 1.3 && p.medCo < 2.0)) return false;
    if (coBand === "mid" && !(p.medCo !== null && p.medCo >= 2.0 && p.medCo < 5.0)) return false;
    if (coBand === "high" && !(p.medCo !== null && p.medCo >= 5.0)) return false;

    if (minGames === "1" && p.games !== 1) return false;
    if (minGames === "2-4" && (p.games < 2 || p.games > 4)) return false;
    if (minGames === "5-19" && (p.games < 5 || p.games > 19)) return false;
    if (minGames === "20-49" && (p.games < 20 || p.games > 49)) return false;
    if (minGames === "50+" && p.games < 50) return false;
    if (minGames === "20+" && p.games < 20) return false;

    if (outcome === "loss" && p.balance >= 0) return false;
    if (outcome === "win" && p.balance <= 0) return false;

    return true;
  });
}

function syncVis2Controls() {
  d3.selectAll("[data-pattern]").classed("active", false).classed("active-alert", false);
  const patBtn = d3.select(`[data-pattern="${activePattern}"]`);
  const isAlertPat = ["trap", "chaser", "tilt", "giveback"].includes(activePattern);
  patBtn.classed(isAlertPat ? "active-alert" : "active", true);

  const viewMode = d3.select("#scatter-view-mode").property("value");
  const noteEl = d3.select("#scatter-scale-note");
  if (viewMode === "wr-symlog") {
    noteEl.text("Escala logarítmica simétrica (symlog): mostra pequenos apostadores e milhões juntos sem esconder nenhum outlier.");
  } else if (viewMode === "wr-roi") {
    noteEl.text("Escala linear (% ROI sobre o apostado): compara retorno proporcional sem compressão logarítmica.");
  } else {
    noteEl.text("Escala linear por nº de jogos: outliers acima de +1,6M surgem como bolinhas na borda superior com o valor real.");
  }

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

function setPatternFilter(pat) {
  activePattern = pat;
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

function resetFiltersAndBrush(skipRender = false) {
  activePattern = "all";
  activeBinFilter = null;
  brushSelectedUsernames = null;
  d3.select("#filter-co-band").property("value", "all");
  d3.select("#filter-min-games").property("value", "all");
  d3.select("#filter-outcome").property("value", "all");
  d3.select("#scatter-view-mode").property("value", "wr-symlog");
  d3.select("#chk-spread").property("checked", true);
  if (!skipRender) applyFilters();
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
    .text(`${fmtBitsShort(avgBal)} bits (${fmtSignedDec(weightedRoi, 1)}% ROI)`);
}

function drawScatter() {
  const container = d3.select("#vis-scatter");
  container.html("");

  syncVis2Controls();

  const viewMode = d3.select("#scatter-view-mode").property("value") || "wr-symlog";
  const spreadLowN = d3.select("#chk-spread").property("checked");
  const isRoi = viewMode === "wr-roi";
  const isGamesLinear = viewMode === "games-linear";
  const isWinRateX = !isGamesLinear;

  const plotData = filteredPlayers.length || activePattern !== "all" || activeBinFilter !== null
    ? filteredPlayers
    : DATA.playersRaw;

  const width = 760;
  const height = 460;
  const margin = { top: 26, right: 24, bottom: 48, left: 72 };
  const w = width - margin.left - margin.right;
  const h = height - margin.top - margin.bottom;

  const svg = container.append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Mapa interativo de padrões dos jogadores");

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const pal = getPalette();

  // Escala X
  let x;
  const getXVal = (d) => isWinRateX ? (spreadLowN ? d.wrPlot : d.winRate) : d.games;
  if (isWinRateX) {
    x = d3.scaleLinear().domain([-4, 104]).range([0, w]);
  } else {
    const xMax = d3.max(plotData, d => d.games) || 50;
    x = d3.scaleLinear().domain([0, xMax * 1.06]).range([0, w]);
  }

  // Escala Y (sem apagar outliers!)
  const ROI_MIN = -108;
  const ROI_MAX = 160;
  const LIN_MIN = -1650000;
  const LIN_MAX = 1750000;
  let y;
  let yTicks;

  if (isRoi) {
    y = d3.scaleLinear().domain([ROI_MIN, ROI_MAX]).range([h, 0]);
    yTicks = [-100, -50, -25, 0, 25, 50, 100, 150];
  } else if (isGamesLinear) {
    y = d3.scaleLinear().domain([LIN_MIN, LIN_MAX]).range([h, 0]);
    yTicks = [-1500000, -1000000, -500000, 0, 500000, 1000000, 1500000];
  } else {
    const yMin = d3.min(plotData, d => d.balance) || -1500000;
    const yMax = d3.max(plotData, d => d.balance) || 3200000;
    const absMax = Math.max(200000, Math.abs(yMin), Math.abs(yMax));
    const symlogBound = absMax * 1.9;
    y = d3.scaleSymlog().constant(400).domain([-symlogBound, symlogBound]).range([h, 0]);
    const candidates = [-10000000, -1000000, -100000, -10000, -1000, 0, 1000, 10000, 100000, 1000000, 10000000];
    yTicks = candidates.filter(t => Math.abs(t) <= symlogBound);
  }

  const getYPos = (d) => {
    if (isRoi) return y(Math.max(ROI_MIN + 2, Math.min(ROI_MAX - 5, d.roi)));
    if (isGamesLinear) return y(Math.max(LIN_MIN + 25000, Math.min(LIN_MAX - 20000, d.balance)));
    return y(d.balance);
  };

  if (viewMode === "wr-symlog") {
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

  const zeroY = y(0);
  if (isWinRateX && zeroY < h) {
    g.append("rect")
      .attr("x", x(50)).attr("y", zeroY)
      .attr("width", w - x(50)).attr("height", Math.max(0, h - zeroY))
      .attr("fill", pal.lossZone);
  }

  g.append("g").attr("class", "grid").call(d3.axisLeft(y).tickValues(yTicks).tickSize(-w).tickFormat(""));
  g.append("g").attr("class", "grid").attr("transform", `translate(0,${h})`).call(d3.axisBottom(x).ticks(6).tickSize(-h).tickFormat(""));

  g.append("line")
    .attr("x1", 0).attr("x2", w).attr("y1", zeroY).attr("y2", zeroY)
    .attr("stroke", pal.navy).attr("stroke-width", 1.4);

  if (isWinRateX) {
    g.append("line")
      .attr("x1", x(50)).attr("x2", x(50)).attr("y1", 0).attr("y2", h)
      .attr("stroke", pal.muted).attr("stroke-width", 1.2).attr("stroke-dasharray", "5 4");
  }

  g.append("g")
    .call(d3.axisLeft(y).tickValues(yTicks).tickFormat(v => isRoi ? `${v > 0 ? "+" : ""}${v}%` : fmtBitsAxis(v)))
    .selectAll("text").attr("font-size", 10.5).attr("fill", pal.muted);

  const xAxisGen = isWinRateX
    ? d3.axisBottom(x).tickValues([0, 20, 40, 50, 60, 80, 100]).tickFormat(v => `${v}%`)
    : d3.axisBottom(x).ticks(6);

  g.append("g")
    .attr("transform", `translate(0,${h})`)
    .call(xAxisGen)
    .selectAll("text").attr("font-size", 11).attr("fill", pal.muted);

  g.append("text")
    .attr("x", w / 2).attr("y", h + 38)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text(isWinRateX ? "% de apostas em que o jogador ganhou (Win Rate)" : "Número de Jogos Disputados");

  g.append("text")
    .attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -54)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text(isRoi ? "Retorno médio sobre o apostado (% linear)" : "Saldo líquido real (bits)");

  // Brush 2D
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

  // Gradiente contínuo Verde (lucro) <-> Vermelho (prejuízo) conforme a intensidade do resultado
  const lossGrad = d3.interpolateRgb("#f87171", "#991b1b");
  const winGrad = d3.interpolateRgb("#4ade80", "#14532d");
  const outcomeColor = (d, soft = false) => {
    const metric = isRoi ? Math.min(1, Math.abs(d.roi) / 100) : Math.min(1, Math.log10(1 + Math.abs(d.balance) / 250) / 4.2);
    const t = soft ? Math.max(0.15, metric * 0.75) : Math.max(0.25, metric);
    if (d.balance < 0) return lossGrad(t);
    if (d.balance > 0) return winGrad(t);
    return pal.occasional;
  };

  const casual = plotData.filter(p => p.type === "Ocasional");
  const active = plotData.filter(p => p.type !== "Ocasional");

  const casualSel = g.append("g").selectAll("path.dot-casual")
    .data(casual, d => d.username)
    .join("path")
    .attr("transform", d => `translate(${x(getXVal(d))},${getYPos(d)})`)
    .attr("d", () => d3.symbol().type(d3.symbolSquare).size(22)())
    .attr("fill", d => outcomeColor(d, true))
    .style("cursor", "pointer");

  const activeSel = g.append("g").selectAll("path.dot-active")
    .data(active, d => d.username)
    .join("path")
    .attr("transform", d => `translate(${x(getXVal(d))},${getYPos(d)})`)
    .attr("d", d => {
      const size = Math.max(30, Math.min(130, Math.sqrt(d.totalBet) * 1.4));
      return d3.symbol().type(symbolTypes[d.type] || d3.symbolCircle).size(size)();
    })
    .attr("fill", d => outcomeColor(d, false))
    .attr("stroke", d => (d.username === activeProfileUser ? pal.navy : "#ffffff"))
    .attr("stroke-width", d => (d.username === activeProfileUser ? 2 : 0.7))
    .style("cursor", "pointer");

  function updateBrushVisuals() {
    const hasBrush = brushSelectedUsernames !== null;
    casualSel.attr("opacity", d => (!hasBrush || brushSelectedUsernames.has(d.username) ? 0.42 : 0.05));
    activeSel.attr("opacity", d => (!hasBrush || brushSelectedUsernames.has(d.username) ? 0.85 : 0.08));
  }
  updateBrushVisuals();

  // Caixa do Quadrante «Falsa Segurança» desenhada por cima dos pontos e sempre no quadrante inferior direito (prejuízo)
  if (isWinRateX) {
    const all50 = plotData.filter(p => p.winRate >= 50);
    const all50Loss = all50.filter(p => p.balance < 0);
    const act50 = plotData.filter(p => p.games >= 20 && p.winRate >= 50);
    const act50Loss = act50.filter(p => p.balance < 0);
    const pctTrap = act50.length ? (act50Loss.length / act50.length) * 100 : 0;

    const qBoxW = 266;
    const qBoxH = 52;
    const qBoxY = h - qBoxH - 6;
    const qBox = g.append("g")
      .attr("transform", `translate(${w - qBoxW - 6},${qBoxY})`)
      .style("pointer-events", "none");
    qBox.append("rect")
      .attr("width", qBoxW).attr("height", qBoxH).attr("rx", 5)
      .attr("fill", pal.lossBg).attr("fill-opacity", 0.96).attr("stroke", pal.loss).attr("stroke-width", 1.1);
    qBox.append("text").attr("x", 9).attr("y", 14).attr("font-size", 9.3).attr("font-weight", 700).attr("fill", pal.loss)
      .text("QUADRANTE «FALSA SEGURANÇA»");
    qBox.append("text").attr("x", 9).attr("y", 29).attr("font-size", 9.5).attr("font-weight", 700).attr("fill", pal.navy)
      .text(all50.length
        ? `Total ≥50% vit.: ${fmtInt(all50Loss.length)}/${fmtInt(all50.length)} perdem`
        : "Sem contas ≥50% vit. neste filtro");
    qBox.append("text").attr("x", 9).attr("y", 43).attr("font-size", 9.2).attr("font-weight", 600).attr("fill", pal.muted)
      .text(act50.length
        ? `Habituais (≥20j): ${fmtInt(act50Loss.length)}/${fmtInt(act50.length)} (${fmtDec(pctTrap, 1)}%) perdem`
        : "Habituais (≥20j): 0 neste filtro");
  }

  // Callouts nos exemplos-chave (symlog) OU bolinhas destacadas de outliers na vista linear
  if (viewMode === "wr-symlog") {
    const pinOffsets = {
      allg1124: [-14, 14, "end"],
      Alexy: [-14, -14, "end"],
      maras: [-14, -18, "end"],
      char999: [12, -8, "start"],
      meanmachine1: [12, 8, "start"]
    };
    const visibleMap = new Map(plotData.map(p => [p.username, p]));
    EXAMPLE_USERS.forEach(({ u }) => {
      const p = visibleMap.get(u);
      if (!p) return;
      let [dx, dy, anchor] = pinOffsets[u];
      const px = x(getXVal(p));
      const py = getYPos(p);
      if (py + dy > h - 12) dy = -Math.abs(dy);
      if (py + dy < 12) dy = Math.abs(dy);
      const tx = Math.max(8, Math.min(w - 8, px + dx + (anchor === "end" ? -3 : 3)));
      const ty = Math.max(12, Math.min(h - 10, py + dy));
      const col = p.balance >= 0 ? pal.win : pal.loss;
      const lbl = g.append("g").style("pointer-events", "none");
      lbl.append("line").attr("x1", px).attr("y1", py).attr("x2", px + dx).attr("y2", ty)
        .attr("stroke", col).attr("stroke-width", 1.1);
      lbl.append("text")
        .attr("x", tx)
        .attr("y", ty + 3)
        .attr("text-anchor", anchor)
        .attr("font-size", 10).attr("font-weight", 700).attr("fill", pal.navy)
        .text(`${p.username} (${fmtBitsShort(p.balance)})`);
    });
  } else if (isGamesLinear) {
    // Destaca TODOS os outliers > LIN_MAX na borda superior com bolinha e valor real
    const topOutliers = plotData.filter(d => d.balance > LIN_MAX - 20000);
    topOutliers.forEach(d => {
      const ox = x(getXVal(d));
      const oy = getYPos(d);
      g.append("circle").attr("cx", ox).attr("cy", oy).attr("r", 7)
        .attr("fill", "none").attr("stroke", pal.win).attr("stroke-width", 1.8)
        .style("pointer-events", "none");
      g.append("text")
        .attr("x", ox + 11).attr("y", oy - 4)
        .attr("font-size", "10px").attr("font-weight", "700").attr("fill", pal.win)
        .style("pointer-events", "none")
        .text(`▲ ${d.username}: ${fmtBits(d.balance)} (valor real)`);
    });
  }

  function bindPointEvents(sel) {
    sel.on("mousemove", (event, d) => {
      const badgeCls = d.riskLevel === "CRÍTICO" ? "badge-danger" : d.riskLevel === "ELEVADO" ? "badge-warning" : "badge-neutral";
      showTooltip(
        `<div class="tt-title">${d.username} (${d.type})</div>`
        + `Risco: <span class="comp-badge ${badgeCls}">${d.riskLevel}</span><br>`
        + `Jogos: <strong>${fmtInt(d.games)}</strong> · Vitórias: <strong>${fmtDec(d.winRate, 1)}%</strong><br>`
        + `Saldo: <strong style="color:${d.balance < 0 ? pal.lossTooltip : pal.winTooltip};">${fmtBits(d.balance)}</strong> (${fmtSignedDec(d.roi, 1)}%)<br>`
        + `Apostado: ${fmtInt(d.totalBet)} bits<br>`
        + (d.totLoss > 0 ? `Subiu após perder: <strong>${fmtDec(d.lcRate, 0)}%</strong> (${d.upLoss}/${d.totLoss})<br>` : "")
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
// ECRÃ 4: RAIO-X INDIVIDUAL DO JOGADOR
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
  d3.select("#btn-active-player").html(`Raio-X ativo: ${p.username} &rarr;`);
  d3.select("#prof-search").property("value", p.username);
  d3.selectAll("#vis3-example-chips .example-chip").classed("is-active-chip", d => d.u === p.username);

  const games = DATA.gameHistories[p.username] || [];
  const firstDate = games.length ? (games[0].date || "") : "";
  const lastDate = games.length ? (games[games.length - 1].date || "") : "";
  const betMult = p.minBet > 0 ? p.maxBet / p.minBet : 1;

  if (p.games < 5) {
    d3.select("#vis3-low-n-warning")
      .style("display", "flex")
      .html(`<div class="srij-info-left"><span class="srij-i-circle">i</span><span><strong>Amostra curta:</strong> «${p.username}» só aparece em <strong>${p.games} ${p.games === 1 ? "jogada" : "jogadas"}</strong> nesta amostra aleatória — insuficiente para diagnosticar padrão consistente de risco.</span></div>`);
  } else {
    d3.select("#vis3-low-n-warning").style("display", "none");
  }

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
    .attr("class", `kpi-val ${p.lcRate >= 40 || p.chasePct > 50 ? "text-loss" : ""}`)
    .text(p.totLoss > 0 ? `${fmtDec(p.lcRate, 0)}% (${p.upLoss}/${p.totLoss})` : "Sem derrotas");
  d3.select("#prof-chase-desc").text(`Subida média após perda: ${p.chasePct > 0 ? "+" : ""}${fmtDec(p.chasePct, 1)}%`);
  d3.select("#prof-max-bet").text(`${fmtInt(p.maxBet)} ${unitBits(p.maxBet)}`);
  d3.select("#prof-bet-range-desc").text(`Mínima ${fmtInt(p.minBet)} ${unitBits(p.minBet)} · Amplitude máx./mín. ${fmtInt(Math.round(betMult))}×`);

  const pal = getPalette();
  const borderColor = p.riskLevel === "CRÍTICO" ? pal.loss : p.riskLevel === "ELEVADO" ? pal.chase : pal.navy;
  const absLossStr = `${fmtInt(Math.abs(p.balance))} ${unitBits(p.balance)}`;
  let summary = "";

  if (p.chasePct > 100 && p.balance < 0) {
    summary = `<strong>${p.username}</strong> acumulou um prejuízo de <strong>${absLossStr}</strong>. Após cada derrota, aumentou a aposta seguinte em média <strong>+${fmtDec(p.chasePct, 1)}%</strong> (padrão de perseguição de perdas / Martingale).`;
  } else if (p.winRate >= 50 && p.balance < 0) {
    summary = `Apesar de <strong>${p.username}</strong> ter ganho <strong>${fmtDec(p.winRate, 1)}%</strong> das rondas, terminou com prejuízo de <strong>${absLossStr}</strong>: pequenos ganhos frequentes foram anulados por derrotas de valor elevado.`;
  } else if (p.balance > 0) {
    summary = `<strong>${p.username}</strong> apresenta saldo positivo de <strong>${fmtBits(p.balance)}</strong> após arriscar <strong>${fmtInt(p.totalBet)} ${unitBits(p.totalBet)}</strong>. Com a margem estrutural da casa, a exposição contínua tende a reverter este saldo.`;
  } else {
    summary = `<strong>${p.username}</strong> disputou <strong>${p.games} ${unitRondas(p.games)}</strong> e acumulou um prejuízo de <strong>${absLossStr}</strong>.`;
  }

  d3.select("#prof-diagnostic")
    .style("border-left-color", borderColor)
    .html(`
      <div class="kpi-top">
        <span class="diag-badge" style="color:${borderColor};">Risco ${p.riskLevel} · ${p.username}</span>
        <button class="info-i-btn" onclick="openKpiModal('prof-chase')" title="Detalhes sobre sinais de risco" aria-label="Detalhes sinais de risco">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6.5"/><line x1="8" y1="7" x2="8" y2="11.5"/><circle cx="8" cy="4.6" r="0.6" fill="currentColor" stroke="none"/></svg>
        </button>
      </div>
      <div class="diag-body">${summary}</div>
      <div class="risk-signals-list">
        <div class="risk-signal-item"><span style="color:${p.chasePct > 50 ? pal.loss : pal.win};">&#9679;</span><span>Martingale médio: <strong>${p.chasePct > 0 ? "+" : ""}${fmtDec(p.chasePct, 1)}%</strong></span></div>
        <div class="risk-signal-item"><span style="color:${(p.winRate >= 50 && p.balance < 0) ? pal.loss : pal.win};">&#9679;</span><span>Vitórias: <strong>${fmtDec(p.winRate, 1)}%</strong></span></div>
        <div class="risk-signal-item"><span style="color:${p.maxBet > 50000 ? pal.loss : pal.win};">&#9679;</span><span>Aposta máx.: <strong>${fmtInt(p.maxBet)} ${unitBits(p.maxBet)}</strong></span></div>
        <div class="risk-signal-item"><span style="color:${p.everPositive && p.balance < 0 ? pal.loss : pal.win};">&#9679;</span><span>Devolução de lucro: <strong>${p.everPositive && p.peak > 0 ? (p.balance < 0 ? `100% (pico ${fmtBitsShort(p.peak)} bits)` : Math.round(p.givebackPct) + "%") : "N/A"}</strong></span></div>
        <div class="risk-signal-item"><span style="color:${p.escalation >= 5 ? pal.loss : pal.win};">&#9679;</span><span>Escalada vs. mediana (Tilt): <strong>${fmtDec(p.escalation, 1)}×</strong></span></div>
      </div>
    `);

  drawProfileGames(p.username);
  drawProfileCashedOut(p.username);
}

/** Fig. 7: Dual-panel sincronizado com stems, ▲ Loss Chasing, callouts e d3.brushX mini-mapa. */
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
  const miniGap = needsMiniMap ? 60 : 0;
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
      .text(`Pico: ${fmtInt(maxPlay.bet)} bits (${fmtInt(Math.round(maxPlay.bet / p.minBet))}× a mínima)`);
  }

  gBot.append("g").attr("class", "grid").call(d3.axisLeft(yBot).ticks(5).tickSize(-w).tickFormat(""));
  gBot.append("g")
    .call(d3.axisLeft(yBot).ticks(5).tickFormat(v => fmtBitsAxis(v)))
    .selectAll("text").attr("font-size", 10.5).attr("fill", pal.muted);

  gBot.append("text")
    .attr("transform", "rotate(-90)").attr("x", -botH / 2).attr("y", -54)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text("Ganho/perda e saldo");

  const zeroYBot = yBot(0);
  const botAreaGen = d3.area().x(d => x(d.idx)).y0(zeroYBot).y1(d => yBot(d.cum));
  const botDefs = gBot.append("defs");
  botDefs.append("clipPath")
    .attr("id", "prof-bot-clip-pos")
    .append("rect")
    .attr("x", 0).attr("y", 0)
    .attr("width", w).attr("height", Math.max(0, zeroYBot));
  botDefs.append("clipPath")
    .attr("id", "prof-bot-clip-neg")
    .append("rect")
    .attr("x", 0).attr("y", zeroYBot)
    .attr("width", w).attr("height", Math.max(0, botH - zeroYBot));

  gBot.append("path")
    .datum(visPlays)
    .attr("clip-path", "url(#prof-bot-clip-pos)")
    .attr("fill", pal.winArea)
    .attr("d", botAreaGen);

  gBot.append("path")
    .datum(visPlays)
    .attr("clip-path", "url(#prof-bot-clip-neg)")
    .attr("fill", pal.lossArea)
    .attr("d", botAreaGen);

  gBot.selectAll("rect.pr-bar")
    .data(visPlays)
    .join("rect")
    .attr("x", d => x(d.idx) - colW * 0.4)
    .attr("width", colW * 0.8)
    .attr("y", d => (d.profit >= 0 ? yBot(d.profit) : yBot(0)))
    .attr("height", d => Math.max(1, Math.abs(yBot(d.profit) - yBot(0))))
    .attr("fill", d => (d.profit >= 0 ? pal.win : pal.loss))
    .attr("opacity", 0.68);

  gBot.append("line").attr("x1", 0).attr("x2", w).attr("y1", zeroYBot).attr("y2", zeroYBot)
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
      .attr("r", 2.8)
      .attr("fill", d => (d.cum < 0 ? pal.loss : pal.win))
      .attr("stroke", "#ffffff")
      .attr("stroke-width", 0.7);
  }

  const minPlay = visPlays.reduce((acc, d) => (d.cum < acc.cum ? d : acc), visPlays[0]);
  if (minPlay.cum < 0) {
    const px = Math.max(46, Math.min(w - 46, x(minPlay.idx)));
    const py = Math.min(botH - 12, yBot(minPlay.cum) + 14);
    drawSrijPillBadge(gBot, px, py, `Mín (#${minPlay.idx}): ${fmtBitsShort(minPlay.cum)}`, pal.loss);
  }

  const xTicks = d3.ticks(range[0], range[1], Math.min(10, visPlays.length)).filter(t => Number.isInteger(t));
  gBot.append("g")
    .attr("transform", `translate(0,${botH})`)
    .call(d3.axisBottom(x).tickValues(xTicks.length ? xTicks : [range[0]]).tickFormat(v => `#${v}`))
    .selectAll("text").attr("font-size", 10.5).attr("fill", pal.muted);

  gBot.append("text")
    .attr("x", w / 2).attr("y", botH + 29)
    .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", pal.navy)
    .text(`Sequência cronológica das jogadas (${visPlays[0].idx} a ${visPlays[visPlays.length - 1].idx} de ${allPlays.length})`);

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

/** Fig. 8: CashedOut vs BustedAt (respeitando o zoom ativo). */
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

  const hasZeroBust = games.some(d => d.bustedAt < 1.0);
  const yFloor = hasZeroBust ? 0 : 1.0;
  const maxMult = Math.min(20, d3.max(games, d => Math.max(d.bustedAt, d.cashedOut || 1)) || 8);
  const y = d3.scaleLinear()
    .domain([yFloor, Math.max(3.0, maxMult * 1.08)])
    .range([height - margin.bottom, margin.top]);

  svg.selectAll("line.grid-line")
    .data(y.ticks(5))
    .join("line")
    .attr("class", "grid-line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", d => y(d)).attr("y2", d => y(d));

  const yInst = y(1.0);
  let yMetaLbl = y(2.0);
  let yInstLbl = yInst;
  if (yInstLbl - yMetaLbl < 14) yMetaLbl = yInstLbl - 14;

  svg.append("line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", y(2.0)).attr("y2", y(2.0))
    .attr("stroke", pal.muted).attr("stroke-dasharray", "4,4").attr("stroke-width", 1.2);
  svg.append("text")
    .attr("x", width - margin.right + 8).attr("y", yMetaLbl + 3)
    .attr("font-size", "10.5px").attr("font-weight", "600").attr("fill", pal.muted)
    .text("2,00× (Meta comum)");

  svg.append("line")
    .attr("x1", margin.left).attr("x2", width - margin.right)
    .attr("y1", yInst).attr("y2", yInst)
    .attr("stroke", pal.loss).attr("stroke-width", 1.4);
  svg.append("text")
    .attr("x", width - margin.right + 8).attr("y", yInstLbl + 4)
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

  // Linha bicolor nas vitórias: VERDE da base até ao CashedOut, VERMELHO do CashedOut até ao BustedAt
  // Nas derrotas: linha inteira a VERMELHO tracejado
  svg.selectAll("line.win-stem")
    .data(games.filter(d => d.won && d.cashedOut !== null))
    .join("line")
    .attr("x1", d => x(d.idx) + x.bandwidth() / 2)
    .attr("x2", d => x(d.idx) + x.bandwidth() / 2)
    .attr("y1", y(yFloor))
    .attr("y2", d => y(Math.min(maxMult, Math.max(yFloor, d.cashedOut))))
    .attr("stroke", pal.win)
    .attr("stroke-width", 2.4);

  svg.selectAll("line.bust-stem")
    .data(games)
    .join("line")
    .attr("x1", d => x(d.idx) + x.bandwidth() / 2)
    .attr("x2", d => x(d.idx) + x.bandwidth() / 2)
    .attr("y1", d => (d.won && d.cashedOut !== null ? y(Math.min(maxMult, Math.max(yFloor, d.cashedOut))) : y(yFloor)))
    .attr("y2", d => y(Math.min(maxMult, Math.max(yFloor, d.bustedAt))))
    .attr("stroke", pal.loss)
    .attr("stroke-width", d => (d.won ? 1.8 : 2.0))
    .attr("stroke-dasharray", d => (d.won ? "none" : "3,2"));

  svg.selectAll("circle.bust-dot")
    .data(games)
    .join("circle")
    .attr("cx", d => x(d.idx) + x.bandwidth() / 2)
    .attr("cy", d => y(Math.min(maxMult, Math.max(yFloor, d.bustedAt))))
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
  d3.select("#prof-search").property("value", match.username);
  showScreen("profile", true);
}

// ==========================================
// NAVEGAÇÃO ENTRE OS 4 ECRÃS COM HISTÓRICO DE RETORNO
// ==========================================
function updateBackNavBars() {
  const prev = navHistory.length ? navHistory[navHistory.length - 1] : null;
  const prevLabel = prev ? (SCREEN_LABELS[prev] || "página anterior") : null;

  ["stats", "players"].forEach(sec => {
    const bar = d3.select(`#back-nav-${sec}`);
    if (currentScreen === sec && prev && prev !== sec) {
      bar.style("display", "flex").html(`
        <span>Veio de <strong>${prevLabel}</strong>.</span>
        <button type="button" class="btn-secondary" onclick="goBackScreen()">&larr; Voltar para ${prevLabel}</button>
      `);
    } else {
      bar.style("display", "none");
    }
  });

  const profBtn = d3.select("#btn-profile-back");
  if (!profBtn.empty()) {
    profBtn.html(prev && prev !== "profile" ? `&larr; Voltar para ${prevLabel}` : `&larr; Voltar aos Padrões`);
  }
}

function goBackScreen() {
  if (navHistory.length > 0) {
    const target = navHistory.pop();
    showScreen(target, false, true);
  } else {
    showScreen("overview", false, true);
  }
}

function showScreen(screenId, recordHistory = true, isGoingBack = false) {
  if (!isGoingBack && recordHistory && currentScreen && currentScreen !== screenId) {
    navHistory.push(currentScreen);
    if (navHistory.length > 20) navHistory.shift();
  }
  currentScreen = screenId;

  d3.selectAll(".screen").classed("active", false);
  d3.select(`#screen-${screenId}`).classed("active", true);

  d3.selectAll(".tablist button").classed("active", false).attr("aria-selected", "false");
  d3.select(`#btn-tab-${screenId}`).classed("active", true).attr("aria-selected", "true");

  const pageMap = { overview: "01", stats: "02", players: "03", profile: "04" };
  d3.select("#header-page-num").text(pageMap[screenId] || "01");
  hideTooltip();
  updateBackNavBars();

  if (screenId === "overview") {
    drawMirrorChart();
    drawCumulative();
    drawTiersChart();
  } else if (screenId === "stats") {
    renderStatsScreen();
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

  d3.select("#player-names-datalist")
    .selectAll("option")
    .data(DATA.playersRaw)
    .join("option")
    .attr("value", d => d.username);

  d3.select("#footer-sample-info").text(
    `${fmtInt(S.totalBets)} apostas reais · ${fmtInt(S.totalRounds)} rondas · ${fmtInt(S.totalPlayers)} jogadores (${S.dateStart} a ${S.dateEnd})`
  );

  populateOverviewCards();
  updatePatternPillCounts();

  const sortedLosers = [...DATA.playersRaw].sort((a, b) => a.balance - b.balance);
  const sortedWinners = [...DATA.playersRaw].sort((a, b) => b.balance - a.balance);

  if (sortedLosers.length) {
    const tl = sortedLosers[0];
    d3.select("#kpi-top-loser-val").text(fmtBits(tl.balance));
    d3.select("#kpi-top-loser-user").text(`${tl.username} (${tl.games} jogos, ${fmtInt(tl.totalBet)} bits apostados)`);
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
    d3.select("#kpi-avg-balance-desc").text(
      `Mediana: ${fmtBits(S.medianPlayerBalance)} · Sem 1 outlier: ${fmtBits(S.noTopOutlierMean)}`
    );
  }

  d3.select("#vis2-search").on("keydown", e => { if (e.key === "Enter") triggerPlayerSearch("vis2-search"); });
  d3.select("#prof-search").on("keydown", e => { if (e.key === "Enter") triggerPlayerSearch("prof-search"); });

  initExampleChips("vis2-example-chips");
  initExampleChips("vis3-example-chips");
  setupProfileDropdown();
  showScreen("overview", false);
  openGameModal();
}
