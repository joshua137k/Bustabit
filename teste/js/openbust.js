let DATA = {
  periodsRaw: {
    all: {
      hist: [],
      dailyWithWhales: [],
      dailyWithoutWhales: []
    }
  },
  playersRaw: [],
  gameHistories: {},
  globalStats: {},
  bustedAtArray: []
};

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
  
  let profit;
  if (rawProfit === "NA" || rawProfit === "" || isNaN(Number(rawProfit))) {
    profit = -Math.abs(bet);
  } else {
    profit = Number(rawProfit);
  }

  let rawCashedOut = d.CashedOut ? String(d.CashedOut).trim() : "NA";
  let cashedOut = (rawCashedOut === "NA" || rawCashedOut === "" || isNaN(Number(rawCashedOut))) 
    ? null 
    : Number(rawCashedOut);

  let bustedAt = cleanNum(d.BustedAt, 1);
  let playDate = null;
  if (d.PlayDate && typeof d.PlayDate === "string") {
    playDate = d.PlayDate.includes("T") ? d.PlayDate.split("T")[0] : d.PlayDate.split(" ")[0];
  }

  return {
    id: cleanNum(d.Id),
    gameId: cleanNum(d.GameID),
    username: String(d.Username).trim(),
    bet: bet,
    profit: profit,
    cashedOut: cashedOut,
    bustedAt: bustedAt,
    playDate: playDate
  };
}

