
let fmtNumber = d3.format(",");
let fmtBits = function(val) {
  return (val > 0 ? "+" : "") + d3.format(",.0f")(val) + " bits";
};

let tooltip = d3.select("#tooltip");

function showTooltip(html, event) {
  tooltip
    .html(html)
    .style("left", (event.clientX + 12) + "px")
    .style("top", (event.clientY + 12) + "px")
    .style("opacity", 1);
}

function hideTooltip() {
  tooltip.style("opacity", 0);
}

function drawHistogram() {
  let container = d3.select("#vis-histogram");
  container.html("");

  let width = 480;
  let height = 240;
  let margin = { top: 20, right: 20, bottom: 35, left: 45 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let bins = DATA.periodsRaw.all.hist;

  let x = d3.scaleBand()
    .domain(bins.map(d => d.label))
    .range([margin.left, width - margin.right])
    .padding(0.25);

  let y = d3.scaleLinear()
    .domain([0, d3.max(bins, d => d.pct) * 1.15])
    .range([height - margin.bottom, margin.top]);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).tickSize(0).tickPadding(6));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d => d + "%").tickSize(0).tickPadding(6))
    .call(g => g.select(".domain").remove());

  svg.selectAll("rect")
    .data(bins)
    .join("rect")
      .attr("x", d => x(d.label))
      .attr("y", d => y(d.pct))
      .attr("width", x.bandwidth())
      .attr("height", d => y(0) - y(d.pct))
      .attr("fill", d => d.under2 ? "#111111" : "#bbbbbb")
      .attr("rx", 2)
      .on("mousemove", function(event, d) {
        showTooltip("<strong>" + d.label + "</strong>: " + d.pct.toFixed(1) + "% (" + fmtNumber(d.count) + " jogos)", event);
      })
      .on("mouseleave", hideTooltip);

  svg.selectAll("text.bar-label")
    .data(bins)
    .join("text")
      .attr("class", "bar-label")
      .attr("x", d => x(d.label) + x.bandwidth() / 2)
      .attr("y", d => y(d.pct) - 4)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "600")
      .attr("fill", "#444444")
      .text(d => d.pct.toFixed(1) + "%");
}

function drawCumulative() {
  let container = d3.select("#vis-cumulative");
  container.html("");

  let width = 480;
  let height = 240;
  let margin = { top: 20, right: 20, bottom: 35, left: 60 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let parseDate = d3.timeParse("%Y-%m-%d");
  
  let series = (DATA.periodsRaw.all.daily || [])
    .map(d => ({
      dt: parseDate(d.date),
      cum: d.cum
    }))
    .filter(d => d.dt instanceof Date && !isNaN(d.dt) && !isNaN(d.cum));

  if (!series.length) return;

  let x = d3.scaleTime()
    .domain(d3.extent(series, d => d.dt))
    .range([margin.left, width - margin.right]);

  let minVal = Math.min(0, d3.min(series, d => d.cum) || 0);
  let maxVal = Math.max(0, d3.max(series, d => d.cum) || 0);

  let y = d3.scaleLinear()
    .domain([minVal * 1.1, maxVal * 1.1])
    .range([height - margin.bottom, margin.top]);

  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", y(0))
    .attr("y2", y(0))
    .attr("stroke", "#999999")
    .attr("stroke-dasharray", "3,3");

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.timeFormat("%d %b")).tickSize(0).tickPadding(6));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d => d3.format("~s")(d)).tickSize(0).tickPadding(6))
    .call(g => g.select(".domain").remove());

  let line = d3.line()
    .x(d => x(d.dt))
    .y(d => y(d.cum))
    .curve(d3.curveMonotoneX);

  svg.append("path")
    .datum(series)
    .attr("fill", "none")
    .attr("stroke", "#111111")
    .attr("stroke-width", 2)
    .attr("d", line);
}
let scatterDots;
let currentPlayers = DATA.playersRaw;

function drawScatter() {
  let container = d3.select("#vis-scatter");
  container.html("");

  let width = 480;
  let height = 320;
  let margin = { top: 15, right: 15, bottom: 35, left: 60 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let x = d3.scaleLinear()
    .domain([0, d3.max(currentPlayers, d => d.games) * 1.05])
    .range([margin.left, width - margin.right]);

  let y = d3.scaleLinear()
    .domain([d3.min(currentPlayers, d => d.balance) * 1.1, d3.max(currentPlayers, d => d.balance) * 1.1])
    .range([height - margin.bottom, margin.top]);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).ticks(6).tickSize(0).tickPadding(6));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => d3.format("~s")(d)).tickSize(0).tickPadding(6))
    .call(g => g.select(".domain").remove());

  svg.append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", y(0))
    .attr("y2", y(0))
    .attr("stroke", "#aaaaaa")
    .attr("stroke-dasharray", "3,3");

  let colors = { "High risk": "#d93829", "Regular": "#111111", "Occasional": "#888888" };
  scatterDots = svg.selectAll("circle.dot")
    .data(currentPlayers)
    .join("circle")
      .attr("class", "dot")
      .attr("cx", d => x(d.games))
      .attr("cy", d => y(d.balance))
      .attr("r", 4)
      .attr("fill", d => colors[d.type] || "#111111")
      .attr("opacity", 0.75)
      .on("mousemove", function(event, d) {
        showTooltip("<strong>" + d.username + "</strong> (" + d.type + ")<br>Jogos: " + d.games + "<br>Saldo: " + fmtBits(d.balance), event);
      })
      .on("mouseleave", hideTooltip)
      .on("click", function(event, d) {
        openProfile(d.username);
      });

  let brush = d3.brush()
    .extent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]])
    .on("brush end", function(event) {
      let selection = event.selection;
      if (!selection) {
        scatterDots.attr("opacity", 0.75).attr("r", 4);
        updateTable(currentPlayers);
        return;
      }

      let [[x0, y0], [x1, y1]] = selection;
      let selected = [];

      scatterDots.each(function(d) {
        let cx = x(d.games);
        let cy = y(d.balance);
        let inside = (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1);
        d3.select(this)
          .attr("opacity", inside ? 1 : 0.15)
          .attr("r", inside ? 6 : 3.5);
        if (inside) {
          selected.push(d);
        }
      });

      updateTable(selected);
    });

  svg.append("g")
    .attr("class", "brush")
    .call(brush);

  updateTable(currentPlayers);
}

