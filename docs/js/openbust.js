let DATA = {
  periodsRaw: {
    all: {
      bins: [],
      dailyWithWhales: [],
      dailyWithoutWhales: []
    }
  },
  playersRaw: [],
  gameHistories: {},
  globalStats: {},
  bustedAtArray: []
};

const WHALE_THRESHOLD = 50000;

const MIRROR_BINS = [
  { id: 0, label: "≤ 1,00×", sub: "Instantâneo", under2: true, instant: true, test: v => v <= 1.0 },
  { id: 1, label: "1,01–1,20×", sub: "Muito baixo", under2: true, instant: false, test: v => v > 1.0 && v < 1.2 },
  { id: 2, label: "1,20–1,50×", sub: "Baixo", under2: true, instant: false, test: v => v >= 1.2 && v < 1.5 },
  { id: 3, label: "1,50–2,00×", sub: "Abaixo de 2×", under2: true, instant: false, test: v => v >= 1.5 && v < 2.0 },
  { id: 4, label: "2,00–3,00×", sub: "Moderado", under2: false, instant: false, test: v => v >= 2.0 && v < 3.0 },
  { id: 5, label: "3,00–5,00×", sub: "Alto", under2: false, instant: false, test: v => v >= 3.0 && v < 5.0 },
  { id: 6, label: "5,00–10,00×", sub: "Muito alto", under2: false, instant: false, test: v => v >= 5.0 && v < 10.0 },
  { id: 7, label: "10,00×+", sub: "Extremo", under2: false, instant: false, test: v => v >= 10.0 }
];

function getBinIndex(val) {
  for (let i = 0; i < MIRROR_BINS.length; i++) {
    if (MIRROR_BINS[i].test(val)) return i;
  }
  return MIRROR_BINS.length - 1;
}

