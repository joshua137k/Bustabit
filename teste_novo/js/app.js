/**
 * Bustabit · Guia Visual para Familiares (D3.js v7)
 * 100% dados reais de kaggle/bustabit.csv carregados via window.BUSTABIT_DATA.
 */

(() => {
  "use strict";

  const DATA = window.BUSTABIT_DATA;
  if (!DATA) {
    throw new Error("window.BUSTABIT_DATA não encontrado. Execute scripts/build_data.py.");
  }

  const { summary: S, bins: BINS, players: PLAYERS, plays: PLAYS_BY_USER } = DATA;
  const PLAYER_MAP = new Map(PLAYERS.map((p) => [p.u, p]));

  // Paleta Okabe-Ito (segura para deuteranopia/daltonismo)
  const COL = {
    blue: "#0072B2",
    blueSoft: "#6BAED6",
    blueBg: "#EBF5FB",
    vermilion: "#D55E00",
    vermilionSoft: "#F39C6B",
    vermilionBg: "#FDF2E9",
    amber: "#E69F00",
    amberBg: "#FEF3C7",
    neutral: "#94A3B8",
    dark: "#0F172A",
    muted: "#475569",
    grid: "#E2E8F0",
  };

  const EXAMPLE_USERS = [
    { u: "Alexy", tag: "Alexy (−1,47M)", isLoss: true },
    { u: "maras", tag: "maras (62,5% vit · −752k)", isLoss: true },
    { u: "meanmachine1", tag: "meanmachine1 (75,7% vit · −61k)", isLoss: true },
    { u: "char999", tag: "char999 (68,2% vit · −75k)", isLoss: true },
    { u: "allg1124", tag: "allg1124 (+3,18M)", isLoss: false },
  ];

  // Estado partilhado entre os 3 separadores (Abordagem B)
  const state = {
    activeTab: "vis1",
    whaleMode: "all",       // "all" | "nowhale" (Vis 1)
    segment: "all",         // "all" | "active" | "trap" (Vis 2 - abre com todos os 4.149)
    yMode: "symlog",        // "symlog" | "roi" (Vis 2)
    spreadLowN: true,       // separa empates <10 jogos (Vis 2)
    binFilter: null,        // índice 0..7 clicado na Vis 1
    brushSet: null,         // Set de Usernames selecionados via d3.brush()
    selectedUser: "Alexy",  // jogador ativo na Vis 3
    zoomRange3: null,       // [startIdx, endIdx] em Vis 3 para jogadores longos
    renderedVis2Once: false,
  };

  // =========================================================================
  // FORMATADORES EM PORTUGUÊS (SEM ABREVIATURAS CONFUSAS)
  // =========================================================================
  const fmtInt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const fmtDec = (n, d = 1) => n.toFixed(d).replace(".", ",");
  const fmtSignedDec = (n, d = 1) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${fmtDec(Math.abs(n), d)}`;

  function fmtBitsShort(v) {
    if (v === 0) return "0";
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

  function fmtBitsFull(v) {
    const sign = v < 0 ? "−" : v > 0 ? "+" : "";
    return `${sign}${fmtInt(Math.round(Math.abs(v)))} bits`;
  }

  // =========================================================================
  // TOOLTIP E MODAIS CONTEXTUAIS
  // =========================================================================
  const tooltipEl = d3.select("#tooltip");

  function showTooltip(html, event) {
    tooltipEl.html(html).style("opacity", 1);
    const node = tooltipEl.node();
    const pad = 14;
    const rect = node.getBoundingClientRect();
    let left = event.clientX + pad;
    let top = event.clientY + pad;
    if (left + rect.width > window.innerWidth - 10) {
      left = event.clientX - rect.width - pad;
    }
    if (top + rect.height > window.innerHeight - 10) {
      top = Math.max(10, event.clientY - rect.height - pad);
    }
    tooltipEl.style("left", `${left}px`).style("top", `${top}px`);
  }

  function hideTooltip() {
    tooltipEl.style("opacity", 0);
  }

  const MODAL_COPY = {
    "win-rate": {
      title: "Porque parece que ganha quase sempre?",
      html: `
        <p><strong>O que mostram os dados reais:</strong> em ${fmtInt(S.totalBets)} apostas, <strong>${fmtDec(S.winPct, 1)}% (${fmtInt(S.wins)}) terminaram com ganho</strong>.</p>
        <p><strong>Onde está a armadilha:</strong> a maioria das pessoas retira muito cedo (metade sai até <strong>${fmtDec(S.medCashout, 2)}&times;</strong>), ganhando apenas cerca de <strong>+${fmtDec(S.medWinRoi, 0)}%</strong> por jogada.</p>
        <p>Ganhar muitas vezes seguidas cria uma forte sensação de controlo e faz com que o familiar só ouça ou veja os momentos em que o multiplicador «deu lucro».</p>
      `,
    },
    "loss-rate": {
      title: "Porque é que 1 derrota pesa tanto mais que 1 vitória?",
      html: `
        <p>Quando o jogo rebenta antes de o jogador retirar, a perda é de <strong>100% da aposta</strong> (no registo original aparece como <code>NA</code>).</p>
        <p>Como o lucro mediano numa vitória é de <strong>+${fmtDec(S.medWinRoi, 0)}%</strong>, <strong>1 única derrota apaga o lucro de ~4 a 5 vitórias típicas</strong>.</p>
      `,
    },
    "under2-rate": {
      title: "O que significa rebentar antes de 2,00× (e os cortes imediatos)?",
      html: `
        <p>Em <strong>${fmtDec(S.under200BustPct, 1)}% das ${fmtInt(S.totalRounds)} rondas</strong> o multiplicador corta antes de duplicar (<strong>2,00&times;</strong>).</p>
        <p>Pior ainda: <strong>${fmtInt(S.instantBustRounds)} rondas (${fmtDec(S.instantBustPct, 1)}%) rebentaram logo a &le; 1,00&times;</strong> (${fmtInt(S.zeroBustRounds)} a 0&times; e ${fmtInt(S.oneBustRounds)} a 1,00&times;) — nesses casos é matematicamente impossível retirar a tempo.</p>
      `,
    },
    "sample-scope": {
      title: "O que representa esta amostra de 50.000 apostas?",
      html: `
        <p>Estes dados provêm diretamente de <code>kaggle/bustabit.csv</code>: <strong>${fmtInt(S.totalBets)} apostas reais</strong> recolhidas entre <strong>${S.dateStart}</strong> e <strong>${S.dateEnd}</strong> (${S.uniqueDates} dias, média de ~1,19 apostas por ronda em ${fmtInt(S.totalRounds)} rondas).</p>
        <p>Por ser uma amostra, retrata fielmente o comportamento e os resultados observados nestas jogadas, mas não equivale ao saldo total de toda a vida fora deste intervalo.</p>
      `,
    },
    "loss-chasing": {
      title: "O que é aumentar a aposta após perder (Loss Chasing / Martingale)?",
      html: `
        <p>É a reação de subir ou dobrar o valor arriscado na jogada imediatamente a seguir a uma derrota para tentar «recuperar tudo de uma vez».</p>
        <p>Em todas as apostas seguidas desta base, os jogadores sobem a aposta <strong>${fmtDec(S.globalAfterLossPct, 1)}% das vezes após derrota</strong> (${fmtInt(S.globalAfterLossUp)}/${fmtInt(S.globalAfterLossTotal)}) contra ${fmtDec(S.globalAfterWinPct, 1)}% após vitória.</p>
        <p>Quando o valor sobe dezenas ou centenas de vezes (ex.: <strong>Alexy</strong> passou de 4.371 para 1.000.000 bits, <strong>229&times;</strong>), uma única má sequência consome rapidamente as poupanças.</p>
      `,
    },
    glossary: {
      title: "Glossário Simples e Como Funciona o Bustabit",
      html: `
        <div class="glossary-item"><strong>Bits:</strong> unidades virtuais usadas no site (frações de Bitcoin). Aqui o essencial é a proporção entre o valor apostado e o que volta — perder −100% após ganhar +20% custa sempre 5 vitórias, seja em euros ou em bits.</div>
        <div class="glossary-item"><strong>Momento em que retirou (CashedOut):</strong> o multiplicador onde o jogador carregou para sair com ganho (ex.: sair a <code>1,25&times;</code> dá +25% + eventual bónus pequeno).</div>
        <div class="glossary-item"><strong>Ponto de rebentamento (BustedAt):</strong> o valor onde o jogo cortou automaticamente. Se acontecer antes de o jogador sair, perde 100% da aposta (<code>NA</code> no ficheiro).</div>
        <div class="glossary-item"><strong>Efeito das baleias (&gt;50.000 bits):</strong> apenas ${fmtInt(S.whaleBets)} apostas extremas (${fmtDec(S.whalePct, 2)}% do total) puxam o saldo global para <strong>${fmtBitsShort(S.rawProfit)}</strong>. Nos restantes <strong>99,01%</strong> das jogadas, o saldo coletivo é de <strong>${fmtBitsShort(S.noWhaleProfit)}</strong>.</div>
        <div class="glossary-item"><strong>Escala comprimida (&times;10 por faixa):</strong> usada apenas para caberem pequenos apostadores e milhões no mesmo gráfico. Pode desligá-la no Separador 2 escolhendo <strong>«Retorno médio (% linear)»</strong>.</div>
        <div class="glossary-item"><strong>Perseguição de perdas (Martingale):</strong> aumentar a aposta logo depois de perder. É o principal sinal comportamental de alarme no Raio-X (triângulos âmbar &#9650;).</div>
      `,
    },
  };

  function openModal(key) {
    const entry = MODAL_COPY[key];
    if (!entry) return;
    d3.select("#modal-title").text(entry.title);
    d3.select("#modal-body").html(entry.html);
    d3.select("#info-modal").classed("open", true);
  }

  function closeModal() {
    d3.select("#info-modal").classed("open", false);
  }

  // =========================================================================
  // NAVEGAÇÃO ENTRE OS 3 SEPARADORES LIGADOS (ABORDAGEM B)
  // =========================================================================
  function switchTab(tabId) {
    state.activeTab = tabId;
    d3.selectAll(".tab-btn").classed("active", false).attr("aria-selected", "false");
    d3.select(`#tab-${tabId}`).classed("active", true).attr("aria-selected", "true");

    d3.selectAll(".tab-panel").classed("active", false);
    d3.select(`#panel-${tabId}`).classed("active", true);
    hideTooltip();

    if (tabId === "vis2") {
      renderVis2();
      state.renderedVis2Once = true;
    } else if (tabId === "vis3") {
      renderVis3();
    }
  }

  function openPlayerProfile(username) {
    const clean = username.trim();
    const match = PLAYER_MAP.get(clean)
      || PLAYERS.find((p) => p.u.toLowerCase() === clean.toLowerCase());
    if (!match) return false;
    state.selectedUser = match.u;
    state.zoomRange3 = null;
    d3.select("#btn-active-player").text(`Raio-X ativo: ${match.u}`);
    switchTab("vis3");
    return true;
  }

  // =========================================================================
  // SEPARADOR 1 · VIS 1 (ASSIMETRIA ESPELHADA DOS MULTIPLICADORES)
  // =========================================================================
  function populateVis1HeaderAndCards() {
    d3.select("#kpi-win-pct").text(`${fmtDec(S.winPct, 1)}%`);
    d3.select("#kpi-win-desc").text(
      `${fmtInt(S.wins)} de ${fmtInt(S.totalBets)} apostas · saída mediana ${fmtDec(S.medCashout, 2)}× (+${fmtDec(S.medWinRoi, 0)}% por vitória)`
    );

    d3.select("#kpi-loss-pct").text(`${fmtDec(S.lossPct, 1)}%`);
    d3.select("#kpi-loss-desc").text(
      `${fmtInt(S.losses)} apostas perdidas a 100% · 1 derrota apaga ~4 a 5 vitórias típicas`
    );

    d3.select("#kpi-under2-pct").text(`${fmtDec(S.under200BustPct, 1)}%`);
    d3.select("#kpi-under2-desc").text(
      `${fmtInt(S.under200BustRounds)} de ${fmtInt(S.totalRounds)} rondas · incl. ${fmtInt(S.instantBustRounds)} (${fmtDec(S.instantBustPct, 1)}%) logo ≤1,00×`
    );

    d3.select("#whale-transparency-text").html(
      `<strong>Transparência dos totais:</strong> soma bruta de todas as 50.000 apostas = <strong class="val-win">${fmtBitsShort(S.rawProfit)} bits</strong> `
      + `(puxada por apenas <strong>${fmtInt(S.whaleBets)}</strong> apostas &gt;50k bits = ${fmtDec(S.whalePct, 2)}%). `
      + `Nos restantes <strong>99,01%</strong> (${fmtInt(S.noWhaleBets)} jogadas comuns), o saldo é <strong class="val-loss">${fmtBitsShort(S.noWhaleProfit)} bits</strong>.`
    );

    const explainData = [
      {
        cls: "blue",
        title: "Porque parece que ganha",
        body: `${fmtDec(S.winPct, 1)}% das apostas ganham porque ${fmtDec(S.under150CashoutPct, 1)}% das vitórias saem antes de 1,50× (mediana ${fmtDec(S.medCashout, 2)}×).`,
      },
      {
        cls: "vermilion",
        title: "Porque o dinheiro desaparece",
        body: `Cada perda tira −100% do valor apostado. E ${fmtInt(S.instantBustRounds)} rondas rebentam logo ≤1,00×, onde ninguém consegue sair.`,
      },
      {
        cls: "neutral",
        title: "Explore por faixa de saída",
        body: `Clique em qualquer barra azul no gráfico acima para saltar para o Separador 2 e ver os jogadores reais com esse perfil de saída.`,
      },
    ];

    d3.select("#vis1-explain-cards")
      .selectAll("div.explain-box")
      .data(explainData)
      .join("div")
      .attr("class", (d) => `explain-box ${d.cls}`)
      .html((d) => `<strong>${d.title}</strong>${d.body}`);
  }

  /** Desenha o gráfico espelhado D3 v7 da Vis 1. */
  function renderVis1() {
    const container = d3.select("#vis1-chart");
    container.selectAll("*").remove();

    const width = 980;
    const height = 435;
    const margin = { top: 28, right: 24, bottom: 48, left: 66 };
    const w = width - margin.left - margin.right;
    const h = height - margin.top - margin.bottom;

    const svg = container
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Gráfico comparando multiplicadores de saída das vitórias e pontos de rebentamento");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const useNoWhale = state.whaleMode === "nowhale";
    const data = BINS.map((b) => ({
      ...b,
      coPct: useNoWhale ? b.coNoWhalePct : b.coAllPct,
      coCount: useNoWhale ? b.coNoWhaleCount : b.coAllCount,
    }));

    const x = d3.scaleBand().domain(data.map((d) => d.label)).range([0, w]).padding(0.24);
    const y = d3.scaleLinear().domain([-36, 56]).range([h, 0]);

    // Fundo da zona < 2,00x (4 primeiros intervalos)
    const boundaryX = x(data[3].label) + x.bandwidth() + (x.step() - x.bandwidth()) * 0.5;
    g.append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", boundaryX)
      .attr("height", h)
      .attr("fill", "#F1F5F9")
      .attr("rx", 4);

    // Grelha horizontal
    const yTicks = [-30, -20, -10, 0, 10, 20, 30, 40, 50];
    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-w).tickFormat(""));

    // Linha de fronteira 2,00x
    g.append("line")
      .attr("x1", boundaryX)
      .attr("x2", boundaryX)
      .attr("y1", 0)
      .attr("y2", h)
      .attr("stroke", COL.muted)
      .attr("stroke-width", 1.4)
      .attr("stroke-dasharray", "5 4");

    // Rótulo de zona bem acima da barra mais alta (45,5%)
    g.append("rect")
      .attr("x", boundaryX * 0.5 - 92)
      .attr("y", y(54))
      .attr("width", 184)
      .attr("height", 22)
      .attr("rx", 11)
      .attr("fill", "#E2E8F0");
    g.append("text")
      .attr("x", boundaryX * 0.5)
      .attr("y", y(54) + 14.5)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("font-weight", 700)
      .attr("fill", COL.dark)
      .text("ZONA ABAIXO DE 2,00×");

    g.append("text")
      .attr("x", boundaryX - 8)
      .attr("y", y(44))
      .attr("text-anchor", "end")
      .attr("font-size", 11)
      .attr("font-weight", 700)
      .attr("fill", COL.muted)
      .text("← 51,1% rebentam antes de 2×");

    // Eixos
    g.append("g")
      .call(d3.axisLeft(y).tickValues(yTicks).tickFormat((v) => `${Math.abs(v)}%`))
      .selectAll("text")
      .attr("font-size", 11)
      .attr("fill", COL.muted);

    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -h / 2)
      .attr("y", -48)
      .attr("text-anchor", "middle")
      .attr("font-size", 11.5)
      .attr("font-weight", 700)
      .attr("fill", COL.dark)
      .text("← % Rondas (Rebentou)  |  % Vitórias (Retirou) →");

    const xAxis = g.append("g")
      .attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).tickSize(0));
    xAxis.selectAll("text")
      .attr("dy", "1.1em")
      .attr("font-size", 11.5)
      .attr("font-weight", 700)
      .attr("fill", COL.dark);
    xAxis.select(".domain").remove();

    // Sub-rótulo ≤1,00x (Instantâneo)
    g.append("text")
      .attr("x", x(data[0].label) + x.bandwidth() / 2)
      .attr("y", h + 30)
      .attr("text-anchor", "middle")
      .attr("font-size", 10)
      .attr("fill", COL.vermilion)
      .attr("font-weight", 700)
      .text("(Instantâneo)");

    // Barras superiores (CashedOut %)
    const topBars = g.selectAll("rect.bar-co")
      .data(data)
      .join("rect")
      .attr("class", "bar-co")
      .attr("x", (d) => x(d.label))
      .attr("width", x.bandwidth())
      .attr("y", (d) => y(d.coPct))
      .attr("height", (d) => Math.max(0, y(0) - y(d.coPct)))
      .attr("rx", 3)
      .attr("fill", (d) => (d.under2 ? COL.blue : COL.blueSoft))
      .style("cursor", "pointer");

    // Barras inferiores (BustedAt %)
    const botBars = g.selectAll("rect.bar-bu")
      .data(data)
      .join("rect")
      .attr("class", "bar-bu")
      .attr("x", (d) => x(d.label))
      .attr("width", x.bandwidth())
      .attr("y", y(0))
      .attr("height", (d) => Math.max(0, y(-d.buPct) - y(0)))
      .attr("rx", 3)
      .attr("fill", (d) => (d.under2 ? COL.vermilion : COL.vermilionSoft))
      .style("cursor", "pointer");

    // Etiquetas numéricas nas barras
    g.selectAll("text.lbl-co")
      .data(data)
      .join("text")
      .attr("class", "lbl-co")
      .attr("x", (d) => x(d.label) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.coPct) - 6)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("font-weight", 700)
      .attr("fill", (d) => (d.under2 ? COL.blue : "#3B6E8C"))
      .text((d) => `${fmtDec(d.coPct, 1)}%`);

    g.selectAll("text.lbl-bu")
      .data(data)
      .join("text")
      .attr("class", "lbl-bu")
      .attr("x", (d) => x(d.label) + x.bandwidth() / 2)
      .attr("y", (d) => y(-d.buPct) + 14)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("font-weight", 700)
      .attr("fill", (d) => (d.under2 ? COL.vermilion : "#A95B2B"))
      .text((d) => `${fmtDec(d.buPct, 1)}%`);

    // Linha zero sólida
    g.append("line")
      .attr("x1", 0)
      .attr("x2", w)
      .attr("y1", y(0))
      .attr("y2", y(0))
      .attr("stroke", COL.dark)
      .attr("stroke-width", 1.5);

    // Caixas de anotação em zonas livres de barras (validadas para 0 sobreposição)
    const boxTopX = x(data[4].label);
    const boxTopY = y(44);
    const boxTop = g.append("g").attr("transform", `translate(${boxTopX},${boxTopY})`);
    boxTop.append("rect")
      .attr("width", w - boxTopX - 6)
      .attr("height", 62)
      .attr("rx", 7)
      .attr("fill", COL.blueBg)
      .attr("stroke", COL.blue)
      .attr("stroke-width", 1);
    boxTop.append("text").attr("x", 12).attr("y", 19).attr("font-size", 11.5).attr("font-weight", 700).attr("fill", COL.blue)
      .text("ILUSÃO DAS PEQUENAS VITÓRIAS");
    boxTop.append("text").attr("x", 12).attr("y", 36).attr("font-size", 11).attr("fill", COL.dark)
      .text(`• ${fmtDec(S.under150CashoutPct, 1)}% das saídas vitoriosas ocorrem abaixo de 1,50× (mediana ${fmtDec(S.medCashout, 2)}×)`);
    boxTop.append("text").attr("x", 12).attr("y", 52).attr("font-size", 11).attr("fill", COL.dark)
      .text(`• Lucro típico por vitória: +${fmtDec(S.medWinRoi, 0)}% — exige ~4 a 5 vitórias para cobrir 1 derrota`);

    // Caixa inferior na área vazia abaixo das barras <2x (y=-23 a -35)
    const boxBotX = x(data[1].label) + 4;
    const boxBotY = y(-23.5);
    const boxBot = g.append("g").attr("transform", `translate(${boxBotX},${boxBotY})`);
    boxBot.append("rect")
      .attr("width", 435)
      .attr("height", 54)
      .attr("rx", 7)
      .attr("fill", COL.vermilionBg)
      .attr("stroke", COL.vermilion)
      .attr("stroke-width", 1);
    boxBot.append("text").attr("x", 12).attr("y", 19).attr("font-size", 11.5).attr("font-weight", 700).attr("fill", COL.vermilion)
      .text("REALIDADE DO CORTE AUTOMÁTICO");
    boxBot.append("text").attr("x", 12).attr("y", 35).attr("font-size", 11).attr("fill", COL.dark)
      .text(`• ${fmtInt(S.instantBustRounds)} rondas (${fmtDec(S.instantBustPct, 1)}%) rebentam logo ≤1,00×: impossível ganhar`);
    boxBot.append("text").attr("x", 12).attr("y", 49).attr("font-size", 11).attr("fill", COL.dark)
      .text(`• Clique em qualquer barra para ver os jogadores desse perfil →`);

    // Seta curta ligando a barra ≤1,00x à caixa inferior
    g.append("path")
      .attr("d", `M ${x(data[0].label) + x.bandwidth() * 0.5},${y(-3.8)} Q ${x(data[0].label) + x.bandwidth() * 0.5},${y(-29)} ${boxBotX - 4},${y(-29)}`)
      .attr("fill", "none")
      .attr("stroke", COL.vermilion)
      .attr("stroke-width", 1.3)
      .attr("stroke-dasharray", "3 2");

    // Interatividade tooltip + ligação ao Separador 2
    function bindBarEvents(sel) {
      sel.on("mousemove", (event, d) => {
        showTooltip(
          `<div class="tt-title">Faixa ${d.label} (${d.sub})</div>`
          + `<div><strong style="color:#7DD3FC;">Retiraram aqui:</strong> ${fmtDec(d.coPct, 1)}% das vitórias (${fmtInt(d.coCount)} apostas)</div>`
          + `<div><strong style="color:#FDBA74;">Rebentaram aqui:</strong> ${fmtDec(d.buPct, 1)}% das rondas (${fmtInt(d.buCount)} de ${fmtInt(S.totalRounds)})</div>`
          + `<div style="margin-top:5px;color:#CBD5E1;">Clique para filtrar jogadores com saída mediana nesta faixa &rarr;</div>`,
          event
        );
      })
        .on("mouseleave", hideTooltip)
        .on("click", (_event, d) => {
          state.binFilter = d.id;
          state.segment = "all";
          state.brushSet = null;
          syncVis2Controls();
          switchTab("vis2");
        });
    }

    bindBarEvents(topBars);
    bindBarEvents(botBars);
  }

  // =========================================================================
  // SEPARADOR 2 · VIS 2 (TODOS OS 4.149 JOGADORES + BRUSH + ESCALA HONESTO)
  // =========================================================================
  function getVis2BasePlayers() {
    let list = PLAYERS;
    if (state.segment === "active") {
      list = list.filter((p) => p.n >= 20);
    } else if (state.segment === "trap") {
      list = list.filter((p) => p.n >= 20 && p.wr >= 50 && p.net < 0);
    }
    if (state.binFilter !== null) {
      list = list.filter((p) => p.medCoBin === state.binFilter);
    }
    return list;
  }

  function syncVis2Controls() {
    d3.selectAll("[data-segment]").classed("active", false).classed("active-alert", false);
    const activeSegBtn = d3.select(`[data-segment="${state.segment}"]`);
    activeSegBtn.classed(state.segment === "trap" ? "active-alert" : "active", true);

    d3.selectAll("[data-ymode]").classed("active", false);
    d3.select(`[data-ymode="${state.yMode}"]`).classed("active", true);

    d3.select("#vis2-scale-warning").style("display", state.yMode === "symlog" ? "flex" : "none");

    if (state.binFilter !== null) {
      const bin = BINS[state.binFilter];
      const matchCnt = getVis2BasePlayers().length;
      d3.select("#vis2-crossfilter-banner").style("display", "flex");
      d3.select("#vis2-crossfilter-text").html(
        `<strong>Filtro vindo do Separador 1:</strong> a mostrar apenas jogadores cuja saída mediana cai em <strong>${bin.label}</strong> (${fmtInt(matchCnt)} contas).`
      );
    } else {
      d3.select("#vis2-crossfilter-banner").style("display", "none");
    }

    const hasClearable = state.brushSet !== null || state.binFilter !== null || state.segment !== "all";
    d3.select("#btn-clear-vis2").style("display", hasClearable ? "inline-flex" : "none");
  }

  function renderVis2SidePanel(visiblePlayers) {
    const selected = state.brushSet
      ? visiblePlayers.filter((p) => state.brushSet.has(p.u))
      : visiblePlayers;

    const totalNet = d3.sum(selected, (p) => p.net);
    const totalBet = d3.sum(selected, (p) => p.tb);
    const weightedRoi = totalBet > 0 ? (totalNet / totalBet) * 100 : 0;
    const paradoxCount = selected.filter((p) => p.wr >= 50 && p.net < 0).length;

    d3.select("#side-count").text(fmtInt(selected.length));
    d3.select("#side-paradox").text(`${fmtInt(paradoxCount)} (${selected.length ? fmtDec(paradoxCount / selected.length * 100, 0) : 0}%)`);
    d3.select("#side-net")
      .text(fmtBitsShort(totalNet))
      .attr("class", `stat-mini-v ${totalNet < 0 ? "val-loss" : "val-win"}`);
    d3.select("#side-roi")
      .text(`${fmtSignedDec(weightedRoi, 1)}%`)
      .attr("class", `stat-mini-v ${weightedRoi < 0 ? "val-loss" : "val-win"}`);

    d3.select("#side-list-title").text(
      state.brushSet
        ? `Selecionados na área (${fmtInt(selected.length)}) · clique p/ Raio-X`
        : `Jogadores visíveis (${fmtInt(selected.length)} · top por atividade/perda)`
    );

    // Ordenar: quem tem >=20 jogos e maior impacto primeiro
    const sorted = [...selected]
      .sort((a, b) => (b.n >= 20) - (a.n >= 20) || Math.abs(b.net) - Math.abs(a.net))
      .slice(0, 80);

    const tbody = d3.select("#vis2-player-tbody");
    tbody.selectAll("tr")
      .data(sorted, (d) => d.u)
      .join("tr")
      .attr("class", (d) => (d.u === state.selectedUser ? "is-selected-row" : ""))
      .on("click", (_e, d) => openPlayerProfile(d.u))
      .html((d) => `
        <td>${d.u}</td>
        <td class="num-right">${fmtInt(d.n)}</td>
        <td class="num-right">${fmtDec(d.wr, 0)}%</td>
        <td class="num-right ${d.net < 0 ? "val-loss" : "val-win"}">${fmtBitsShort(d.net)}</td>
      `);
  }

  /** Desenha o gráfico de dispersão D3 v7 da Vis 2 com symlog/ROI e d3.brush 2D. */
  function renderVis2() {
    syncVis2Controls();
    const container = d3.select("#vis2-chart");
    container.selectAll("*").remove();

    const visiblePlayers = getVis2BasePlayers();
    renderVis2SidePanel(visiblePlayers);

    const width = 820;
    const height = 520;
    const margin = { top: 20, right: 24, bottom: 52, left: 72 };
    const w = width - margin.left - margin.right;
    const h = height - margin.top - margin.bottom;

    const svg = container
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", "Dispersão entre percentagem de vitórias e saldo ou retorno real por jogador");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain([-4, 104]).range([0, w]);
    const isRoi = state.yMode === "roi";
    const ROI_MIN = -108;
    const ROI_MAX = 160;
    const y = isRoi
      ? d3.scaleLinear().domain([ROI_MIN, ROI_MAX]).range([h, 0])
      : d3.scaleSymlog().constant(400).domain([-18_000_000, 14_000_000]).range([h, 0]);

    const getX = (d) => (state.spreadLowN ? d.wrPlot : d.wr);
    const getYVal = (d) => (isRoi ? d.roi : d.net);
    const getYPos = (d) => {
      const val = getYVal(d);
      if (!isRoi) return y(val);
      return y(Math.max(ROI_MIN + 2, Math.min(ROI_MAX - 5, val)));
    };

    // Bandas horizontais por década (reduz risco #1 de leitura errada da symlog)
    if (!isRoi) {
      const bands = [
        [1_000, 10_000],
        [100_000, 1_000_000],
        [-10_000, -1_000],
        [-1_000_000, -100_000],
      ];
      bands.forEach(([lo, hi]) => {
        const yTop = y(hi);
        const yBot = y(lo);
        g.append("rect")
          .attr("x", 0)
          .attr("y", yTop)
          .attr("width", w)
          .attr("height", Math.max(0, yBot - yTop))
          .attr("fill", "#F8FAFC")
          .attr("opacity", 0.8);
      });
    }

    // Quadrante "Falsa Segurança" (WR >= 50% e resultado < 0)
    g.append("rect")
      .attr("x", x(50))
      .attr("y", y(0))
      .attr("width", w - x(50))
      .attr("height", Math.max(0, h - y(0)))
      .attr("fill", "#FEF2F2")
      .attr("opacity", 0.82);

    // Grelha Y e X
    const yTicks = isRoi
      ? [-100, -50, -25, 0, 25, 50, 100, 150]
      : [-10_000_000, -1_000_000, -100_000, -10_000, -1_000, 0, 1_000, 10_000, 100_000, 1_000_000, 10_000_000];

    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-w).tickFormat(""));
    g.append("g")
      .attr("class", "grid")
      .attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).ticks(6).tickSize(-h).tickFormat(""));

    // Linhas de referência 0 e 50%
    g.append("line")
      .attr("x1", 0).attr("x2", w).attr("y1", y(0)).attr("y2", y(0))
      .attr("stroke", COL.dark).attr("stroke-width", 1.4);
    g.append("line")
      .attr("x1", x(50)).attr("x2", x(50)).attr("y1", 0).attr("y2", h)
      .attr("stroke", COL.muted).attr("stroke-width", 1.2).attr("stroke-dasharray", "5 4");

    // Eixos
    g.append("g")
      .call(
        d3.axisLeft(y)
          .tickValues(yTicks)
          .tickFormat((v) => (isRoi ? `${v > 0 ? "+" : ""}${v}%` : fmtBitsAxis(v)))
      )
      .selectAll("text")
      .attr("font-size", 10.5)
      .attr("fill", COL.muted);

    g.append("g")
      .attr("transform", `translate(0,${h})`)
      .call(d3.axisBottom(x).tickValues([0, 20, 40, 50, 60, 80, 100]).tickFormat((v) => `${v}%`))
      .selectAll("text")
      .attr("font-size", 11)
      .attr("fill", COL.muted);

    g.append("text")
      .attr("x", w / 2)
      .attr("y", h + 40)
      .attr("text-anchor", "middle")
      .attr("font-size", 11.5)
      .attr("font-weight", 700)
      .attr("fill", COL.dark)
      .text("% de apostas em que o jogador ganhou (Win Rate)");

    g.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -h / 2)
      .attr("y", -54)
      .attr("text-anchor", "middle")
      .attr("font-size", 11.5)
      .attr("font-weight", 700)
      .attr("fill", COL.dark)
      .text(isRoi ? "Retorno médio sobre o apostado (% linear)" : "Saldo líquido real (bits · escala ×10 por degrau)");

    // Caixa explicativa do quadrante Falsa Segurança
    const act50 = visiblePlayers.filter((p) => p.n >= 20 && p.wr >= 50);
    const act50Loss = act50.filter((p) => p.net < 0);
    const pctTrap = act50.length ? (act50Loss.length / act50.length * 100) : 0;

    const qBoxW = 315;
    const qBoxX = w - qBoxW - 10;
    const qBoxY = h - 54;
    const qBox = g.append("g").attr("transform", `translate(${qBoxX},${qBoxY})`);
    qBox.append("rect")
      .attr("width", qBoxW)
      .attr("height", 46)
      .attr("rx", 6)
      .attr("fill", "#FFF7ED")
      .attr("stroke", COL.vermilion)
      .attr("stroke-width", 1);
    qBox.append("text").attr("x", 10).attr("y", 17).attr("font-size", 10.5).attr("font-weight", 700).attr("fill", "#9A3412")
      .text("QUADRANTE DA «FALSA SEGURANÇA»");
    qBox.append("text").attr("x", 10).attr("y", 34).attr("font-size", 10.2).attr("font-weight", 700).attr("fill", COL.dark)
      .text(
        act50.length
          ? `Habituais ≥50% vitórias (${act50.length}): ${act50Loss.length} (${fmtDec(pctTrap, 1)}%) perdem!`
          : "Nenhum jogador habitual neste filtro"
      );

    if (isRoi) {
      const clipped = visiblePlayers.filter((p) => p.roi > ROI_MAX - 5).length;
      if (clipped > 0) {
        g.append("text")
          .attr("x", 8)
          .attr("y", 14)
          .attr("font-size", 10.5)
          .attr("font-weight", 700)
          .attr("fill", COL.blue)
          .text(`▲ ${clipped} contas pontuais acima de +155% fixadas no topo (passe o rato para valor exato)`);
      }
    }

    // D3.BRUSH 2D colocado atrás da camada de pontos clicáveis
    const brush = d3.brush()
      .extent([[0, 0], [w, h]])
      .on("end", (event) => {
        if (!event.selection) {
          if (state.brushSet !== null) {
            state.brushSet = null;
            updateBrushVisuals();
            syncVis2Controls();
            renderVis2SidePanel(visiblePlayers);
          }
          return;
        }
        const [[x0, y0], [x1, y1]] = event.selection;
        const nextSet = new Set();
        visiblePlayers.forEach((p) => {
          const px = x(getX(p));
          const py = getYPos(p);
          if (px >= x0 && px <= x1 && py >= y0 && py <= y1) {
            nextSet.add(p.u);
          }
        });
        state.brushSet = nextSet;
        updateBrushVisuals();
        syncVis2Controls();
        renderVis2SidePanel(visiblePlayers);
      });

    g.append("g").attr("class", "brush").call(brush);

    // Separação em camadas: ocasionais <20 ao fundo, habituais >=20 na frente
    const casual = visiblePlayers.filter((p) => p.n < 20);
    const active = visiblePlayers.filter((p) => p.n >= 20);
    const symCircle = d3.symbol().type(d3.symbolCircle);
    const symTri = d3.symbol().type(d3.symbolTriangle);

    const sizeArea = (tb) => 24 + Math.pow(Math.log10(Math.max(tb, 10)), 1.55) * 6.5;

    const casualLayer = g.append("g").attr("class", "dots-casual");
    const casualSel = casualLayer.selectAll("circle")
      .data(casual, (d) => d.u)
      .join("circle")
      .attr("cx", (d) => x(getX(d)))
      .attr("cy", (d) => getYPos(d))
      .attr("r", 2.5)
      .attr("fill", COL.neutral)
      .style("cursor", "pointer");

    const activeLayer = g.append("g").attr("class", "dots-active");
    const activeSel = activeLayer.selectAll("path")
      .data(active, (d) => d.u)
      .join("path")
      .attr("transform", (d) => `translate(${x(getX(d))},${getYPos(d)})`)
      .attr("d", (d) => (d.net >= 0 ? symCircle.size(sizeArea(d.tb))() : symTri.size(sizeArea(d.tb))()))
      .attr("fill", (d) => (d.net >= 0 ? COL.blue : COL.vermilion))
      .attr("stroke", (d) => (d.u === state.selectedUser ? COL.dark : "#FFFFFF"))
      .attr("stroke-width", (d) => (d.u === state.selectedUser ? 2 : 0.8))
      .style("cursor", "pointer");

    function updateBrushVisuals() {
      const hasBrush = state.brushSet !== null;
      casualSel.attr("opacity", (d) => (!hasBrush || state.brushSet.has(d.u) ? 0.25 : 0.04));
      activeSel.attr("opacity", (d) => (!hasBrush || state.brushSet.has(d.u) ? 0.88 : 0.1));
    }
    updateBrushVisuals();

    // Callouts limpos nos exemplos-chave quando em symlog e no ecrã
    if (!isRoi) {
      const pinOffsets = {
        allg1124: [-16, 12, "end"],
        Alexy: [-14, 14, "end"],
        maras: [-12, -10, "end"],
        char999: [12, -8, "start"],
        meanmachine1: [12, 6, "start"],
      };
      const visibleMap = new Map(visiblePlayers.map((p) => [p.u, p]));
      EXAMPLE_USERS.forEach(({ u }) => {
        const p = visibleMap.get(u);
        if (!p) return;
        const [dx, dy, anchor] = pinOffsets[u];
        const px = x(getX(p));
        const py = getYPos(p);
        const col = p.net >= 0 ? COL.blue : COL.vermilion;
        const lbl = g.append("g").style("pointer-events", "none");
        lbl.append("line")
          .attr("x1", px).attr("y1", py).attr("x2", px + dx).attr("y2", py + dy)
          .attr("stroke", col).attr("stroke-width", 1.1);
        lbl.append("text")
          .attr("x", px + dx + (anchor === "end" ? -3 : 3))
          .attr("y", py + dy + 3)
          .attr("text-anchor", anchor)
          .attr("font-size", 10.5)
          .attr("font-weight", 700)
          .attr("fill", COL.dark)
          .text(`${p.u} (${fmtBitsShort(p.net)})`);
      });
    }

    function bindPointEvents(sel) {
      sel.on("mousemove", (event, d) => {
        const lcPct = d.totLoss > 0 ? (d.upLoss / d.totLoss * 100) : 0;
        showTooltip(
          `<div class="tt-title">${d.u} (${fmtInt(d.n)} ${d.n === 1 ? "aposta" : "apostas"})</div>`
          + `<div>Vitórias: <strong>${fmtDec(d.wr, 1)}%</strong> (${fmtInt(d.w)}/${fmtInt(d.n)})</div>`
          + `<div>Saldo: <strong style="color:${d.net < 0 ? "#FDBA74" : "#7DD3FC"}">${fmtBitsFull(d.net)}</strong> (${fmtSignedDec(d.roi, 1)}%)</div>`
          + `<div>Total apostado: ${fmtInt(d.tb)} bits</div>`
          + (d.totLoss > 0 ? `<div>Subiu aposta após perder: <strong>${fmtDec(lcPct, 0)}%</strong> (${d.upLoss}/${d.totLoss})</div>` : "")
          + `<div style="margin-top:5px;color:#CBD5E1;">Clique para abrir o Raio-X completo &rarr;</div>`,
          event
        );
      })
        .on("mouseleave", hideTooltip)
        .on("click", (_e, d) => openPlayerProfile(d.u));
    }

    bindPointEvents(casualSel);
    bindPointEvents(activeSel);
  }

  // =========================================================================
  // SEPARADOR 3 · VIS 3 (RAIO-X COMPORTAMENTAL DE QUALQUER DOS 4.149 JOGADORES)
  // =========================================================================
  function buildPlayerSequence(username) {
    const raw = PLAYS_BY_USER[username] || [];
    let cum = 0;
    return raw.map((row, idx) => {
      const [gid, dt, bet, co, bu, pr] = row;
      const won = co !== null;
      cum += pr;
      const prev = idx > 0 ? raw[idx - 1] : null;
      const prevWon = prev ? prev[3] !== null : true;
      const prevBet = prev ? prev[2] : bet;
      const escalated = idx > 0 && !prevWon && bet > prevBet;
      const risePct = prevBet > 0 ? ((bet - prevBet) / prevBet) * 100 : 0;
      return {
        idx: idx + 1,
        gid,
        dt,
        bet,
        co,
        bu,
        won,
        pr,
        cum,
        escalated,
        risePct,
      };
    });
  }

  function renderVis3() {
    const u = state.selectedUser;
    const p = PLAYER_MAP.get(u) || PLAYERS[0];
    const plays = buildPlayerSequence(p.u);

    // Sincronizar chips e cabeçalho
    d3.selectAll("#vis3-example-chips .example-chip")
      .classed("is-active-chip", (d) => d.u === p.u);

    const firstDate = plays.length ? plays[0].dt.slice(0, 10) : S.dateStart;
    const lastDate = plays.length ? plays[plays.length - 1].dt.slice(0, 10) : S.dateEnd;
    const lcPct = p.totLoss > 0 ? (p.upLoss / p.totLoss * 100) : 0;
    const betMult = p.minBet > 0 ? (p.maxBet / p.minBet) : 1;

    d3.select("#vis3-hero-title").text(`Raio-X de «${p.u}» · Como o risco evoluiu ao longo das jogadas`);
    d3.select("#vis3-hero-sub").html(
      `Observadas <strong>${fmtInt(p.n)} apostas</strong> entre ${firstDate} e ${lastDate}. `
      + `Ganhou <strong>${fmtDec(p.wr, 1)}%</strong> das vezes, mas terminou com <strong>${fmtBitsFull(p.net)}</strong>`
      + (p.totLoss > 0
        ? ` e aumentou a aposta logo após perder em <strong>${fmtDec(lcPct, 0)}%</strong> dos casos (${p.upLoss}/${p.totLoss}).`
        : `.`)
    );

    // Aviso honesto quando jogador tem < 5 apostas na amostra
    if (p.n < 5) {
      d3.select("#vis3-low-n-warning")
        .style("display", "flex")
        .html(`<span><strong>Amostra curta:</strong> «${p.u}» só aparece em <strong>${p.n} ${p.n === 1 ? "jogada" : "jogadas"}</strong> nesta amostra aleatória. Insuficiente para diagnosticar padrão consistente de risco.</span>`);
    } else {
      d3.select("#vis3-low-n-warning").style("display", "none");
    }

    // 4 Cartões de leitura rápida
    d3.select("#p3-games").text(`${fmtInt(p.n)} ${p.n === 1 ? "jogada" : "jogadas"}`);
    d3.select("#p3-dates").text(`${firstDate} → ${lastDate} · Total: ${fmtBitsShort(p.tb)}`);

    d3.select("#p3-winrate").text(`${fmtDec(p.wr, 1)}% (${p.w}/${p.n})`);
    d3.select("#p3-medco").text(
      p.medCo !== null ? `Saída mediana: ${fmtDec(p.medCo, 2)}×` : "Sem vitórias registadas"
    );

    const netCard = d3.select("#p3-net-card")
      .attr("class", `kpi-card ${p.net < 0 ? "is-vermilion" : "is-blue"}`);
    netCard.select("#p3-net")
      .text(fmtBitsShort(p.net))
      .attr("class", `kpi-value ${p.net < 0 ? "vermilion" : "blue"}`);
    d3.select("#p3-roi").text(`Retorno ${fmtSignedDec(p.roi, 1)}% sobre o apostado`);

    d3.select("#p3-lc").text(p.totLoss > 0 ? `${fmtDec(lcPct, 0)}% (${p.upLoss}/${p.totLoss})` : "Sem derrotas prévias");
    d3.select("#p3-lc-desc").text(
      `Média global: ${fmtDec(S.globalAfterLossPct, 1)}% · Aposta: ${fmtInt(p.minBet)} → ${fmtInt(p.maxBet)} (${fmtInt(Math.round(betMult))}×)`
    );

    drawVis3Svg(p, plays);
  }

  /** Desenha o gráfico duplo D3 v7 da Vis 3 (com mini-zoom brush automático para >45 jogadas). */
  function drawVis3Svg(player, allPlays) {
    const container = d3.select("#vis3-chart");
    container.selectAll("*").remove();
    if (!allPlays.length) return;

    const needsMiniMap = allPlays.length > 45;
    const range = state.zoomRange3 || [1, allPlays.length];
    const visPlays = allPlays.filter((d) => d.idx >= range[0] && d.idx <= range[1]);

    d3.select("#btn-reset-zoom3").style("display", state.zoomRange3 ? "inline-flex" : "none");

    const width = 980;
    const topH = 175;
    const gap = 36;
    const botH = 195;
    const miniGap = needsMiniMap ? 44 : 0;
    const miniH = needsMiniMap ? 42 : 0;
    const margin = { top: 18, right: 24, bottom: 38, left: 72 };
    const height = margin.top + topH + gap + botH + miniGap + miniH + margin.bottom;
    const w = width - margin.left - margin.right;

    const svg = container
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", `Raio-X cronológico de apostas e saldo acumulado para ${player.u}`);

    const root = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain([range[0] - 0.65, range[1] + 0.65])
      .range([0, w]);

    const maxBet = d3.max(visPlays, (d) => d.bet) || 1;
    const yTop = d3.scaleLinear().domain([0, maxBet * 1.18]).range([topH, 0]);

    const minYBot = Math.min(0, d3.min(visPlays, (d) => d.cum), d3.min(visPlays, (d) => d.pr));
    const maxYBot = Math.max(0, d3.max(visPlays, (d) => d.cum), d3.max(visPlays, (d) => d.pr));
    const padBot = Math.max(Math.abs(maxYBot - minYBot) * 0.12, 10);
    const yBot = d3.scaleLinear().domain([minYBot - padBot, maxYBot + padBot]).range([botH, 0]);

    const gTop = root.append("g");
    const gBot = root.append("g").attr("transform", `translate(0,${topH + gap})`);

    const colW = Math.min(24, Math.max(3, (w / Math.max(visPlays.length, 1)) * 0.72));

    // Destaques âmbar verticais nas jogadas de perseguição de perdas
    visPlays.filter((d) => d.escalated).forEach((d) => {
      gTop.append("rect")
        .attr("x", x(d.idx) - colW * 0.6)
        .attr("width", colW * 1.2)
        .attr("y", 0)
        .attr("height", topH)
        .attr("fill", COL.amberBg)
        .attr("opacity", 0.85);
      gBot.append("rect")
        .attr("x", x(d.idx) - colW * 0.6)
        .attr("width", colW * 1.2)
        .attr("y", 0)
        .attr("height", botH)
        .attr("fill", COL.amberBg)
        .attr("opacity", 0.55);
    });

    // PAINEL SUPERIOR: Valor Apostado (Bet)
    gTop.append("g").attr("class", "grid").call(d3.axisLeft(yTop).ticks(4).tickSize(-w).tickFormat(""));
    gTop.append("g")
      .call(d3.axisLeft(yTop).ticks(4).tickFormat((v) => (v === 0 ? "0" : fmtBitsAxis(v).replace("+", ""))))
      .selectAll("text").attr("font-size", 10.5).attr("fill", COL.muted);

    gTop.append("text")
      .attr("transform", "rotate(-90)").attr("x", -topH / 2).attr("y", -54)
      .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", COL.dark)
      .text("Valor apostado (bits)");

    gTop.append("line").attr("x1", 0).attr("x2", w).attr("y1", yTop(0)).attr("y2", yTop(0)).attr("stroke", COL.muted);

    gTop.selectAll("line.stem")
      .data(visPlays)
      .join("line")
      .attr("x1", (d) => x(d.idx)).attr("x2", (d) => x(d.idx))
      .attr("y1", yTop(0)).attr("y2", (d) => yTop(d.bet))
      .attr("stroke", "#CBD5E1").attr("stroke-width", Math.min(2.2, Math.max(1, colW * 0.25)));

    const symCircle = d3.symbol().type(d3.symbolCircle).size(visPlays.length > 60 ? 28 : 48);
    const symTri = d3.symbol().type(d3.symbolTriangle).size(visPlays.length > 60 ? 34 : 62);

    gTop.selectAll("path.bet-dot")
      .data(visPlays)
      .join("path")
      .attr("transform", (d) => {
        const rot = !d.won && !d.escalated ? " rotate(180)" : "";
        return `translate(${x(d.idx)},${yTop(d.bet)})${rot}`;
      })
      .attr("d", (d) => (d.escalated || !d.won ? symTri() : symCircle()))
      .attr("fill", (d) => (d.escalated ? COL.amber : d.won ? COL.blue : COL.vermilion))
      .attr("stroke", (d) => (d.escalated ? COL.dark : "#FFFFFF"))
      .attr("stroke-width", (d) => (d.escalated ? 1 : 0.6));

    // Callout automático de pico de aposta quando há escalada significativa
    const maxPlay = visPlays.reduce((acc, d) => (d.bet > acc.bet ? d : acc), visPlays[0]);
    if (player.minBet > 0 && maxPlay.bet / player.minBet >= 2.5) {
      const anchorEnd = x(maxPlay.idx) > w * 0.65;
      gTop.append("text")
        .attr("x", x(maxPlay.idx) + (anchorEnd ? -8 : 8))
        .attr("y", Math.max(14, yTop(maxPlay.bet) + 2))
        .attr("text-anchor", anchorEnd ? "end" : "start")
        .attr("font-size", 10.5)
        .attr("font-weight", 700)
        .attr("fill", "#78350F")
        .text(`Pico: ${fmtInt(maxPlay.bet)} bits (${fmtInt(Math.round(maxPlay.bet / player.minBet))}× a aposta mínima)`);
    }

    // PAINEL INFERIOR: Impacto por jogada + Saldo Acumulado
    gBot.append("g").attr("class", "grid").call(d3.axisLeft(yBot).ticks(5).tickSize(-w).tickFormat(""));
    gBot.append("g")
      .call(d3.axisLeft(yBot).ticks(5).tickFormat((v) => fmtBitsAxis(v)))
      .selectAll("text").attr("font-size", 10.5).attr("fill", COL.muted);

    gBot.append("text")
      .attr("transform", "rotate(-90)").attr("x", -botH / 2).attr("y", -54)
      .attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 700).attr("fill", COL.dark)
      .text("Ganho/perda e saldo");

    // Área vermelha suave quando saldo acumulado < 0
    const areaNeg = d3.area()
      .x((d) => x(d.idx))
      .y0(yBot(0))
      .y1((d) => yBot(Math.min(0, d.cum)));
    gBot.append("path")
      .datum(visPlays)
      .attr("fill", COL.vermilion)
      .attr("opacity", 0.1)
      .attr("d", areaNeg);

    // Barras individuais (lucro/prejuízo de cada jogada)
    gBot.selectAll("rect.pr-bar")
      .data(visPlays)
      .join("rect")
      .attr("x", (d) => x(d.idx) - colW * 0.4)
      .attr("width", colW * 0.8)
      .attr("y", (d) => (d.pr >= 0 ? yBot(d.pr) : yBot(0)))
      .attr("height", (d) => Math.max(1, Math.abs(yBot(d.pr) - yBot(0))))
      .attr("fill", (d) => (d.pr >= 0 ? COL.blue : COL.vermilion))
      .attr("opacity", 0.68);

    // Linha zero
    gBot.append("line").attr("x1", 0).attr("x2", w).attr("y1", yBot(0)).attr("y2", yBot(0)).attr("stroke", COL.dark).attr("stroke-width", 1.2);

    // Linha de saldo acumulado
    const lineCum = d3.line().x((d) => x(d.idx)).y((d) => yBot(d.cum));
    gBot.append("path")
      .datum(visPlays)
      .attr("fill", "none")
      .attr("stroke", COL.dark)
      .attr("stroke-width", 2.2)
      .attr("d", lineCum);

    if (visPlays.length <= 80) {
      gBot.selectAll("circle.cum-dot")
        .data(visPlays)
        .join("circle")
        .attr("cx", (d) => x(d.idx))
        .attr("cy", (d) => yBot(d.cum))
        .attr("r", 2.8)
        .attr("fill", COL.dark);
    }

    // Callout no fundo do poço (pior saldo acumulado)
    const minPlay = visPlays.reduce((acc, d) => (d.cum < acc.cum ? d : acc), visPlays[0]);
    if (minPlay.cum < 0) {
      const anchorEnd = x(minPlay.idx) > w * 0.68;
      gBot.append("text")
        .attr("x", x(minPlay.idx) + (anchorEnd ? -8 : 8))
        .attr("y", Math.min(botH - 6, yBot(minPlay.cum) + 12))
        .attr("text-anchor", anchorEnd ? "end" : "start")
        .attr("font-size", 10.5)
        .attr("font-weight", 700)
        .attr("fill", COL.vermilion)
        .text(`Mínimo (#${minPlay.idx}): ${fmtBitsShort(minPlay.cum)} bits`);
    }

    // Eixo X partilhado
    const xTicks = d3.ticks(range[0], range[1], Math.min(10, visPlays.length)).filter((t) => Number.isInteger(t));
    gBot.append("g")
      .attr("transform", `translate(0,${botH})`)
      .call(d3.axisBottom(x).tickValues(xTicks.length ? xTicks : [range[0]]).tickFormat((v) => `#${v}`))
      .selectAll("text").attr("font-size", 10.5).attr("fill", COL.muted);

    gBot.append("text")
      .attr("x", w / 2)
      .attr("y", botH + 30)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("font-weight", 700)
      .attr("fill", COL.dark)
      .text(`Sequência cronológica das jogadas nesta amostra (${visPlays[0].idx} a ${visPlays[visPlays.length - 1].idx} de ${allPlays.length})`);

    // Crosshair + bandas invisíveis por coluna para hover sem falhar o ponteiro
    const crossTop = gTop.append("line").attr("y1", 0).attr("y2", topH).attr("stroke", COL.dark).attr("stroke-dasharray", "3 3").style("opacity", 0);
    const crossBot = gBot.append("line").attr("y1", 0).attr("y2", botH).attr("stroke", COL.dark).attr("stroke-dasharray", "3 3").style("opacity", 0);

    const hitW = Math.max(6, w / Math.max(visPlays.length, 1));
    root.selectAll("rect.hit-col")
      .data(visPlays)
      .join("rect")
      .attr("x", (d) => x(d.idx) - hitW / 2)
      .attr("width", hitW)
      .attr("y", 0)
      .attr("height", topH + gap + botH)
      .attr("fill", "transparent")
      .on("mousemove", (event, d) => {
        crossTop.attr("x1", x(d.idx)).attr("x2", x(d.idx)).style("opacity", 0.65);
        crossBot.attr("x1", x(d.idx)).attr("x2", x(d.idx)).style("opacity", 0.65);

        const outTxt = d.won
          ? `<strong style="color:#7DD3FC;">Retirou a ${fmtDec(d.co, 2)}&times;</strong> (rebentou em ${fmtDec(d.bu, 2)}&times;)`
          : `<strong style="color:#FDBA74;">Perdeu −100%</strong> (rebentou em ${fmtDec(d.bu, 2)}&times;)`;

        showTooltip(
          `<div class="tt-title">Jogada #${d.idx} · ${d.dt} UTC</div>`
          + `<div>Apostou: <strong>${fmtInt(d.bet)} bits</strong></div>`
          + `<div>${outTxt}</div>`
          + `<div>Resultado: <strong style="color:${d.pr < 0 ? "#FDBA74" : "#7DD3FC"}">${fmtBitsFull(d.pr)}</strong></div>`
          + `<div>Saldo acumulado: <strong>${fmtBitsFull(d.cum)}</strong></div>`
          + (d.escalated ? `<div class="tt-warn">&#9650; Subiu a aposta +${fmtDec(d.risePct, 0)}% logo após derrota</div>` : ""),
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
        .domain([Math.min(0, d3.min(allPlays, (d) => d.cum)), Math.max(0, d3.max(allPlays, (d) => d.cum))])
        .range([miniH, 0]);

      gMini.append("rect").attr("width", w).attr("height", miniH).attr("rx", 4).attr("fill", "#F8FAFC").attr("stroke", COL.grid);
      gMini.append("path")
        .datum(allPlays)
        .attr("fill", "none")
        .attr("stroke", COL.muted)
        .attr("stroke-width", 1.3)
        .attr("d", d3.line().x((d) => xMini(d.idx)).y((d) => yMini(d.cum)));

      gMini.append("text")
        .attr("x", 0).attr("y", -6).attr("font-size", 10).attr("font-weight", 700).attr("fill", COL.muted)
        .text(`Arraste aqui para fazer zoom num intervalo das ${allPlays.length} jogadas:`);

      const brushX = d3.brushX()
        .extent([[0, 0], [w, miniH]])
        .on("end", (event) => {
          if (!event.sourceEvent) return;
          if (!event.selection) {
            state.zoomRange3 = null;
            drawVis3Svg(player, allPlays);
            return;
          }
          const [x0, x1] = event.selection;
          const a = Math.max(1, Math.round(xMini.invert(x0)));
          const b = Math.min(allPlays.length, Math.max(a + 2, Math.round(xMini.invert(x1))));
          state.zoomRange3 = [a, b];
          drawVis3Svg(player, allPlays);
        });

      const brushNode = gMini.append("g").attr("class", "brush").call(brushX);
      if (state.zoomRange3) {
        brushNode.call(brushX.move, [xMini(range[0]), xMini(range[1])]);
      }
    }
  }

  // =========================================================================
  // INICIALIZAÇÃO E EVENTOS
  // =========================================================================
  function initExampleChips(containerId) {
    d3.select(`#${containerId}`)
      .selectAll("button.example-chip")
      .data(EXAMPLE_USERS)
      .join("button")
      .attr("type", "button")
      .attr("class", (d) => `example-chip ${d.isLoss ? "is-loss" : ""}`)
      .text((d) => d.tag)
      .on("click", (_e, d) => openPlayerProfile(d.u));
  }

  function wireEvents() {
    // Separadores principais
    d3.select("#tab-vis1").on("click", () => switchTab("vis1"));
    d3.select("#tab-vis2").on("click", () => switchTab("vis2"));
    d3.select("#tab-vis3").on("click", () => switchTab("vis3"));
    d3.select("#btn-go-vis2").on("click", () => switchTab("vis2"));
    d3.select("#btn-back-vis2").on("click", () => switchTab("vis2"));
    d3.select("#btn-active-player").on("click", () => switchTab("vis3"));

    // Modais
    d3.select("#btn-open-glossary").on("click", () => openModal("glossary"));
    d3.selectAll("[data-kpi]").on("click", function () {
      openModal(d3.select(this).attr("data-kpi"));
    });
    d3.select("#modal-close-x").on("click", closeModal);
    d3.select("#modal-close-btn").on("click", closeModal);
    d3.select("#info-modal").on("click", function (event) {
      if (event.target === this) closeModal();
    });

    // Toggle baleias na Vis 1
    d3.select("#btn-whale-all").on("click", () => {
      state.whaleMode = "all";
      d3.select("#btn-whale-all").classed("active", true);
      d3.select("#btn-whale-normal").classed("active", false);
      renderVis1();
    });
    d3.select("#btn-whale-normal").on("click", () => {
      state.whaleMode = "nowhale";
      d3.select("#btn-whale-all").classed("active", false);
      d3.select("#btn-whale-normal").classed("active", true);
      renderVis1();
    });

    // Controlos Vis 2
    d3.selectAll("[data-segment]").on("click", function () {
      state.segment = d3.select(this).attr("data-segment");
      state.brushSet = null;
      renderVis2();
    });
    d3.selectAll("[data-ymode]").on("click", function () {
      state.yMode = d3.select(this).attr("data-ymode");
      renderVis2();
    });
    d3.select("#chk-spread").on("change", function () {
      state.spreadLowN = this.checked;
      renderVis2();
    });
    d3.select("#btn-clear-binfilter").on("click", () => {
      state.binFilter = null;
      renderVis2();
    });
    d3.select("#btn-clear-vis2").on("click", () => {
      state.segment = "all";
      state.binFilter = null;
      state.brushSet = null;
      renderVis2();
    });

    // Pesquisa nas Vis 2 e Vis 3
    function triggerSearch(inputId) {
      const el = document.getElementById(inputId);
      if (!openPlayerProfile(el.value)) {
        el.setCustomValidity("Jogador não encontrado nos 4.149 nomes reais.");
        el.reportValidity();
        setTimeout(() => el.setCustomValidity(""), 1600);
      } else {
        el.value = "";
      }
    }

    d3.select("#btn-vis2-search-go").on("click", () => triggerSearch("vis2-search"));
    d3.select("#vis2-search").on("keydown", (e) => {
      if (e.key === "Enter") triggerSearch("vis2-search");
    });
    d3.select("#btn-vis3-search-go").on("click", () => triggerSearch("vis3-search"));
    d3.select("#vis3-search").on("keydown", (e) => {
      if (e.key === "Enter") triggerSearch("vis3-search");
    });

    d3.select("#btn-reset-zoom3").on("click", () => {
      state.zoomRange3 = null;
      renderVis3();
    });
  }

  function boot() {
    // Datalist global com todos os 4.149 jogadores reais
    d3.select("#player-names-datalist")
      .selectAll("option")
      .data(PLAYERS)
      .join("option")
      .attr("value", (d) => d.u);

    d3.select("#method-footer").html(
      `<strong>Nota metodológica e verdade dos dados (100% reais):</strong> amostra de `
      + `<strong>${fmtInt(S.totalBets)}</strong> apostas (${S.dateStart} a ${S.dateEnd}, ${S.uniqueDates} dias, `
      + `${fmtInt(S.totalRounds)} rondas únicas, ${fmtInt(S.totalPlayers)} jogadores) extraída de `
      + `<code>kaggle/bustabit.csv</code>. Registos sem saída (<code>NA</code>) contabilizados rigorosamente como derrota total (−Bet).`
    );

    initExampleChips("vis2-example-chips");
    initExampleChips("vis3-example-chips");
    populateVis1HeaderAndCards();
    wireEvents();
    renderVis1();
  }

  boot();
})();
