/* =============================================================================
 * Bustabit · The House Always Wins
 * data.js — CAMADA DE DADOS (Data Transformation)
 * -----------------------------------------------------------------------------
 * Implementa as duas primeiras etapas do modelo de referência de InfoVis
 * (Card, Mackinlay & Shneiderman, 1999):
 *      Dados brutos (CSV)  ->  Tabelas de dados (agregações e dados derivados)
 *
 * TODAS as métricas apresentadas na aplicação são calculadas aqui, a partir
 * do ficheiro data/bustabit.csv. Nenhum número é escrito "à mão" no interface:
 * os valores que aparecem no HTML são apenas placeholders substituídos no arranque.
 *
 * Fonte dos dados: "Gambling Behavior Dataset — Bustabit" (Kaggle).
 * Cada linha = uma aposta numa ronda de um jogo de colisão ("crash game").
 * ========================================================================== */

"use strict";

/* Estado global da aplicação. Preenchido por processBustabitData(). */
const DATA = {
  loaded: false,
  rows: [],             // apostas limpas e ordenadas cronologicamente
  hist: [],             // distribuição dos multiplicadores de crash
  daily: [],            // saldo coletivo acumulado, dia a dia
  players: [],          // uma linha por jogador (dados derivados)
  histories: {},        // username -> histórico ronda a ronda
  global: {},           // estatísticas globais
  risk: {},             // métricas que respondem à pergunta da persona
  smallBetReturns: [],  // distribuição empírica do retorno por bit (apostas pequenas)
  byVolume: []          // agregação por volume de jogos
};

/* ---------------------------------------------------------------------------
 * Constantes de análise (documentadas — são decisões de "data preparation")
 * ------------------------------------------------------------------------- */
const CFG = {
  /* Uma aposta é considerada "pequena" até este valor (bits).
     É o segmento que corresponde ao utilizador-tipo (mediana = 20 bits). */
  SMALL_BET_MAX: 1000,

  /* Uma aposta é considerada "baleia" (whale) acima deste valor.
     Usado para mostrar o efeito de distorção dos outliers nas médias. */
  WHALE_BET: 50000,

  /* Perfil de risco (atributo derivado, ordinal):
       Alto Risco : total apostado >= 100 000 bits OU >= 50 rondas OU aposta máx >= 50 000
       Ocasional  : total apostado <  10 000 bits E  < 10 rondas
       Moderado   : os restantes                                            */
  HIGH_RISK_TOTAL_BET: 100000,
  HIGH_RISK_GAMES: 50,
  HIGH_RISK_MAX_BET: 50000,
  CASUAL_TOTAL_BET: 10000,
  CASUAL_GAMES: 10,

  /* Nº mínimo de rondas para um jogador entrar nas estatísticas de
     "chegou a estar positivo / devolveu tudo" (evita conclusões com n=2). */
  MIN_ROUNDS_FOR_TRAJECTORY: 10
};

/* ---------------------------------------------------------------------------
 * Utilitários
 * ------------------------------------------------------------------------- */

/** Converte um valor do CSV em número; devolve `fallback` para NA/vazio/inválido. */
function cleanNum(val, fallback = 0) {
  if (val === undefined || val === null) return fallback;
  const str = String(val).trim();
  if (str === "" || str === "NA" || str === "null" || isNaN(Number(str))) return fallback;
  return Number(str);
}

/** Devolve null para valores em falta (NA), número caso contrário. */
function cleanNumOrNull(val) {
  if (val === undefined || val === null) return null;
  const str = String(val).trim();
  if (str === "" || str === "NA" || str === "null" || isNaN(Number(str))) return null;
  return Number(str);
}

