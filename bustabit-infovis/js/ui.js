/* =============================================================================
 * Bustabit · The House Always Wins
 * ui.js — utilitários partilhados (formatação, cor acessível, tooltip, SVG)
 * -----------------------------------------------------------------------------
 * Decisões de representação (Documento 6 · Representation):
 *  • Canais usados: POSIÇÃO e COMPRIMENTO para tudo o que é quantitativo
 *    (Cleveland & McGill: são os canais mais precisos).
 *  • COR apenas como reforço semântico, NUNCA como único canal — todas as
 *    distinções críticas têm redundância por FORMA ou por POSIÇÃO
 *    (heurística 5 de Zuk & Carpendale: considerar daltónicos).
 *  • Paleta permutável "Padrão" / "Daltónica" (vermelho-verde -> laranja-azul).
 * ========================================================================== */

"use strict";

/* ---------------------------------------------------------------------------
 * Formatação de números e de bits
 * ------------------------------------------------------------------------- */
const fmtInt = d3.format(",");
const fmt1 = d3.format(",.1f");
const fmt2 = d3.format(",.2f");
const fmtSI = d3.format("~s");
const fmtPct = v => (v >= 0 ? "" : "") + fmt1(v) + "%";

/** Bits com sinal explícito: "+1.234 bits" / "-1.234 bits". */
function fmtBits(v) {
  if (v === undefined || v === null || isNaN(v)) return "0 bits";
  return (v > 0 ? "+" : v < 0 ? "−" : "") + fmtInt(Math.round(Math.abs(v))) + " bits";
}

/** Bits compactos para eixos: "-1,2M", "+340k". */
function fmtBitsAxis(v) {
  if (v === 0) return "0";
  const a = Math.abs(v);
  const s = v < 0 ? "−" : "+";
  if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + "M";
  if (a >= 1e3) return s + Math.round(a / 1e3) + "k";
  return s + Math.round(a);
}

/** Percentagem com 1 casa decimal e sinal quando faz sentido. */
function fmtPctSigned(v) {
  return (v > 0 ? "+" : v < 0 ? "−" : "") + fmt1(Math.abs(v)) + "%";
}

/** Multiplicador: "2,35x". */
function fmtMult(v) {
  if (v === undefined || v === null) return "—";
  return (v >= 100 ? fmtInt(Math.round(v)) : fmt2(v)) + "x";
}

/* ---------------------------------------------------------------------------
 * Paleta
 * ------------------------------------------------------------------------- */
const PALETTES = {
  standard: {
    win: "#1b7f4d",      // verde escuro
    loss: "#c0392b",     // vermelho escuro
    neutral: "#6b7280",
    ink: "#1f2430",
    muted: "#8a8f9a",
    accent: "#2f4b7c",
    types: { "Alto Risco": "#c0392b", "Moderado": "#2f4b7c", "Ocasional": "#9aa0aa" }
  },
  cbSafe: {
    win: "#0b6fa4",      // azul
    loss: "#e07b00",     // laranja
    neutral: "#6b7280",
    ink: "#1f2430",
    muted: "#8a8f9a",
    accent: "#0b6fa4",
    types: { "Alto Risco": "#e07b00", "Moderado": "#0b6fa4", "Ocasional": "#9aa0aa" }
  }
};

let currentPalette = "standard";
function PAL() { return PALETTES[currentPalette]; }
function setPalette(name) {
  if (PALETTES[name]) currentPalette = name;
}

/* Formas redundantes para os três perfis de risco (usadas no scatterplot).
   Assim a distinção sobrevive à ausência de perceção de cor. */
const TYPE_SHAPE = {
  "Alto Risco": d3.symbolTriangle,
  "Moderado": d3.symbolCircle,
  "Ocasional": d3.symbolSquare
};

/* ---------------------------------------------------------------------------
 * Tooltip global
 * ------------------------------------------------------------------------- */
const tooltipSel = () => d3.select("#tooltip");

function showTooltip(html, event) {
  const tt = tooltipSel();
  tt.html(html).style("opacity", 1);
  positionTooltip(event);
}

function positionTooltip(event) {
  const tt = tooltipSel().node();
  if (!tt) return;
  const pad = 16;
  const w = tt.offsetWidth, h = tt.offsetHeight;
  let x = event.clientX + pad, y = event.clientY + pad;
  if (x + w > window.innerWidth - 8) x = event.clientX - w - pad;
  if (y + h > window.innerHeight - 8) y = event.clientY - h - pad;
  tt.style("left", Math.max(8, x) + "px").style("top", Math.max(8, y) + "px");
}

function moveTooltip(html, event) {
  if (html !== null) tooltipSel().html(html);
  positionTooltip(event);
}

function hideTooltip() { tooltipSel().style("opacity", 0); }

/* ---------------------------------------------------------------------------
 * Fábrica de SVG responsivo
 * ------------------------------------------------------------------------- */
/**
 * Cria um SVG que ocupa 100% da largura do contentor e mantém a proporção.
 * Devolve { svg, width, height, margin, innerW, innerH }.
 */
function makeSvg(containerSel, width, height, margin) {
  const container = d3.select(containerSel);
  container.selectAll("svg").remove();
  const svg = container.append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("role", "img")
    .attr("class", "chart-svg");
  return {
    svg, width, height, margin,
    innerW: width - margin.left - margin.right,
    innerH: height - margin.top - margin.bottom
  };
}

/** Eixo com grade subtil + remoção da linha de domínio (menos tinta, Zuk #10). */
function drawAxis(svg, scale, orient, transform, opts = {}) {
  const gen = orient === "bottom" ? d3.axisBottom(scale) : orient === "left" ? d3.axisLeft(scale) : d3.axisRight(scale);
  if (opts.ticks !== undefined) gen.ticks(opts.ticks);
  if (opts.tickValues) gen.tickValues(opts.tickValues);
  if (opts.tickFormat) gen.tickFormat(opts.tickFormat);
  gen.tickSize(0).tickPadding(8);
  const g = svg.append("g").attr("class", "axis").attr("transform", transform).call(gen);
  g.select(".domain").remove();
  return g;
}

/** Grade horizontal (linhas tracejadas claras). */
function drawGridH(svg, y, x0, x1, ticks) {
  const g = svg.append("g").attr("class", "grid");
  g.selectAll("line").data(y.ticks(ticks || 4)).join("line")
    .attr("x1", x0).attr("x2", x1)
    .attr("y1", d => y(d)).attr("y2", d => y(d));
  return g;
}

/** Título de eixo. */
function axisTitle(svg, text, x, y, anchor = "middle", fill = "#6b7280") {
  svg.append("text")
    .attr("class", "axis-title")
    .attr("x", x).attr("y", y)
    .attr("text-anchor", anchor)
    .attr("fill", fill)
    .text(text);
}

/** Mensagem de "sem dados" dentro de um contentor de gráfico. */
function emptyState(containerSel, msg) {
  d3.select(containerSel).html(
    `<div class="empty-state">${msg}</div>`
  );
}

/* ---------------------------------------------------------------------------
 * Estado de carregamento
 * ------------------------------------------------------------------------- */
function setLoading(on, msg) {
  const el = d3.select("#loading");
  if (el.empty()) return;
  el.classed("hidden", !on);
  if (msg) el.select(".loading-msg").text(msg);
}

function setFatal(msg) {
  const el = d3.select("#loading");
  el.classed("hidden", false).classed("error", true);
  el.select(".loading-msg").html(msg);
}
