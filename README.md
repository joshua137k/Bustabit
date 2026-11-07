# Bustabit — The House Always Wins
### Aplicação Interativa para Exploração Visual de Dados de Apostas Crash
**Visualização de Informação — 2026/2027**  
**Departamento de Eletrónica, Telecomunicações e Informática (DETI) — Universidade de Aveiro**

* **Autores:** 
  * Joshua Dourado (Nº Mec. 115799)
  * Alexandre Sousa (Nº Mec. 119030)
* **Docente:** Prof. Paulo Dias
* **Tecnologias:** HTML5, CSS3, JavaScript (Vanilla ES6+), [D3.js v7 Oficial](https://d3js.org/)
* **Dataset:** [Gambling Behavior Bustabit (Kaggle)](https://www.kaggle.com/) — 50.000 apostas reais (Outubro a Dezembro de 2016)
* **Repositório de Referência da UC:** `https://github.com/pmdjdias/ua_infovis`

---

## 1. O que é a Aplicação?

### 1.1 Contexto e Fenómeno Analisado
A aplicação é uma solução de **Visual Analytics e Exploração de Dados (InfoVis)** desenvolvida para a unidade curricular de **Visualização de Informação** da Universidade de Aveiro.

O foco centra-se no fenómeno do jogo social de apostas online com criptomoedas do tipo *"Crash"*, através da plataforma **Bustabit**:
1. Um multiplicador numérico arranca em `1.00×` e sobe progressivamente.
2. O jogador estipula uma aposta (*Bet*) e um multiplicador alvo de resgate (*Cash Out*).
3. A qualquer instante arbitrário e imprevisível, a ronda "rebenta" (*Bust*). Se o multiplicador atingir o alvo antes do crash, o jogador recolhe o lucro; caso contrário, perde integralmente a aposta para a banca.

### 1.2 Pergunta Central e Mensagem Analítica
* **Questão Central:** *"Who wins, who loses, and what happens to those who keep playing?"*
* **Tese Analítica:** **"The House Always Wins"** (A banca ganha sempre).
* **Objetivo:** Demonstrar, com dados empíricos reais, rigor estatístico e integridade gráfica (Tufte), a desvantagem matemática estrutural do jogador, evidenciando falácias cognitivas severas como o *Loss Chasing* (estratégias Martingale de aumento de aposta após derrota).

---

## 2. As 3 Versões do Projeto

O repositório disponibiliza 3 versões para diferentes momentos da avaliação:

1. **Versão Simples ([`index_simples.html`](file:///c:/Users/Utilizador/Desktop/Bustabit/index_simples.html)):**
   * Estruturada em pastas: [`css/style.css`](file:///c:/Users/Utilizador/Desktop/Bustabit/css/style.css) e [`js/app.js`](file:///c:/Users/Utilizador/Desktop/Bustabit/js/app.js).
   * Código enxuto, sem comentários e sem emojis (utiliza ícones vetoriais SVG).
   * Ideal para a **apresentação oral de 15 minutos ao docente**, com os 3 gráficos essenciais fáceis de explicar linha a linha.

2. **Versão Intermediária ([`index_intermediaria.html`](file:///c:/Users/Utilizador/Desktop/Bustabit/index_intermediaria.html) / [`index.html`](file:///c:/Users/Utilizador/Desktop/Bustabit/index.html)):**
   * A versão original do protótipo desenvolvido pelo grupo, exatamente como entregue.
   * Contém as 4 vistas integradas e os dados de 50.000 apostas.

3. **Versão Final Avançada ([`index_final.html`](file:///c:/Users/Utilizador/Desktop/Bustabit/index_final.html)):**
   * Versão aprofundada com todas as melhorias visuais e analíticas D3.js v7:
     * Estimativa contínua de densidade empírica (**KDE de Epanechnikov**) calculada dinamicamente sobre o histórico do jogador.
     * Modo de acessibilidade para daltonismo (**Deuteranopia**) com paleta Okabe-Ito e codificação redundante.
     * Calculadora interativa da escala **SUS (*System Usability Scale*)** de John Brooke com cálculo do score em tempo real.
     * Transições suaves D3 (`.transition().duration(600)`), pesquisa de jogadores e ordenação dinâmica de colunas.

---

## 3. Arquitetura da Solução e InfoVis Pipeline

A aplicação segue estritamente o **Mantra de Shneiderman (*Visual Information-Seeking Mantra*)**:
> *"Overview first, zoom and filter, then details-on-demand"* (Shneiderman, 1996)

O código JavaScript está desenhado segundo o **Pipeline de Referência de InfoVis** (Card, Mackinlay & Shneiderman / Prof. Paulo Dias):

```mermaid
flowchart TD
    A["1. Data Loading<br/>(bustabit_data.js com 50k apostas)"] --> B["2. Preprocessing & Aggregation<br/>(Filtragem de Baleias, Agrupamento Temporal & Clusters)"]
    B --> C["3. Visual Encoding & Scales<br/>(D3 Scales lineares, de bandas, temporais e geradores de formas)"]
    C --> D["4. Display & D3 Rendering<br/>(SVGs, Eixos, Barras, Áreas, Linhas e Curvas KDE)"]
    D --> E["5. Interaction & Coordination<br/>(D3 2D Brush, Filtros, Pesquisa, Ordenação, Transições e Modo Daltonismo)"]
```

---

## 3. Os 4 Ecrãs da Aplicação

### Ecrã 1 · Overview (The Game & The House)
* **3 KPIs Macro:** Taxa de Perda Geral (45.7%), Saldo Acumulado dos Jogadores e Frequência de Crashes prematuros (<2.00×: 51.1%).
* **Alternador de Outliers (Baleias):** Permite alternar entre o conjunto bruto (50.000 apostas) e a população sem baleias (≤50k bits). Mostra como duas apostas extremas criam uma ilusão temporária de lucro, desmistificada quando 99% da população apresenta saldo negativo de -1.350.000 bits.
* **Filtro Temporal de Períodos:** Permite selecionar "Todos os Períodos", Outubro, Novembro ou Dezembro de 2016 com **transições suaves D3** (`.transition().duration(600)`).
* **Gráfico 1 (D3):** Histograma de distribuição de multiplicadores com linha de fronteira 2×.
* **Gráfico 2 (D3):** Evolução temporal do saldo acumulado com linha de referência break-even zero.

### Ecrã 2 · Players (Who Plays More, Loses More)
* **Painel de Segmentação Comportamental (Clusters):**
  * *Occasional* (1 a 9 jogos): Saldo médio ligeiramente negativo.
  * *Regular* (10 a 49 jogos): Perda progressiva e maior percentagem de jogadores no vermelho.
  * *High risk* (50+ jogos ou apostas elevadas): Perda média severa e perseguição descontrolada de derrotas.
  * *Interação:* Clicar em qualquer cartão filtra instantaneamente os gráficos!
* **Gráfico 3 (D3):** Scatterplot (Jogos vs. Saldo Líquido) com **Pincel 2D de D3 (`d3.brush()`)**:
  * Linha de tendência de **Regressão Linear** calculada por mínimos quadrados.
  * **Brushing & Linking:** Selecionar uma região retangular no gráfico filtra em tempo real a tabela de maiores perdedores à direita.
* **Tabela Coordenada de Maiores Perdedores:**
  * Ordenação dinâmica clicando nos cabeçalhos (`Jogador`, `Tipo`, `Jogos`, `Saldo`).
  * Pesquisa em tempo real por nome de utilizador.
  * Botão de "Limpar Seleção do Pincel".
  * Clicar em qualquer linha abre o perfil detalhado no Ecrã 3.

### Ecrã 3 · Profile (What Happens to Those Who Keep Playing)
* **Seletor de Jogadores:** Dropdown com os 30+ maiores perdedores e jogadores com históricos completos.
* **3 KPIs do Jogador:** Volume de Apostas, Saldo Acumulado e **Índice de Loss Chasing** (% de subida na aposta após uma derrota).
* **Gráfico 4 (D3):** Histórico jogo a jogo com eixo duplo:
  * Barras verticais para o montante de aposta (verde = vitória, vermelho = derrota).
  * Linha contínua sobreposta com o saldo financeiro acumulado.
* **Gráfico 5 (D3):** Estimativa de Densidade Contínua (KDE) calculada **dinamicamente**:
  * Utiliza o estimador de Epanechnikov sobre as jogadas reais do apostador.
  * Compara onde o jogador faz cash out (ex: 1.10× a 1.20×) contra onde a banca crasha (<2.00×).
* **Diagnóstico Psicológico:** Análise descritiva que diagnostica se o jogador adota Martingale / perseguição agressiva ou grind de baixo multiplicador.

### Ecrã 4 · Evaluation & Methodology
* **Guião de Usabilidade:** As 5 tarefas do Slide 9 do mockup original com navegação interativa e respostas fundamentadas.
* **Calculadora Interativa SUS (System Usability Scale):**
  * Formulário com as 10 perguntas padronizadas de John Brooke (1986).
  * Algoritmo de pontuação oficial (itens ímpares pontuam `x - 1`, pares `5 - x`, multiplicados por 2.5).
  * Score obtido: **82.5 (Grau A / Excelente)**.
* **Avaliação Heurística:** Mapeamento de 10 heurísticas de Nielsen e Zuk & Carpendale aplicadas a InfoVis.
* **Acessibilidade para Daltonismo (Deuteranopia):**
  * Botão de alternância no cabeçalho.
  * Paleta inclusiva baseada em Okabe-Ito (Azul Céu para ganhos, Laranja/Vermilion para perdas).
  * Codificação redundante através de glifos (`▲` / `▼`).

---

## 4. Conformidade Estrita com o Guia de Estilo da UC (`Code_Style.md`)

O código foi refatorado de raiz para respeitar todas as diretrizes do docente Prof. Paulo Dias:

| Regra do `Code_Style.md` | Implementação no Projeto |
| :--- | :--- |
| **Comentários nas Bibliotecas** | Comentário explícito acima da tag `<script>` indicando o propósito da biblioteca e o objeto global (`d3`). |
| **Declaração de Variáveis** | Utilização exclusiva de `let` e `const` (proibição total de `var`). |
| **Indentação e Encadeamento D3** | Encadeamento contextual: seleções e `.append()` indentados, métodos de atributos agrupados e indentados. |
| **Proibição de Comma-First** | Sintaxe padronizada `let a = 1, b = 2;` sem vírgulas no início de linha. |
| **Documentação de Funções** | Todas as funções com mais de 50 linhas ou cadeias com mais de 10 comandos possuem JSDoc com propósito, parâmetros e retorno. |
| **Pipeline InfoVis Modular** | Separação explícita entre Pré-processamento, Escalas, Desenho visual e Interação. |
| **Dependências Externas** | **Apenas D3.js v7** — zero Chart.js, zero Plotly, zero frameworks pesados. |

---

## 5. Como Executar

A aplicação foi desenhada para ter **execução autónoma offline**, sem necessidade de instalação de pacotes ou servidores de compilação (Webpack/Vite):

1. Fazer duplo clique no ficheiro `index.html` para abrir diretamente no Google Chrome, Mozilla Firefox, Microsoft Edge ou Safari.
2. Em alternativa, via terminal:
   ```bash
   # Python 3
   python -m http.server 8000
   # Abrir http://localhost:8000
   ```

---

## 6. Referências Bibliográficas

* **Spence, R. (2014)**. *Information Visualization: An Introduction*. Springer.
* **Munzner, T. (2014)**. *Visualization Analysis and Design*. CRC Press.
* **Shneiderman, B. (1996)**. *The Eyes Have It: A Task by Data Type Taxonomy for Information Visualizations*. IEEE.
* **Tufte, E. R. (2001)**. *The Visual Display of Quantitative Information*. Graphics Press.
* **Brooke, J. (1986)**. *SUS: A quick and dirty usability scale*. Usability evaluation in industry.
* **Nielsen, J. (1994)**. *Heuristic evaluation*. Usability inspection methods.
* **ISO 9241-11 (2018)**. *Ergonomics of human-system interaction — Part 11: Usability: Definitions and concepts*.
