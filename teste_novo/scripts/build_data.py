"""Deterministic builder for bustabit_familiar/js/bustabit_data.js from kaggle/bustabit.csv."""

import csv
import hashlib
import json
import statistics
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = ROOT / "kaggle" / "bustabit.csv"
OUT_JS = Path(__file__).resolve().parents[1] / "js" / "bustabit_data.js"

WHALE_THRESHOLD = 50_000.0

BINS = [
    (0, "≤ 1,00×", "Instantâneo", lambda v: v <= 1.0),
    (1, "1,01–1,20×", "Muito baixo", lambda v: 1.0 < v < 1.20),
    (2, "1,20–1,50×", "Baixo", lambda v: 1.20 <= v < 1.50),
    (3, "1,50–2,00×", "Abaixo de 2×", lambda v: 1.50 <= v < 2.00),
    (4, "2,00–3,00×", "Moderado", lambda v: 2.00 <= v < 3.00),
    (5, "3,00–5,00×", "Alto", lambda v: 3.00 <= v < 5.00),
    (6, "5,00–10,00×", "Muito alto", lambda v: 5.00 <= v < 10.00),
    (7, "10,00×+", "Extremo", lambda v: v >= 10.00),
]


def bin_index(val):
    for idx, _lbl, _sub, fn in BINS:
        if fn(val):
            return idx
    return len(BINS) - 1


def det_jitter(username, n):
    """Deterministic small spread [-1.25, +1.25] for low-n (<10) ties at 0/50/100%."""
    if n >= 10:
        return 0.0
    h = hashlib.md5(username.encode("utf-8")).digest()
    frac = int.from_bytes(h[:4], "big") / 0xFFFFFFFF
    return (frac * 2.0 - 1.0) * 1.25