/** Mediana de um array numérico (não mutável: recebe cópia ordenada). */
function median(sorted) {
  const n = sorted.length;
  if (!n) return 0;
  const mid = n >> 1;
  return n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Percentil (0-100) sobre um array JÁ ordenado. */
function percentileSorted(sorted, q) {
  const n = sorted.length;
  if (!n) return 0;
  const idx = Math.min(n - 1, Math.max(0, Math.floor((q / 100) * n)));
  return sorted[idx];
}

/**
 * Trata uma linha do CSV.
 *
 * DECISÃO DE LIMPEZA (documentada no site, secção "Os dados"):
 *   Quando CashedOut/Profit são "NA" o jogador NÃO retirou a tempo -> perdeu
 *   a aposta na totalidade. Em vez de descartar o registo (o que eliminaria
 *   todas as derrotas e falsearia a análise), atribui-se Profit = -Bet.
 *   Isto é o tratamento de "missing data" por valor sentinela informado pelo domínio.
 */
function parseRow(d) {
  if (!d || !d.Username || !d.Bet) return null;

  const bet = cleanNum(d.Bet, 0);
  if (!(bet > 0)) return null;

  const rawProfit = cleanNumOrNull(d.Profit);
  const profit = rawProfit === null ? -Math.abs(bet) : rawProfit;

  return {
    id: cleanNum(d.Id),
    gameId: cleanNum(d.GameID),
    username: String(d.Username).trim(),
    bet: bet,
    profit: profit,
    /* Nota: Profit é líquido e já inclui o Bonus da casa
       (verificado: Bet=4, CashedOut=1.33, Bonus=3 -> Profit=1.44). */
    bonus: cleanNum(d.Bonus, 0),
    cashedOut: cleanNumOrNull(d.CashedOut),
    bustedAt: cleanNum(d.BustedAt, 1),
    won: profit > 0,
    playDate: d.PlayDate ? String(d.PlayDate).split("T")[0] : null,
    playTs: d.PlayDate ? Date.parse(d.PlayDate) : NaN
  };
}

/* ---------------------------------------------------------------------------
 * Pipeline principal
 * ------------------------------------------------------------------------- */
function processBustabitData(rawRows) {
  const rows = rawRows.filter(Boolean);

  /* Cronologia: o CSV não vem ordenado. Ordena-se pelo timestamp da aposta
     (com o Id como desempate) para que as trajetórias acumulem corretamente. */
  rows.sort((a, b) => (a.playTs - b.playTs) || (a.id - b.id));
  DATA.rows = rows;

  const n = rows.length;

  /* --- 1. Distribuição dos multiplicadores de crash (BustedAt) ------------ */
  const bins = [
    { label: "≤ 1,00x", short: "instant", min: -Infinity, max: 1.0001, count: 0, instant: true, under2: true },
    { label: "1,00–2,00x", short: "<2x", min: 1.0001, max: 2, count: 0, instant: false, under2: true },
    { label: "2–5x", short: "2-5", min: 2, max: 5, count: 0, instant: false, under2: false },
    { label: "5–10x", short: "5-10", min: 5, max: 10, count: 0, instant: false, under2: false },
    { label: "10–100x", short: "10-100", min: 10, max: 100, count: 0, instant: false, under2: false },
    { label: "≥ 100x", short: "100+", min: 100, max: Infinity, count: 0, instant: false, under2: false }
  ];

  /* --- 2. Acumuladores globais ------------------------------------------- */
  let wagered = 0, profitSum = 0, wins = 0, pushes = 0, instantBusts = 0;
  let bustsGe10 = 0, bustsGe100 = 0, maxBust = 0;
  let smallWagered = 0, smallProfit = 0, smallN = 0;
  const betsArr = new Float64Array(n);
  const cashouts = [];
  const dailyMap = new Map();

  for (let i = 0; i < n; i++) {
    const r = rows[i];
    const b = bins.find(bin => r.bustedAt >= bin.min && r.bustedAt < bin.max);
    if (b) b.count++;

    wagered += r.bet;
    profitSum += r.profit;
    if (r.won) wins++;
    else if (r.profit === 0) pushes++;   // retirou exatamente a 1,00x: recuperou a aposta
    if (r.bustedAt <= 1.0001) instantBusts++;
    if (r.bustedAt >= 10) bustsGe10++;
    if (r.bustedAt >= 100) bustsGe100++;
    if (r.bustedAt > maxBust) maxBust = r.bustedAt;
    betsArr[i] = r.bet;
    if (r.cashedOut !== null) cashouts.push(r.cashedOut);

    if (r.bet <= CFG.SMALL_BET_MAX) {
      smallWagered += r.bet;
      smallProfit += r.profit;
      smallN++;
      DATA.smallBetReturns.push(r.profit / r.bet);
    }

    if (r.playDate) {
      const cur = dailyMap.get(r.playDate) || { all: 0, small: 0 };
      cur.all += r.profit;
      if (r.bet <= CFG.SMALL_BET_MAX) cur.small += r.profit;
      dailyMap.set(r.playDate, cur);
    }
  }

  /* Rondas cujo multiplicador rebentou antes de 2,00x (contagem limpa) */
  const bustUnder2Total = rows.reduce((a, r) => a + (r.bustedAt < 2 ? 1 : 0), 0);

  const sortedBets = Array.from(betsArr).sort((a, b) => a - b);
  cashouts.sort((a, b) => a - b);
  DATA.smallBetReturns.sort((a, b) => a - b);

  /* Quartis do valor apostado — suporta a leitura "mediana vs média" (assimetria). */
  DATA.betQuartiles = {
    min: sortedBets[0],
    q1: percentileSorted(sortedBets, 25),
    median: median(sortedBets),
    q3: percentileSorted(sortedBets, 75),
    p90: percentileSorted(sortedBets, 90),
    p99: percentileSorted(sortedBets, 99),
    max: sortedBets[n - 1] || 0,
    mean: n ? wagered / n : 0,
    /* IQR e limite superior de outliers (Tukey: Q3 + 1,5*IQR) */
    iqr: percentileSorted(sortedBets, 75) - percentileSorted(sortedBets, 25)
  };
  DATA.betQuartiles.upperFence = DATA.betQuartiles.q3 + 1.5 * DATA.betQuartiles.iqr;

  const retN = DATA.smallBetReturns.length;
  const retMean = retN ? DATA.smallBetReturns.reduce((a, b) => a + b, 0) / retN : 0;

  DATA.hist = bins.map(b => ({ ...b, pct: n ? (b.count / n) * 100 : 0 }));

  DATA.global = {
    totalRounds: n,
    totalPlayers: 0,                 // preenchido abaixo
    wagered: wagered,
    profit: profitSum,
    houseShareOfTurnover: wagered ? (-profitSum / wagered) * 100 : 0,
    /* Três desfechos possíveis por ronda (não dois):
         ganhou            -> Profit > 0
         recuperou a aposta -> Profit == 0 (retirou exatamente a 1,00x)
         perdeu tudo       -> Profit < 0 (não retirou a tempo)               */
    winRateBets: n ? (wins / n) * 100 : 0,
    pushRateBets: n ? (pushes / n) * 100 : 0,
    lossRateBets: n ? ((n - wins - pushes) / n) * 100 : 0,
    winCountBets: wins,
    pushCountBets: pushes,
    lossCountBets: n - wins - pushes,
    bustUnder2Pct: n ? (bustUnder2Total / n) * 100 : 0,
    instantBustPct: n ? (instantBusts / n) * 100 : 0,
    instantBustCount: instantBusts,
    bustGe10Pct: n ? (bustsGe10 / n) * 100 : 0,
    bustGe100Pct: n ? (bustsGe100 / n) * 100 : 0,
    maxBust: maxBust,
    betMean: n ? wagered / n : 0,
    betMedian: median(sortedBets),
    betP90: percentileSorted(sortedBets, 90),
    betP99: percentileSorted(sortedBets, 99),
    betMax: sortedBets[n - 1] || 0,
    cashoutMedian: median(cashouts),
    cashoutMean: cashouts.length ? cashouts.reduce((a, b) => a + b, 0) / cashouts.length : 0,
    cashoutUnder2Pct: cashouts.length ? 100 * cashouts.filter(c => c < 2).length / cashouts.length : 0,
    /* Retorno para o segmento do utilizador-tipo (apostas <= 1000 bits):
       - por ronda (cada aposta conta o mesmo) -> usado na simulação
       - ponderado pelo volume (house edge "clássica")                     */
    smallBetsN: smallN,
    smallEvPerRound: retMean * 100,
    smallEvTurnover: smallWagered ? (smallProfit / smallWagered) * 100 : 0,
    smallWagered: smallWagered,
    smallProfit: smallProfit,
    dateMin: null,
    dateMax: null,
    days: dailyMap.size
  };

  /* Série temporal do saldo coletivo */
  /* Duas séries acumuladas, para tornar visível o efeito de distorção das baleias:
       all   -> todas as 50 000 apostas (sobe, puxada por 493 apostas > 50 000 bits)
       small -> apenas apostas <= 1 000 bits, o segmento do utilizador-tipo (desce) */
  const sortedDates = Array.from(dailyMap.keys()).sort();
  let accAll = 0, accSmall = 0;
  DATA.daily = sortedDates.map(date => {
    const d = dailyMap.get(date);
    accAll += d.all; accSmall += d.small;
    return { date, cum: accAll, cumSmall: accSmall, day: d.all, daySmall: d.small };
  });
  if (sortedDates.length) {
    DATA.global.dateMin = sortedDates[0];
    DATA.global.dateMax = sortedDates[sortedDates.length - 1];
  }

  /* --- 3. Agregação por jogador + atributos derivados --------------------- */
  const byUser = new Map();
  for (const r of rows) {
    let u = byUser.get(r.username);
    if (!u) {
      u = { username: r.username, bets: [], games: 0, wagered: 0, balance: 0, wins: 0, maxBet: 0 };
      byUser.set(r.username, u);
    }
    u.bets.push(r);
    u.games++;
    u.wagered += r.bet;
    u.balance += r.profit;
    if (r.won) u.wins++;
    if (r.bet > u.maxBet) u.maxBet = r.bet;
  }

  /* Métricas globais de "perseguição de perdas" (loss chasing).
     Usa-se o RÁCIO aposta_seguinte/aposta_anterior e reportam-se medianas e
     proporções, porque a média é destruída por outliers (1 bit -> 1000 bits). */
  let chaseAfterLoss = [], chaseAfterWin = [];

  DATA.players = Array.from(byUser.values(), u => {
    const list = u.bets;
    const betVals = list.map(b => b.bet).sort((a, b) => a - b);
    const medBet = median(betVals);

    /* Trajetória do saldo: pico, fundo, e se chegou a estar positivo */
    let cum = 0, peak = 0, trough = 0, everPositive = false;
    for (const b of list) {
      cum += b.profit;
      if (cum > peak) peak = cum;
      if (cum < trough) trough = cum;
      if (cum > 0) everPositive = true;
    }

    /* Perseguição de perdas individual (rácios, robustos) */
    const ratiosAfterLoss = [];
    for (let i = 0; i < list.length - 1; i++) {
      const cur = list[i], nxt = list[i + 1];
      if (cur.bet <= 0) continue;
      const ratio = nxt.bet / cur.bet;
      if (cur.profit < 0) { ratiosAfterLoss.push(ratio); chaseAfterLoss.push(ratio); }
      else { chaseAfterWin.push(ratio); }
    }
    ratiosAfterLoss.sort((a, b) => a - b);

    /* Multiplicador médio a que o jogador retira (só rondas ganhas) */
    const coVals = list.filter(b => b.cashedOut !== null).map(b => b.cashedOut);
    const avgCashout = coVals.length ? coVals.reduce((a, b) => a + b, 0) / coVals.length : 0;

    let multGroup = "sem retirada";
    if (avgCashout >= 5) multGroup = "5x+";
    else if (avgCashout >= 2) multGroup = "2x - 5x";
    else if (coVals.length) multGroup = "< 2x";

    /* Perfil de risco (atributo derivado ordinal) */
    let type = "Moderado";
    if (u.wagered >= CFG.HIGH_RISK_TOTAL_BET || u.games >= CFG.HIGH_RISK_GAMES || u.maxBet >= CFG.HIGH_RISK_MAX_BET) {
      type = "Alto Risco";
    } else if (u.wagered < CFG.CASUAL_TOTAL_BET && u.games < CFG.CASUAL_GAMES) {
      type = "Ocasional";
    }

    return {
      username: u.username,
      games: u.games,
      wagered: u.wagered,
      balance: u.balance,
      wins: u.wins,
      losses: u.games - u.wins,
      winRate: (u.wins / u.games) * 100,
      betMean: u.wagered / u.games,
      betMedian: medBet,
      maxBet: u.maxBet,
      /* "Escalada": quantas vezes a maior aposta excede a aposta típica.
         É o indicador de risco mais robusto deste dataset. */
      escalation: medBet > 0 ? u.maxBet / medBet : 0,
      avgCashout: avgCashout,
      multGroup: multGroup,
      type: type,
      /* Perseguição de perdas: mediana do rácio e % de vezes que duplica */
      chaseMedian: ratiosAfterLoss.length ? median(ratiosAfterLoss) : 1,
      chaseUpPct: ratiosAfterLoss.length ? 100 * ratiosAfterLoss.filter(x => x > 1).length / ratiosAfterLoss.length : 0,
      chaseDoublePct: ratiosAfterLoss.length ? 100 * ratiosAfterLoss.filter(x => x >= 2).length / ratiosAfterLoss.length : 0,
      chaseN: ratiosAfterLoss.length,
      /* Trajetória */
      peak: peak,
      trough: trough,
      everPositive: everPositive,
      /* "Giveback": que fração do melhor saldo positivo acabou por devolver */
      givebackPct: peak > 0 ? ((peak - u.balance) / peak) * 100 : null,
      evPerBitPct: u.wagered > 0 ? (u.balance / u.wagered) * 100 : 0
    };
  });

  DATA.global.totalPlayers = DATA.players.length;

  /* Estatísticas globais de loss chasing */
  chaseAfterLoss.sort((a, b) => a - b);
  chaseAfterWin.sort((a, b) => a - b);
  const pctUp = arr => arr.length ? 100 * arr.filter(x => x > 1).length / arr.length : 0;
  const pctDouble = arr => arr.length ? 100 * arr.filter(x => x >= 2).length / arr.length : 0;
  DATA.global.chasing = {
    afterLossN: chaseAfterLoss.length,
    afterWinN: chaseAfterWin.length,
    upAfterLossPct: pctUp(chaseAfterLoss),
    upAfterWinPct: pctUp(chaseAfterWin),
    doubleAfterLossPct: pctDouble(chaseAfterLoss),
    doubleAfterWinPct: pctDouble(chaseAfterWin),
    medianAfterLoss: chaseAfterLoss.length ? median(chaseAfterLoss) : 1,
    medianAfterWin: chaseAfterWin.length ? median(chaseAfterWin) : 1
  };

  /* --- 4. Métricas que respondem à pergunta da persona --------------------
   * "Vai perder tudo ou vai ganhar alguma coisa?"                          */
  const traj = DATA.players.filter(p => p.games >= CFG.MIN_ROUNDS_FOR_TRAJECTORY);
  const everPos = traj.filter(p => p.everPositive);
  const gaveBack = everPos.filter(p => p.balance <= 0);
  const givebacks = everPos.filter(p => p.givebackPct !== null).map(p => p.givebackPct).sort((a, b) => a - b);
  const trajBalances = traj.map(p => p.balance).sort((a, b) => a - b);

  DATA.risk = {
    trajN: traj.length,
    everPositiveN: everPos.length,
    everPositivePct: traj.length ? 100 * everPos.length / traj.length : 0,
    gaveBackN: gaveBack.length,
    gaveBackPctOfWinners: everPos.length ? 100 * gaveBack.length / everPos.length : 0,
    gaveBackPctOfAll: traj.length ? 100 * gaveBack.length / traj.length : 0,
    medianGiveback: givebacks.length ? median(givebacks) : 0,
    trajAtLossPct: traj.length ? 100 * trajBalances.filter(b => b < 0).length / traj.length : 0,
    trajMedianBalance: median(trajBalances),
    minRounds: CFG.MIN_ROUNDS_FOR_TRAJECTORY
  };

  /* Todos os jogadores: quantos acabam no prejuízo / mediana do saldo */
  const allBal = DATA.players.map(p => p.balance).sort((a, b) => a - b);
  DATA.global.playersAtLossPct = 100 * allBal.filter(b => b < 0).length / allBal.length;
  DATA.global.playerBalanceMedian = median(allBal);
  DATA.global.playerBalanceMean = allBal.reduce((a, b) => a + b, 0) / allBal.length;

  /* Segmento "utilizador regular" (sem baleias): a métrica honesta */
  const regular = DATA.players.filter(p => p.maxBet <= CFG.WHALE_BET);
  const regBal = regular.map(p => p.balance);
  const regWag = regular.reduce((a, p) => a + p.wagered, 0);
  DATA.global.regular = {
    n: regular.length,
    atLossPct: regular.length ? 100 * regBal.filter(b => b < 0).length / regular.length : 0,
    totalBalance: regBal.reduce((a, b) => a + b, 0),
    medianBalance: median(regBal.slice().sort((a, b) => a - b)),
    meanBalance: regular.length ? regBal.reduce((a, b) => a + b, 0) / regular.length : 0,
    wagered: regWag,
    evPerBitPct: regWag ? 100 * regBal.reduce((a, b) => a + b, 0) / regWag : 0
  };

  /* --- 5. Agregação por volume de jogos ---------------------------------- */
  const buckets = [[1, 1], [2, 5], [6, 10], [11, 25], [26, 50], [51, 100], [101, 300]];
  DATA.byVolume = buckets.map(([lo, hi]) => {
    const g = DATA.players.filter(p => p.games >= lo && p.games <= hi);
    if (!g.length) return null;
    const bal = g.map(p => p.balance).sort((a, b) => a - b);
    const wag = g.reduce((a, p) => a + p.wagered, 0);
    return {
      lo, hi,
      label: lo === hi ? `${lo} ronda` : `${lo}–${hi} rondas`,
      n: g.length,
      atLossPct: 100 * bal.filter(b => b < 0).length / bal.length,
      totalBalance: bal.reduce((a, b) => a + b, 0),
      medianBalance: median(bal),
      wagered: wag,
      evPerBitPct: wag ? 100 * bal.reduce((a, b) => a + b, 0) / wag : 0
    };
  }).filter(Boolean);

  /* --- 6. Histórico ronda a ronda (para o Raio-X do jogador) -------------- */
  DATA.histories = {};
  for (const u of byUser.values()) {
    let cum = 0;
    DATA.histories[u.username] = u.bets.map((b, i) => {
      cum += b.profit;
      return {
        idx: i + 1,
        bet: b.bet,
        profit: b.profit,
        won: b.won,
        cum: cum,
        bustedAt: b.bustedAt,
        cashedOut: b.cashedOut,
        date: b.playDate
      };
    });
  }

  DATA.loaded = true;
  return DATA;
}

/* ---------------------------------------------------------------------------
 * Carregamento
 * ------------------------------------------------------------------------- */
function loadData(onDone, onError) {
  d3.csv("data/bustabit.csv", parseRow)
    .then(rows => {
      processBustabitData(rows);
      if (onDone) onDone(DATA);
    })
    .catch(err => {
      console.error("[Bustabit] Falha ao carregar o CSV:", err);
      if (onError) onError(err);
    });
}
