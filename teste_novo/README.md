# Bustabit · Guia Visual para Familiares

Aplicação interativa construída exclusivamente com **D3.js v7** (cópia local em `js/vendor/d3.v7.min.js`) sobre **100% dos dados reais** de `kaggle/bustabit.csv` (**50.000 apostas**, **42.152 rondas únicas** e **4.149 jogadores reais**, tratando `CashedOut = NA` como derrota total `-Bet`).

## Arquitetura (Abordagem B · 3 Separadores Ligados · Shneiderman)

1. **Separador 1 — Porque o dinheiro desaparece (*Overview*)**: compara em espelho onde os jogadores retiram (`CashedOut`) vs. onde o jogo rebenta (`BustedAt`), incluindo os `889` rebentamentos instantâneos (`≤ 1,00×`) e o interruptor de transparência sobre as `493` apostas gigantes (`> 50k bits`).
2. **Separador 2 — Todos os 4.149 jogadores (*Zoom & Filter*)**: abre com todos os `4.149` jogadores reais, oferece filtros instantâneos (*Todos*, *Habituais ≥ 20 jogos*, *Zona de Falsa Segurança — 177*), alternância entre saldo `symlog` (com aviso e bandas por década ×10) e *Retorno médio (% linear)*, pesquisa com autocompletar e seleção `d3.brush()` 2D.
3. **Separador 3 — Raio-X de um jogador (*Details on Demand*)**: mostra a sequência cronológica real de qualquer um dos `4.149` jogadores, destacando aumentos após derrota (*loss chasing*) com triângulos âmbar `▲` e *zoom* horizontal (`d3.brushX()`) automático para históricos longos (`> 45` jogadas).

## Como Usar

- **Offline / Direto no browser**: abrir `index.html` diretamente no browser (os dados já estão pré-compilados em `js/bustabit_data.js`, sem erros de CORS).
- **Regenerar dados a partir do CSV original**:
  ```powershell
  python scripts/build_data.py
  ```