def main():
    with open(CSV_PATH, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    rounds_map = {}
    by_user = defaultdict(list)

    co_all = []
    co_nowhale = []
    win_rois = []
    dates_all = set()
    ts_min = None
    ts_max = None

    total_wagered = 0.0
    raw_profit = 0.0
    nowhale_profit = 0.0
    whale_bets = 0

    for r in rows:
        gid = int(r["GameID"])
        bu = float(r["BustedAt"])
        rounds_map[gid] = bu

        bet = float(r["Bet"])
        won = r["CashedOut"] != "NA"
        co = float(r["CashedOut"]) if won else None
        pr = float(r["Profit"]) if won else -bet

        dt = r["PlayDate"]
        dates_all.add(dt[:10])
        if ts_min is None or dt < ts_min:
            ts_min = dt
        if ts_max is None or dt > ts_max:
            ts_max = dt

        total_wagered += bet
        raw_profit += pr
        if bet > WHALE_THRESHOLD:
            whale_bets += 1
        else:
            nowhale_profit += pr

        if won:
            co_all.append(co)
            win_rois.append((pr / bet) * 100.0)
            if bet <= WHALE_THRESHOLD:
                co_nowhale.append(co)

        by_user[r["Username"]].append(
            (dt, int(r["Id"]), gid, bet, co, bu, pr)
        )

    bu_vals = list(rounds_map.values())
    total_rounds = len(bu_vals)
    total_bets = len(rows)
    total_wins = len(co_all)
    total_losses = total_bets - total_wins

    zero_bust = sum(1 for v in bu_vals if v == 0.0)
    one_bust = sum(1 for v in bu_vals if v == 1.0)
    instant_bust = sum(1 for v in bu_vals if v <= 1.0)
    under2_bust = sum(1 for v in bu_vals if v < 2.0)

    bins_out = []
    for idx, lbl, sub, fn in BINS:
        ca_c = sum(1 for v in co_all if fn(v))
        cn_c = sum(1 for v in co_nowhale if fn(v))
        bu_c = sum(1 for v in bu_vals if fn(v))
        bins_out.append({
            "id": idx,
            "label": lbl,
            "sub": sub,
            "under2": idx < 4,
            "coAllCount": ca_c,
            "coAllPct": round(ca_c / len(co_all) * 100.0, 2),
            "coNoWhaleCount": cn_c,
            "coNoWhalePct": round(cn_c / len(co_nowhale) * 100.0, 2),
            "buCount": bu_c,
            "buPct": round(bu_c / total_rounds * 100.0, 2),
        })

    global_after_loss_up = 0
    global_after_loss_tot = 0
    global_after_win_up = 0
    global_after_win_tot = 0

    players_out = []
    plays_out = {}

    for u, seq in by_user.items():
        seq.sort(key=lambda x: (x[0], x[1]))
        n = len(seq)
        wins = 0
        net = 0.0
        tb = 0.0
        min_bet = float("inf")
        max_bet = 0.0
        user_cos = []
        up_loss = 0
        tot_loss = 0
        compact_plays = []

        for idx, (dt, _row_id, gid, bet, co, bu, pr) in enumerate(seq):
            net += pr
            tb += bet
            if bet < min_bet:
                min_bet = bet
            if bet > max_bet:
                max_bet = bet
            if co is not None:
                wins += 1
                user_cos.append(co)

            if idx > 0:
                prev = seq[idx - 1]
                prev_bet = prev[3]
                prev_won = prev[4] is not None
                if not prev_won:
                    tot_loss += 1
                    global_after_loss_tot += 1
                    if bet > prev_bet:
                        up_loss += 1
                        global_after_loss_up += 1
                else:
                    global_after_win_tot += 1
                    if bet > prev_bet:
                        global_after_win_up += 1

            short_dt = dt[:16].replace("T", " ")
            compact_plays.append([
                gid,
                short_dt,
                round(bet, 2) if bet % 1 else int(bet),
                round(co, 2) if co is not None else None,
                round(bu, 2),
                round(pr, 2),
            ])

        wr = wins / n * 100.0
        wr_plot = max(-1.25, min(101.25, wr + det_jitter(u, n)))
        med_co = round(statistics.median(user_cos), 2) if user_cos else None
        med_co_bin = bin_index(med_co) if med_co is not None else -1

        players_out.append({
            "u": u,
            "n": n,
            "w": wins,
            "wr": round(wr, 2),
            "wrPlot": round(wr_plot, 2),
            "net": round(net, 2),
            "tb": round(tb, 2),
            "roi": round(net / tb * 100.0, 2) if tb > 0 else 0.0,
            "medCo": med_co,
            "medCoBin": med_co_bin,
            "minBet": round(min_bet, 2),
            "maxBet": round(max_bet, 2),
            "upLoss": up_loss,
            "totLoss": tot_loss,
            "hasWhale": 1 if max_bet > WHALE_THRESHOLD else 0,
        })
        plays_out[u] = compact_plays

    players_out.sort(key=lambda p: (-p["n"], -abs(p["net"]), p["u"].lower()))

    summary = {
        "totalBets": total_bets,
        "totalRounds": total_rounds,
        "totalPlayers": len(players_out),
        "wins": total_wins,
        "losses": total_losses,
        "winPct": round(total_wins / total_bets * 100.0, 2),
        "lossPct": round(total_losses / total_bets * 100.0, 2),
        "totalWagered": round(total_wagered, 2),
        "rawProfit": round(raw_profit, 2),
        "noWhaleProfit": round(nowhale_profit, 2),
        "whaleBets": whale_bets,
        "noWhaleBets": total_bets - whale_bets,
        "whalePct": round(whale_bets / total_bets * 100.0, 2),
        "whaleThreshold": int(WHALE_THRESHOLD),
        "medCashout": round(statistics.median(co_all), 2),
        "medWinRoi": round(statistics.median(win_rois), 2),
        "under150CashoutPct": round(sum(1 for v in co_all if v < 1.50) / len(co_all) * 100.0, 1),
        "under200CashoutPct": round(sum(1 for v in co_all if v < 2.00) / len(co_all) * 100.0, 1),
        "medBustedAt": round(statistics.median(bu_vals), 3),
        "instantBustRounds": instant_bust,
        "instantBustPct": round(instant_bust / total_rounds * 100.0, 2),
        "zeroBustRounds": zero_bust,
        "oneBustRounds": one_bust,
        "under200BustRounds": under2_bust,
        "under200BustPct": round(under2_bust / total_rounds * 100.0, 2),
        "globalAfterLossUp": global_after_loss_up,
        "globalAfterLossTotal": global_after_loss_tot,
        "globalAfterLossPct": round(global_after_loss_up / global_after_loss_tot * 100.0, 1),
        "globalAfterWinUp": global_after_win_up,
        "globalAfterWinTotal": global_after_win_tot,
        "globalAfterWinPct": round(global_after_win_up / global_after_win_tot * 100.0, 1),
        "dateStart": ts_min[:10],
        "dateEnd": ts_max[:10],
        "uniqueDates": len(dates_all),
    }

    payload = {
        "summary": summary,
        "bins": bins_out,
        "players": players_out,
        "plays": plays_out,
    }

    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write("// Gerado deterministicamente a partir de kaggle/bustabit.csv (50.000 apostas reais).\n")
        f.write("window.BUSTABIT_DATA = ")
        json.dump(payload, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    size_mb = OUT_JS.stat().st_size / (1024 * 1024)
    print(f"Wrote {OUT_JS} ({size_mb:.2f} MB)")
    print("Summary:", json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