function processBustabitData(rows) {
  rows.sort((a, b) => a.id - b.id);

  let bins = [
    { label: "1.00x Instantâneo", min: 1.0, max: 1.01, under2: true, instant: true, count: 0 },
    { label: "1.01x - 1.99x", min: 1.01, max: 2.0, under2: true, instant: false, count: 0 },
    { label: "2.00x - 4.99x", min: 2.0, max: 5.0, under2: false, instant: false, count: 0 },
    { label: "5.00x - 9.99x", min: 5.0, max: 10.0, under2: false, instant: false, count: 0 },
    { label: "10.00x - 49.99x", min: 10.0, max: 50.0, under2: false, instant: false, count: 0 },
    { label: "50.00x+", min: 50.0, max: Infinity, under2: false, instant: false, count: 0 }
  ];

  let totalRounds = rows.length;
  let totalBetSum = 0;
  let totalProfitSum = 0;
  let winsCount = 0;
  let lossesCount = 0;
  let nonWhalesProfit = 0;
  let bustsUnder2Count = 0;
  let instantBustsCount = 0;
  let bustedAtValues = [];

  rows.forEach(r => {
    bustedAtValues.push(r.bustedAt);

    if (r.bustedAt <= 1.01) {
      bins[0].count++;
      instantBustsCount++;
    } else if (r.bustedAt < 2.0) {
      bins[1].count++;
    } else if (r.bustedAt < 5.0) {
      bins[2].count++;
    } else if (r.bustedAt < 10.0) {
      bins[3].count++;
    } else if (r.bustedAt < 50.0) {
      bins[4].count++;
    } else {
      bins[5].count++;
    }

    totalBetSum += r.bet;
    totalProfitSum += r.profit;
    if (r.profit > 0) winsCount++;
    else lossesCount++;

    if (r.bet <= 50000) {
      nonWhalesProfit += r.profit;
    }

    if (r.bustedAt < 2.0) {
      bustsUnder2Count++;
    }
  });

  DATA.bustedAtArray = bustedAtValues;

  DATA.periodsRaw.all.hist = bins.map(b => ({
    ...b,
    pct: totalRounds > 0 ? (b.count / totalRounds) * 100 : 0
  }));

  // Séries temporais: com baleias vs sem baleias (≤ 50.000 bits)
  let dailyMapWithWhales = {};
  let dailyMapWithoutWhales = {};

  rows.forEach(r => {
    if (!r.playDate) return;
    dailyMapWithWhales[r.playDate] = (dailyMapWithWhales[r.playDate] || 0) + r.profit;
    if (r.bet <= 50000) {
      dailyMapWithoutWhales[r.playDate] = (dailyMapWithoutWhales[r.playDate] || 0) + r.profit;
    }
  });

  let sortedDates = Object.keys(dailyMapWithWhales).sort();
  let accWith = 0;
  let accWithout = 0;

  DATA.periodsRaw.all.dailyWithWhales = sortedDates.map(date => {
    accWith += dailyMapWithWhales[date] || 0;
    return { date: date, cum: accWith };
  });

  DATA.periodsRaw.all.dailyWithoutWhales = sortedDates.map(date => {
    accWithout += dailyMapWithoutWhales[date] || 0;
    return { date: date, cum: accWithout };
  });

  // Agrupamento por jogador
  let playerMap = {};
  rows.forEach(r => {
    if (!playerMap[r.username]) {
      playerMap[r.username] = {
        username: r.username,
        games: 0,
        totalBet: 0,
        balance: 0,
        wins: 0,
        losses: 0,
        maxBet: 0,
        cashedOutList: [],
        bets: []
      };
    }
    let p = playerMap[r.username];
    p.games += 1;
    p.totalBet += r.bet;
    p.balance += r.profit;
    if (r.profit > 0) p.wins += 1;
    else p.losses += 1;
    if (r.bet > p.maxBet) p.maxBet = r.bet;
    if (r.cashedOut !== null) p.cashedOutList.push(r.cashedOut);
    p.bets.push(r);
  });

  let allPlayers = Object.values(playerMap).map(p => {
    // Ordenar apostas do jogador para calcular mediana e escalada
    let betVals = p.bets.map(b => b.bet).sort((a, b) => a - b);
    let mid = Math.floor(betVals.length / 2);
    let medianBet = betVals.length % 2 !== 0 ? betVals[mid] : ((betVals[mid - 1] + betVals[mid]) / 2) || 1;
    let escalation = medianBet > 0 ? p.maxBet / medianBet : 1;

    // Trajetória: pico, fundo, esteve positivo e giveback
    let cum = 0, peak = 0, trough = 0, everPositive = false;
    for (let b of p.bets) {
      cum += b.profit;
      if (cum > peak) peak = cum;
      if (cum < trough) trough = cum;
      if (cum > 0) everPositive = true;
    }
    let givebackPct = peak > 0 ? ((peak - p.balance) / peak) * 100 : 0;

    // Cálculo do Chasing / Martingale após derrotas
    let chases = [];
    let chaseCount = 0;
    for (let i = 0; i < p.bets.length - 1; i++) {
      let curr = p.bets[i];
      let nxt = p.bets[i + 1];
      if (curr.profit < 0 && curr.bet > 0) {
        let diffPct = ((nxt.bet - curr.bet) / curr.bet) * 100;
        chases.push(diffPct);
        if (diffPct >= 50) {
          chaseCount++;
        }
      }
    }
    let avgChase = chases.length > 0 ? (chases.reduce((a, b) => a + b, 0) / chases.length) : 0;

    // Multiplicador médio de retirada
    let avgCashout = p.cashedOutList.length > 0 
      ? (p.cashedOutList.reduce((a, b) => a + b, 0) / p.cashedOutList.length) 
      : 1.5;

    let multGroup = "< 2x";
    if (avgCashout >= 5.0) multGroup = "5x+";
    else if (avgCashout >= 2.0) multGroup = "2x - 5x";

    // Tipo de perfil
    let type = "Moderado";
    if (p.totalBet >= 100000 || p.games > 50 || p.maxBet >= 50000) {
      type = "Alto Risco";
    } else if (p.totalBet < 10000 && p.games < 10) {
      type = "Ocasional";
    }

    // Semáforo de Risco Familiar
    let riskLevel = "Moderado";
    let riskScore = 0;
    if (p.balance < -100000) riskScore += 3;
    else if (p.balance < -10000) riskScore += 2;
    else if (p.balance < 0) riskScore += 1;

    if (avgChase > 80) riskScore += 3;
    else if (avgChase > 30) riskScore += 1;

    if (p.games >= 50) riskScore += 2;
    else if (p.games >= 20) riskScore += 1;

    if (p.maxBet >= 100000) riskScore += 2;

    if (riskScore >= 6) riskLevel = "CRÍTICO";
    else if (riskScore >= 4) riskLevel = "ELEVADO";
    else if (riskScore >= 2) riskLevel = "MODERADO";
    else riskLevel = "BAIXO";

    return {
      username: p.username,
      games: p.games,
      totalBet: p.totalBet,
      avgBet: p.games > 0 ? (p.totalBet / p.games) : 0,
      medianBet: medianBet,
      escalation: escalation,
      maxBet: p.maxBet,
      balance: p.balance,
      peak: peak,
      trough: trough,
      everPositive: everPositive,
      givebackPct: givebackPct,
      wins: p.wins,
      losses: p.losses,
      winRate: p.games > 0 ? (p.wins / p.games) * 100 : 0,
      avgCashout: avgCashout,
      multGroup: multGroup,
      type: type,
      riskLevel: riskLevel,
      riskScore: riskScore,
      chasePct: avgChase,
      chaseCount: chaseCount
    };
  });
      totalBet: p.totalBet,
      avgBet: p.games > 0 ? (p.totalBet / p.games) : 0,
      maxBet: p.maxBet,
      balance: p.balance,
      wins: p.wins,
      losses: p.losses,
      winRate: p.games > 0 ? (p.wins / p.games) * 100 : 0,
      avgCashout: avgCashout,
      multGroup: multGroup,
      type: type,
      riskLevel: riskLevel,
      riskScore: riskScore,
      chasePct: avgChase,
      chaseCount: chaseCount
    };
  });

  DATA.playersRaw = allPlayers;

  let totalPlayers = allPlayers.length;
  let losingPlayers = allPlayers.filter(p => p.balance < 0).length;
  let winningPlayers = allPlayers.filter(p => p.balance > 0).length;
  let neutralPlayers = allPlayers.filter(p => p.balance === 0).length;

  let regularPlayers = allPlayers.filter(p => p.games >= 5);
  let regularLosingPct = regularPlayers.length > 0 
    ? (regularPlayers.filter(p => p.balance < 0).length / regularPlayers.length) * 100 
    : 0;

  let sortedLosers = [...allPlayers].sort((a, b) => a.balance - b.balance);
  let sortedWinners = [...allPlayers].sort((a, b) => b.balance - a.balance);

  DATA.globalStats = {
    totalRounds: totalRounds,
    totalBet: totalBetSum,
    totalProfit: totalProfitSum,
    winRate: totalRounds > 0 ? (winsCount / totalRounds) * 100 : 0,
    lossRate: totalRounds > 0 ? (lossesCount / totalRounds) * 100 : 0,
    bustsUnder2Pct: totalRounds > 0 ? (bustsUnder2Count / totalRounds) * 100 : 0,
    instantBustsPct: totalRounds > 0 ? (instantBustsCount / totalRounds) * 100 : 0,
    instantBustsCount: instantBustsCount,
    nonWhalesProfit: nonWhalesProfit,
    totalPlayers: totalPlayers,
    losingPlayers: losingPlayers,
    winningPlayers: winningPlayers,
    neutralPlayers: neutralPlayers,
    losingPlayersPct: totalPlayers > 0 ? (losingPlayers / totalPlayers) * 100 : 0,
    winningPlayersPct: totalPlayers > 0 ? (winningPlayers / totalPlayers) * 100 : 0,
    regularLosingPct: regularLosingPct,
    topLoser: sortedLosers[0] || null,
    topWinner: sortedWinners[0] || null
  };

  // Histórico jogo a jogo por jogador com anotação de Loss Chasing
  DATA.gameHistories = {};
  Object.keys(playerMap).forEach(username => {
    let pGames = playerMap[username].bets;
    let cumBalance = 0;
    DATA.gameHistories[username] = pGames.map((g, i) => {
      cumBalance += g.profit;
      let prevGame = i > 0 ? pGames[i - 1] : null;
      let isChase = false;
      let chaseMultiplier = 1;
      if (prevGame && prevGame.profit < 0 && g.bet > prevGame.bet) {
        isChase = true;
        chaseMultiplier = prevGame.bet > 0 ? (g.bet / prevGame.bet) : 1;
      }

      return {
        idx: i + 1,
        bet: g.bet,
        profit: g.profit,
        won: g.profit > 0,
        cum: cumBalance,
        bustedAt: g.bustedAt,
        cashedOut: g.cashedOut,
        date: g.playDate,
        isChase: isChase,
        chaseMultiplier: chaseMultiplier
      };
    });
  });

  if (typeof initUI === "function") {
    initUI();
  }
}

function loadCsvData() {
  // Tenta carregar localmente ou da pasta mãe
  d3.csv("bustabit.csv", parseRow).then(rows => {
    processBustabitData(rows);
  }).catch(() => {
    d3.csv("../bustabit.csv", parseRow).then(rows => {
      processBustabitData(rows);
    }).catch(err => {
      console.error("Erro ao carregar o CSV bustabit.csv:", err);
    });
  });
}

window.addEventListener("DOMContentLoaded", function() {
  loadCsvData();
});