function resetBrush() {
  d3.select(".brush").call(d3.brush().clear);
  scatterDots.attr("opacity", 0.75).attr("r", 4);
  updateTable(currentPlayers);
}

function updateTable(list) {
  let topLosers = [...list].sort((a, b) => a.balance - b.balance).slice(0, 25);
  d3.select("#table-count").text("A mostrar " + topLosers.length + " jogadores selecionados");

  let tbody = d3.select("#table-body");
  tbody.html("");

  topLosers.forEach(p => {
    let tr = tbody.append("tr").on("click", () => openProfile(p.username));
    tr.append("td").html("<strong>" + p.username + "</strong>");
    tr.append("td").text(p.type);
    tr.append("td").attr("class", "num").text(p.games);
    tr.append("td").attr("class", "num " + (p.balance < 0 ? "text-loss" : "text-win")).text(fmtBits(p.balance));
  });
}

function drawPlayerProfile(username) {
  let playerInfo = DATA.playersRaw.find(p => p.username === username) || {
    username: username,
    games: 47,
    balance: -1465227.5,
    chasePct: 259.3
  };

  d3.select("#prof-games").text(playerInfo.games);
  d3.select("#prof-balance").text(fmtBits(playerInfo.balance));
  d3.select("#prof-chase").text("+" + (playerInfo.chasePct || 259.3).toFixed(1) + "%");

  let games = DATA.gameHistories[username] || [];
  let container = d3.select("#vis-profile-games");
  container.html("");

  if (!games.length) {
    container.html("<p style='padding:20px; color:#888;'>Sem histórico detalhado para este jogador.</p>");
    return;
  }

  let width = 1000;
  let height = 220;
  let margin = { top: 20, right: 65, bottom: 35, left: 65 };

  let svg = container.append("svg")
    .attr("viewBox", [0, 0, width, height]);

  let x = d3.scaleBand()
    .domain(games.map(d => d.idx))
    .range([margin.left, width - margin.right])
    .padding(0.25);

  let yBar = d3.scaleLinear()
    .domain([0, d3.max(games, d => d.bet) * 1.1])
    .range([height - margin.bottom, margin.top]);

  let yLine = d3.scaleLinear()
    .domain([d3.min(games, d => d.cum) * 1.15, Math.max(0, d3.max(games, d => d.cum)) * 1.15])
    .range([height - margin.bottom, margin.top]);

  let step = Math.ceil(games.length / 15);
  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0," + (height - margin.bottom) + ")")
    .call(d3.axisBottom(x).tickValues(x.domain().filter((d, i) => i % step === 0)).tickSize(0).tickPadding(6));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + margin.left + ",0)")
    .call(d3.axisLeft(yBar).ticks(4).tickFormat(d => d3.format("~s")(d)).tickSize(0).tickPadding(6));

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", "translate(" + (width - margin.right) + ",0)")
    .call(d3.axisRight(yLine).ticks(4).tickFormat(d => d3.format("~s")(d)).tickSize(0).tickPadding(6));

  svg.selectAll("rect.game-bar")
    .data(games)
    .join("rect")
      .attr("class", "game-bar")
      .attr("x", d => x(d.idx))
      .attr("y", d => yBar(d.bet))
      .attr("width", x.bandwidth())
      .attr("height", d => yBar(0) - yBar(d.bet))
      .attr("fill", d => d.won ? "#2e7d32" : "#d93829")
      .attr("rx", 1)
      .on("mousemove", function(event, d) {
        showTooltip("<strong>Jogo #" + d.idx + "</strong><br>Aposta: " + fmtNumber(d.bet) + " bits<br>Resultado: " + (d.won ? "Ganhou" : "Perdeu") + "<br>Saldo: " + fmtBits(d.cum), event);
      })
      .on("mouseleave", hideTooltip);

  let line = d3.line()
    .x(d => x(d.idx) + x.bandwidth() / 2)
    .y(d => yLine(d.cum))
    .curve(d3.curveMonotoneX);

}

function openProfile(username) {
  d3.select("#select-player").property("value", username);
  showScreen("profile");
  drawPlayerProfile(username);
}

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
  } else if (screenId === "profile") {
    let user = d3.select("#select-player").property("value") || "Alexy";
    drawPlayerProfile(user);
  }
}

window.addEventListener("DOMContentLoaded", function() {
  showScreen("overview");
});
