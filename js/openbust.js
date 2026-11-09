let DATA = {
  periodsRaw: { all: { hist: [], daily: [] } },
  playersRaw: [],
  gameHistories: {},
  globalStats: {}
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
  // Ordena por Id para garantir a cronologia correta das apostas
  rows.sort((a, b) => a.id - b.id);

  let bins = [
    { label: "< 2x", min: 0, max: 2, under2: true, count: 0 },
    { label: "2x - 5x", min: 2, max: 5, under2: false, count: 0 },
    { label: "5x - 10x", min: 5, max: 10, under2: false, count: 0 },
    { label: "10x - 50x", min: 10, max: 50, under2: false, count: 0 },
    { label: "50x+", min: 50, max: Infinity, under2: false, count: 0 }
  ];

  let totalRounds = rows.length;
  let totalBetSum = 0;
  let totalProfitSum = 0;
  let winsCount = 0;
  let lossesCount = 0;
  let nonWhalesProfit = 0;
  let bustsUnder2Count = 0;

  rows.forEach(r => {
    let b = bins.find(bin => r.bustedAt >= bin.min && r.bustedAt < bin.max);
    if (b) b.count++;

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

  DATA.periodsRaw.all.hist = bins.map(b => ({
    ...b,
    pct: totalRounds > 0 ? (b.count / totalRounds) * 100 : 0
  }));

  DATA.globalStats = {
    totalRounds: totalRounds,
    totalBet: totalBetSum,
    totalProfit: totalProfitSum,
    winRate: totalRounds > 0 ? (winsCount / totalRounds) * 100 : 0,
    lossRate: totalRounds > 0 ? (lossesCount / totalRounds) * 100 : 0,
    bustsUnder2Pct: totalRounds > 0 ? (bustsUnder2Count / totalRounds) * 100 : 0,
    nonWhalesProfit: nonWhalesProfit
  };

  // Agrupamento diário para o gráfico de evolução temporal
  let dailyMap = {};
  rows.forEach(r => {
    if (!r.playDate) return;
    dailyMap[r.playDate] = (dailyMap[r.playDate] || 0) + r.profit;
  });

  let sortedDates = Object.keys(dailyMap).sort();
  let acc = 0;
  DATA.periodsRaw.all.daily = sortedDates.map(date => {
    acc += dailyMap[date];
    return { date: date, cum: acc };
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

  DATA.playersRaw = Object.values(playerMap).map(p => {
    // Cálculo do Chasing / Martingale após derrotas
    let chases = [];
    for (let i = 0; i < p.bets.length - 1; i++) {
      let curr = p.bets[i];
      let nxt = p.bets[i + 1];
      if (curr.profit < 0 && curr.bet > 0) {
        let diffPct = ((nxt.bet - curr.bet) / curr.bet) * 100;
        chases.push(diffPct);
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

    // Tipo de perfil aprimorado (Combina jogos disputados E capital apostado)
    let type = "Moderado";
    if (p.totalBet >= 100000 || p.games > 50 || p.maxBet >= 50000) {
      type = "Alto Risco";
    } else if (p.totalBet < 10000 && p.games < 10) {
      type = "Ocasional";
    }

    return {
      username: p.username,
      games: p.games,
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
      chasePct: avgChase
    };
  });

  // Histórico jogo a jogo por jogador
  DATA.gameHistories = {};
  Object.keys(playerMap).forEach(username => {
    let pGames = playerMap[username].bets;
    let cumBalance = 0;
    DATA.gameHistories[username] = pGames.map((g, i) => {
      cumBalance += g.profit;
      return {
        idx: i + 1,
        bet: g.bet,
        profit: g.profit,
        won: g.profit > 0,
        cum: cumBalance,
        bustedAt: g.bustedAt,
        cashedOut: g.cashedOut,
        date: g.playDate
      };
    });
  });

  if (typeof initUI === "function") {
    initUI();
  }
}

window.addEventListener("DOMContentLoaded", function() {
  d3.csv("bustabit.csv", parseRow).then(rows => {
    processBustabitData(rows);
  }).catch(err => {
    console.error("Erro ao carregar o CSV. Verifica o caminho e se estás a usar um servidor local:", err);
  });
});
