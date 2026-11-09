let DATA = {
  periodsRaw: { all: { hist: [], daily: [] } },
  playersRaw: [],
  gameHistories: {}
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
  // Ignora linhas vazias que costumam existir no fim do CSV
  if (!d.Username || !d.Bet) return null;

  let bet = cleanNum(d.Bet, 0);
  let rawProfit = d.Profit ? String(d.Profit).trim() : "NA";
  
  // Se Profit for "NA" ou inválido, o jogador perdeu a aposta (-bet)
  let profit;
  if (rawProfit === "NA" || rawProfit === "" || isNaN(Number(rawProfit))) {
    profit = -Math.abs(bet);
  } else {
    profit = Number(rawProfit);
  }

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
    bustedAt: bustedAt,
    playDate: playDate
  };
}

function processBustabitData(rows) {
  let bins = [
    { label: "< 2x", min: 0, max: 2, under2: true, count: 0 },
    { label: "2x - 5x", min: 2, max: 5, under2: false, count: 0 },
    { label: "5x - 10x", min: 5, max: 10, under2: false, count: 0 },
    { label: "10x - 50x", min: 10, max: 50, under2: false, count: 0 },
    { label: "50x+", min: 50, max: Infinity, under2: false, count: 0 }
  ];

  rows.forEach(r => {
    let b = bins.find(bin => r.bustedAt >= bin.min && r.bustedAt < bin.max);
    if (b) b.count++;
  });

  let totalRounds = rows.length;
  DATA.periodsRaw.all.hist = bins.map(b => ({
    ...b,
    pct: totalRounds > 0 ? (b.count / totalRounds) * 100 : 0
  }));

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

  let playerMap = {};
  rows.forEach(r => {
    if (!playerMap[r.username]) {
      playerMap[r.username] = { username: r.username, games: 0, balance: 0, bets: [] };
    }
    playerMap[r.username].games += 1;
    playerMap[r.username].balance += r.profit;
    playerMap[r.username].bets.push(r);
  });

  DATA.playersRaw = Object.values(playerMap).map(p => {
    let type = "Regular";
    if (p.games > 50) type = "High risk";
    else if (p.games < 10) type = "Occasional";

    return {
      username: p.username,
      games: p.games,
      balance: p.balance,
      type: type,
      chasePct: 0
    };
  });

  DATA.gameHistories = {};
  Object.keys(playerMap).forEach(username => {
    let pGames = playerMap[username].bets;
    let cumBalance = 0;
    DATA.gameHistories[username] = pGames.map((g, i) => {
      cumBalance += g.profit;
      return {
        idx: i + 1,
        bet: g.bet,
        won: g.profit > 0,
        cum: cumBalance
      };
    });
  });

  currentPlayers = DATA.playersRaw;
}

window.addEventListener("DOMContentLoaded", function() {
  d3.csv("bustabit.csv", parseRow).then(rows => {
    console.log("Linhas lidas com sucesso:", rows.length);
    processBustabitData(rows);
    showScreen("overview");
  }).catch(err => {
    console.error("Erro ao carregar o CSV. Verifica o caminho e se estás a usar um servidor local:", err);
  });
});