function deterministicJitter(username, n) {
  if (n >= 10) return 0;
  let h = 2166136261;
  for (let i = 0; i < username.length; i++) {
    h ^= username.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let frac = (h >>> 0) / 4294967295;
  return (frac * 2 - 1) * 1.25;
}

function calcMedian(arr) {
  if (!arr.length) return null;
  let sorted = [...arr].sort((a, b) => a - b);
  let mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function cleanNum(val, fallback = 0) {
  if (val === undefined || val === null) return fallback;
  let str = String(val).trim();
  if (str === "" || str === "NA" || str === "null" || isNaN(Number(str))) {
    return fallback;
  }
  return Number(str);
}

function parseRow(d) {
  if (!d.Username || !d.Bet) return null;

  let bet = cleanNum(d.Bet, 0);
  let rawProfit = d.Profit ? String(d.Profit).trim() : "NA";
  let rawCashedOut = d.CashedOut ? String(d.CashedOut).trim() : "NA";

  let cashedOut = (rawCashedOut === "NA" || rawCashedOut === "" || isNaN(Number(rawCashedOut)))
    ? null
    : Number(rawCashedOut);

  let profit;
  if (rawProfit === "NA" || rawProfit === "" || isNaN(Number(rawProfit))) {
    profit = -Math.abs(bet);
  } else {
    profit = Number(rawProfit);
  }

  let bustedAt = cleanNum(d.BustedAt, 1);
  let fullDate = d.PlayDate ? String(d.PlayDate).trim() : "";
  let playDate = null;
  if (fullDate) {
    playDate = fullDate.includes("T") ? fullDate.split("T")[0] : fullDate.split(" ")[0];
  }

  return {
    id: cleanNum(d.Id),
    gameId: cleanNum(d.GameID),
    username: String(d.Username).trim(),
    bet: bet,
    profit: profit,
    cashedOut: cashedOut,
    bustedAt: bustedAt,
    playDate: playDate,
    fullDate: fullDate
  };
}

function processBustabitData(rows) {
  rows.sort((a, b) => (a.fullDate < b.fullDate ? -1 : a.fullDate > b.fullDate ? 1 : a.id - b.id));

  let roundsMap = new Map();
  let coAll = [];
  let coNoWhale = [];
  let winRois = [];
  let datesSet = new Set();

  let totalBets = rows.length;
  let totalBetSum = 0;
  let totalProfitSum = 0;
  let nonWhalesProfit = 0;
  let whaleBets = 0;
  let whaleBetSum = 0;
  let commonBetSum = 0;
  let commonBetVals = [];
  let winsCount = 0;
  let lossesCount = 0;

  let dailyMapWithWhales = {};
  let dailyMapWithoutWhales = {};
  let playerMap = {};

  rows.forEach(r => {
    roundsMap.set(r.gameId, r.bustedAt);
    if (r.playDate) datesSet.add(r.playDate);

    totalBetSum += r.bet;
    totalProfitSum += r.profit;

    if (r.bet > WHALE_THRESHOLD) {
      whaleBets++;
      whaleBetSum += r.bet;
    } else {
      nonWhalesProfit += r.profit;
      commonBetSum += r.bet;
      commonBetVals.push(r.bet);
    }

    if (r.cashedOut !== null) {
      winsCount++;
      coAll.push(r.cashedOut);
      if (r.bet > 0) winRois.push((r.profit / r.bet) * 100);
      if (r.bet <= WHALE_THRESHOLD) coNoWhale.push(r.cashedOut);
    } else {
      lossesCount++;
    }

    if (r.playDate) {
      dailyMapWithWhales[r.playDate] = (dailyMapWithWhales[r.playDate] || 0) + r.profit;
      if (r.bet <= WHALE_THRESHOLD) {
        dailyMapWithoutWhales[r.playDate] = (dailyMapWithoutWhales[r.playDate] || 0) + r.profit;
      }
    }

    if (!playerMap[r.username]) {
      playerMap[r.username] = {
        username: r.username,
        games: 0,
        totalBet: 0,
        balance: 0,
        wins: 0,
        losses: 0,
        minBet: Infinity,
        maxBet: 0,
        cashedOutList: [],
        bets: []
      };
    }

    let p = playerMap[r.username];
    p.games += 1;
    p.totalBet += r.bet;
    p.balance += r.profit;
    if (r.cashedOut !== null) {
      p.wins += 1;
      p.cashedOutList.push(r.cashedOut);
    } else {
      p.losses += 1;
    }
    if (r.bet < p.minBet) p.minBet = r.bet;
    if (r.bet > p.maxBet) p.maxBet = r.bet;
    p.bets.push(r);
  });

  // Estatísticas ao nível da ronda única (42.152 rondas)
  let buVals = Array.from(roundsMap.values());
  DATA.bustedAtArray = buVals;
  let totalRounds = buVals.length;
  let zeroBustRounds = 0;
  let oneBustRounds = 0;
  let instantBustRounds = 0;
  let under2BustRounds = 0;

  buVals.forEach(v => {
    if (v === 0) zeroBustRounds++;
    if (v === 1) oneBustRounds++;
    if (v <= 1.0) instantBustRounds++;
    if (v < 2.0) under2BustRounds++;
  });

  // 8 Intervalos Espelhados (CashedOut vs BustedAt)
  let binsOut = MIRROR_BINS.map(b => {
    let coAllCount = 0;
    let coNoWhaleCount = 0;
    let buCount = 0;
    for (let i = 0; i < coAll.length; i++) if (b.test(coAll[i])) coAllCount++;
    for (let i = 0; i < coNoWhale.length; i++) if (b.test(coNoWhale[i])) coNoWhaleCount++;
    for (let i = 0; i < buVals.length; i++) if (b.test(buVals[i])) buCount++;

    return {
      id: b.id,
      label: b.label,
      sub: b.sub,
      under2: b.under2,
      instant: b.instant,
      coAllCount,
      coAllPct: coAll.length ? (coAllCount / coAll.length) * 100 : 0,
      coNoWhaleCount,
      coNoWhalePct: coNoWhale.length ? (coNoWhaleCount / coNoWhale.length) * 100 : 0,
      buCount,
      buPct: totalRounds ? (buCount / totalRounds) * 100 : 0
    };
  });
  DATA.periodsRaw.all.bins = binsOut;

  // Séries temporais diárias
  let sortedDates = Object.keys(dailyMapWithWhales).sort();
  let accWith = 0;
  let accWithout = 0;
  DATA.periodsRaw.all.dailyWithWhales = sortedDates.map(date => {
    accWith += dailyMapWithWhales[date] || 0;
    return { date, cum: accWith };
  });
  DATA.periodsRaw.all.dailyWithoutWhales = sortedDates.map(date => {
    accWithout += dailyMapWithoutWhales[date] || 0;
    return { date, cum: accWithout };
  });

  // Agregação por Jogador + Loss Chasing global
  let globalAfterLossUp = 0;
  let globalAfterLossTotal = 0;
  let globalAfterWinUp = 0;
  let globalAfterWinTotal = 0;

  let allPlayers = Object.values(playerMap).map(p => {
    let betVals = p.bets.map(b => b.bet).sort((a, b) => a - b);
    let medianBet = calcMedian(betVals) || 1;
    let escalation = medianBet > 0 ? p.maxBet / medianBet : 1;

    let cum = 0, peak = 0, trough = 0, everPositive = false;
    for (let b of p.bets) {
      cum += b.profit;
      if (cum > peak) peak = cum;
      if (cum < trough) trough = cum;
      if (cum > 0) everPositive = true;
    }
    let givebackPct = peak > 0 ? ((peak - p.balance) / peak) * 100 : 0;

    let chases = [];
    let chaseCount = 0;
    let upLoss = 0;
    let totLoss = 0;

    for (let i = 0; i < p.bets.length - 1; i++) {
      let curr = p.bets[i];
      let nxt = p.bets[i + 1];
      let currWon = curr.cashedOut !== null;
      if (!currWon) {
        totLoss++;
        globalAfterLossTotal++;
        if (nxt.bet > curr.bet) {
          upLoss++;
          globalAfterLossUp++;
        }
        if (curr.bet > 0) {
          let diffPct = ((nxt.bet - curr.bet) / curr.bet) * 100;
          chases.push(diffPct);
          if (diffPct >= 50) chaseCount++;
        }
      } else {
        globalAfterWinTotal++;
        if (nxt.bet > curr.bet) globalAfterWinUp++;
      }
    }
    let avgChase = chases.length > 0 ? chases.reduce((a, b) => a + b, 0) / chases.length : 0;

    let avgCashout = p.cashedOutList.length > 0
      ? p.cashedOutList.reduce((a, b) => a + b, 0) / p.cashedOutList.length
      : 1.5;

    let medCo = calcMedian(p.cashedOutList);
    let medCoBin = medCo !== null ? getBinIndex(medCo) : -1;

    let multGroup = "< 2x";
    if (avgCashout >= 5.0) multGroup = "5x+";
    else if (avgCashout >= 2.0) multGroup = "2x - 5x";

    let type = "Moderado";
    if (p.totalBet >= 100000 || p.games > 50 || p.maxBet >= 50000) {
      type = "Alto Risco";
    } else if (p.totalBet < 10000 && p.games < 10) {
      type = "Ocasional";
    }

    let riskScore = 0;
    if (p.balance < -100000) riskScore += 3;
    else if (p.balance < -10000) riskScore += 2;
    else if (p.balance < 0) riskScore += 1;

    if (avgChase > 80) riskScore += 3;
    else if (avgChase > 30) riskScore += 1;

    if (p.games >= 50) riskScore += 2;
    else if (p.games >= 20) riskScore += 1;

    if (p.maxBet >= 100000) riskScore += 2;

    let riskLevel = "BAIXO";
    if (riskScore >= 6) riskLevel = "CRÍTICO";
    else if (riskScore >= 4) riskLevel = "ELEVADO";
    else if (riskScore >= 2) riskLevel = "MODERADO";

    let winRate = p.games > 0 ? (p.wins / p.games) * 100 : 0;
    let wrPlot = Math.max(-1.25, Math.min(101.25, winRate + deterministicJitter(p.username, p.games)));
    let roi = p.totalBet > 0 ? (p.balance / p.totalBet) * 100 : 0;
    let lcRate = totLoss > 0 ? (upLoss / totLoss) * 100 : 0;

    return {
      username: p.username,
      games: p.games,
      totalBet: p.totalBet,
      avgBet: p.games > 0 ? p.totalBet / p.games : 0,
      medianBet: medianBet,
      minBet: p.minBet === Infinity ? 0 : p.minBet,
      maxBet: p.maxBet,
      escalation: escalation,
      balance: p.balance,
      roi: roi,
      peak: peak,
      trough: trough,
      everPositive: everPositive,
      givebackPct: givebackPct,
      wins: p.wins,
      losses: p.losses,
      winRate: winRate,
      wrPlot: wrPlot,
      avgCashout: avgCashout,
      medCo: medCo,
      medCoBin: medCoBin,
      multGroup: multGroup,
      type: type,
      riskLevel: riskLevel,
      riskScore: riskScore,
      chasePct: avgChase,
      chaseCount: chaseCount,
      upLoss: upLoss,
      totLoss: totLoss,
      lcRate: lcRate,
      hasWhale: p.maxBet > WHALE_THRESHOLD,
      isFalseSafety: winRate >= 50 && p.balance < 0,
      isLossChaser: totLoss >= 3 && lcRate >= 50,
      isTilt: p.games >= 5 && escalation >= 5,
      isGiveback: everPositive && p.balance < 0,
      isUltraSafe: medCo !== null && medCo < 1.3
    };
  });

  allPlayers.sort((a, b) => (b.games - a.games) || (Math.abs(b.balance) - Math.abs(a.balance)));
  DATA.playersRaw = allPlayers;

  let totalPlayers = allPlayers.length;
  let losingPlayers = allPlayers.filter(p => p.balance < 0).length;
  let winningPlayers = allPlayers.filter(p => p.balance > 0).length;
  let neutralPlayers = allPlayers.filter(p => p.balance === 0).length;
  let regularPlayers = allPlayers.filter(p => p.games >= 20);
  let regularLosingPct = regularPlayers.length > 0
    ? (regularPlayers.filter(p => p.balance < 0).length / regularPlayers.length) * 100
    : 0;
  let trapPlayersCount = allPlayers.filter(p => p.games >= 20 && p.winRate >= 50 && p.balance < 0).length;
  let active50Count = allPlayers.filter(p => p.games >= 20 && p.winRate >= 50).length;

  let sortedLosers = [...allPlayers].sort((a, b) => a.balance - b.balance);
  let sortedWinners = [...allPlayers].sort((a, b) => b.balance - a.balance);
  let medianPlayerBalance = calcMedian(allPlayers.map(p => p.balance)) || 0;
  let withoutTopOutlier = allPlayers.filter(p => p.balance < 2000000);
  let noTopOutlierMean = withoutTopOutlier.length
    ? withoutTopOutlier.reduce((s, p) => s + p.balance, 0) / withoutTopOutlier.length
    : 0;

  let medCashout = calcMedian(coAll) || 1.2;
  let medWinRoi = calcMedian(winRois) || 20;
  let under150CashoutPct = coAll.length ? (coAll.filter(v => v < 1.5).length / coAll.length) * 100 : 0;
  let commonMedianBet = calcMedian(commonBetVals) || 0;
  let whalePlayersCount = allPlayers.filter(p => p.hasWhale).length;

  DATA.globalStats = {
    totalBets,
    totalRounds,
    totalPlayers,
    wins: winsCount,
    losses: lossesCount,
    totalBet: totalBetSum,
    totalProfit: totalProfitSum,
    nonWhalesProfit,
    whaleBets,
    whalePlayersCount,
    whaleBetSum,
    whaleVolumePct: totalBetSum ? (whaleBetSum / totalBetSum) * 100 : 0,
    whaleAvgBet: whaleBets ? whaleBetSum / whaleBets : 0,
    commonAvgBet: (totalBets - whaleBets) ? commonBetSum / (totalBets - whaleBets) : 0,
    commonMedianBet,
    noWhaleBets: totalBets - whaleBets,
    whalePct: totalBets ? (whaleBets / totalBets) * 100 : 0,
    winRate: totalBets ? (winsCount / totalBets) * 100 : 0,
    lossRate: totalBets ? (lossesCount / totalBets) * 100 : 0,
    medCashout,
    medWinRoi,
    under150CashoutPct,
    bustsUnder2Pct: totalRounds ? (under2BustRounds / totalRounds) * 100 : 0,
    under2BustRounds,
    instantBustRounds,
    instantBustPct: totalRounds ? (instantBustRounds / totalRounds) * 100 : 0,
    zeroBustRounds,
    oneBustRounds,
    losingPlayers,
    winningPlayers,
    neutralPlayers,
    losingPlayersPct: totalPlayers ? (losingPlayers / totalPlayers) * 100 : 0,
    winningPlayersPct: totalPlayers ? (winningPlayers / totalPlayers) * 100 : 0,
    regularPlayersCount: regularPlayers.length,
    regularLosingPct,
    trapPlayersCount,
    active50Count,
    medianPlayerBalance,
    noTopOutlierMean,
    globalAfterLossUp,
    globalAfterLossTotal,
    globalAfterLossPct: globalAfterLossTotal ? (globalAfterLossUp / globalAfterLossTotal) * 100 : 0,
    globalAfterWinPct: globalAfterWinTotal ? (globalAfterWinUp / globalAfterWinTotal) * 100 : 0,
    dateStart: sortedDates[0] || "2016-10-31",
    dateEnd: sortedDates[sortedDates.length - 1] || "2016-12-10",
    uniqueDates: datesSet.size,
    topLoser: sortedLosers[0] || null,
    topWinner: sortedWinners[0] || null
  };

  // Histórico cronológico jogo a jogo por jogador
  DATA.gameHistories = {};
  Object.keys(playerMap).forEach(username => {
    let pGames = playerMap[username].bets;
    let cumBalance = 0;
    DATA.gameHistories[username] = pGames.map((g, i) => {
      cumBalance += g.profit;
      let prevGame = i > 0 ? pGames[i - 1] : null;
      let prevWon = prevGame ? prevGame.cashedOut !== null : true;
      let isChase = false;
      let chaseMultiplier = 1;
      let risePct = 0;

      if (prevGame && !prevWon && g.bet > prevGame.bet) {
        isChase = true;
        chaseMultiplier = prevGame.bet > 0 ? g.bet / prevGame.bet : 1;
        risePct = prevGame.bet > 0 ? ((g.bet - prevGame.bet) / prevGame.bet) * 100 : 0;
      }

      return {
        idx: i + 1,
        gameId: g.gameId,
        bet: g.bet,
        profit: g.profit,
        won: g.cashedOut !== null,
        cum: cumBalance,
        bustedAt: g.bustedAt,
        cashedOut: g.cashedOut,
        date: g.playDate,
        shortDate: g.fullDate ? g.fullDate.slice(0, 16).replace("T", " ") : (g.playDate || ""),
        isChase,
        chaseMultiplier,
        risePct
      };
    });
  });

  if (typeof initUI === "function") {
    initUI();
  }
}

function loadCsvData() {
  d3.csv("bustabit.csv", parseRow).then(rows => {
    processBustabitData(rows);
  }).catch(() => {
    d3.csv("../bustabit.csv", parseRow).then(rows => {
      processBustabitData(rows);
    }).catch(err => {
      console.error("Erro ao carregar o CSV bustabit.csv:", err);
      const banner = document.getElementById("load-error-banner");
      if (banner) banner.style.display = "flex";
    });
  });
}

window.addEventListener("DOMContentLoaded", function() {
  loadCsvData();
});
