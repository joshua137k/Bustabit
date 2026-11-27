# Guião de Apresentação · Bustabit: The House Always Wins

**Unidade Curricular:** Visualização de Informação 2026/2027 · DETI — Universidade de Aveiro  
**Grupo:** TP2 · Joshua Dourado (115799) & Alexandre Sousa (119030) · **Docente:** Prof. Paulo Dias  
**Duração Alvo:** `10:00 min` de apresentação + Vídeo Demo + `5:00 min` de Q&A  
**Oradores:** **X** = Alexandre Sousa | **J** = Joshua Dourado

---

## Mapa de Blocos e Controlo de Tempo

| Bloco | Slides | Orador | Tema | Duração | Tempo Acumulado |
| :--- | :---: | :---: | :--- | :---: | :---: |
| **1. Problema & Dados** | 1 – 4 | **X (Alexandre)** | Capa, estrutura, dataset (50k apostas, `NA → −Bet`, baleias), utilizadores-alvo e 4 questões | ~2:40 | 00:00 – 02:40 |
| **2. Design & Overview** | 5 – 8 | **J (Joshua)** | Iteração 1 (mockup + 5 tarefas), arquitetura Shneiderman (D3.js v7), Fig. 1 (espelhada) e Figs. 2–3 (baleias/outliers) | ~2:40 | 02:40 – 05:20 |
| **3. Padrões & Raio-X** | 9 – 11 | **X (Alexandre)** | Sep. 2 (estatísticas/rankings), Sep. 3 (Fig. 6 *False Security* + `d3.brush`), Sep. 4 (Fig. 7 *Loss Chasing* + `d3.brushX`) | ~2:15 | 05:20 – 07:35 |
| **4. Avaliação & Conclusões** | 12 – 13 | **J (Joshua)** | Iteração 2 (avaliação heurística + testes finais SUS) e conclusões empíricas (`−1,29M`, `43,2%`, `40,2%`) | ~1:20 | 07:35 – 08:55 |
| **5. Transparência & Fecho** | 14 / 15 | **X (14) → J (15)** | Stack, divulgação de IA e 50/50 (X) → Obrigado, transição para vídeo demo e perguntas (J) | ~1:05 | 08:55 – 10:00 |

---

## Bloco 1 · Problema & Dados (`00:00 – 02:40`) — **Alexandre (X)**

### Slide 1 · Capa (`00:00 – 00:20` · 20s) — **X (Alexandre)**
> **Fala:**
> «Bom dia/boa tarde a todos. Eu sou o Alexandre Sousa e, em conjunto com o Joshua Dourado, apresentamos o nosso projeto de Visualização de Informação: **“Bustabit: The House Always Wins”**, uma aplicação interativa construída integralmente em **D3.js v7** sobre 50.000 apostas reais de *crash gambling*.»

### Slide 2 · Presentation Outline (`00:20 – 00:45` · 25s) — **X (Alexandre)**
> **Fala:**
> «A nossa apresentação está organizada em 4 momentos: começamos pelos **dados reais e pelo contexto familiar** que motivou o projeto; de seguida, o Joshua explica o **processo iterativo** e a **visão global** da aplicação; voltamos depois aos **padrões comportamentais e ao Raio-X individual**; e fechamos com a **avaliação heurística, testes finais, conclusões empíricas e transparência** do desenvolvimento.»

### Slide 3 · Dataset & Public Source (`00:45 – 01:40` · 55s) — **X (Alexandre)**
> **Fala:**
> «Trabalhámos com um dataset real do Kaggle composto por **50.000 apostas**, distribuídas por **42.152 rondas únicas** e **4.149 jogadores**, recolhidas ao longo de 41 dias entre outubro e dezembro de 2016.
>
> A mecânica do Bustabit é muito simples: em cada ronda, um multiplicador começa em **1,00×** e sobe até rebentar — o *BustedAt* — num instante imprevisível. Quem faz *Cash Out* antes do corte recolhe o ganho; quem não sai a tempo perde **100% da aposta**.
>
> No pré-processamento tomámos duas decisões críticas de rigor: primeiro, todos os registos com `CashedOut = NA` não são dados em falta — são derrotas totais e foram tratados rigorosamente como **`−Bet`**; segundo, em vez de apagar *outliers*, mantivemos transparência total sobre as **493 apostas gigantes acima de 50.000 bits** — menos de 1% da amostra — permitindo alternar com e sem baleias.»
>
> *Dica visual:* Apontar para `50,000` à esquerda e para os 2 primeiros bullets de *Critical Data Preprocessing*.

### Slide 4 · Users, Context & Objectives (`01:40 – 02:40` · 60s) — **X (Alexandre)**
> **Fala:**
> «Seguindo o enquadramento centrado no utilizador de Munzner (*Who, Why, What, How*), definimos como **utilizadores primários familiares de apostadores** — pessoas sem formação em estatística nem criptomoedas que ouvem frequentemente a frase **“eu ganho a maioria das vezes”** — e como utilizadores secundários os próprios jogadores.
>
> Por isso, adotámos uma estética sóbria, inspirada no relatório trimestral do **SRIJ**, integrando também contactos de apoio como a Linha Vida 1414 e a SOS Jogador.
>
> A pergunta central — *“Quem ganha, quem perde e o que acontece a quem continua a jogar?”* — desdobra-se em **4 questões visuais**: onde rebenta o jogo face a onde os jogadores saem; como evolui o saldo coletivo com e sem baleias; se ganhar mais de 50% das vezes garante lucro; e como detetar a escalada de apostas após derrota, o *Loss Chasing*.
>
> Passo agora a palavra ao Joshua para explicar como desenhámos e iterámos esta solução.»

---

## Bloco 2 · Design & Overview (`02:40 – 05:20`) — **Joshua (J)**

### Slide 5 · Iteration 1 · Design & Classmate Testing (`02:40 – 03:20` · 40s) — **J (Joshua)**
> **Fala:**
> «Obrigado, Alexandre. Na **Iteração 1**, começámos por um protótipo de baixa fidelidade (`Mockup_Bustabit_EN`) estruturado em três ecrãs — *Overview*, *Players* e *Profile* — e testámo-lo em aula com colegas através de **5 tarefas concretas**, desde identificar a frequência de *crashes* abaixo de 2× até detetar escaladas após perda.
>
> Esse teste revelou **3 melhorias decisivas** para a Iteração 2:
> 1. Termos como *bits*, *Cash Out* e *symlog* geraram dúvidas — acrescentámos **modais contextuais «i»** e linguagem simples;
> 2. O saldo bruto positivo (**+2,29M**) confundia os utilizadores — criámos o alternador explícito **“Sem Baleias vs. Todas”**;
> 3. A sobreposição de pontos em 0%, 50% e 100% dificultava a leitura — introduzimos **presets comportamentais** e a opção de separar empates.»

### Slide 6 · Architecture & Visualization Techniques (`03:20 – 03:55` · 35s) — **J (Joshua)**
> **Fala:**
> «A versão final evoluiu para **4 separadores ligados**, guiados pelo **Mantra de Shneiderman**:
> - **Overview First** nos Separadores 1 e 2, com o diagnóstico global (Figs. 1 a 3) e a distribuição de atividade e rankings (Figs. 4 e 5);
> - **Zoom & Filter** no Separador 3, para explorar os 4.149 jogadores por padrões comportamentais com `d3.brush` 2D e pesquisa;
> - e **Details on Demand** no Separador 4, o Raio-X individual com Semáforo Familiar e mini-mapa de *zoom* `d3.brushX`.
>
> Todo o código foi desenvolvido em **D3.js v7 puro**, sem bibliotecas externas de gráficos, sobre o CSV real e com paleta acessível **Okabe-Ito**.»

### Slide 7 · Tab 1 · Initial Diagnosis — Fig. 1 (`03:55 – 04:40` · 45s) — **J (Joshua)**
> **Fala:**
> «No Separador 1, a **Fig. 1** resolve imediatamente o paradoxo do *“eu ganho quase sempre”* através de um gráfico de **barras espelhadas**: em cima, a azul, onde os jogadores retiram quando ganham; em baixo, a laranja, onde o jogo efetivamente rebenta.
>
> De facto, **57,5% das apostas terminam em vitória**, mas **69,4% das saídas acontecem antes de 1,50×** — com mediana em **1,21×**, ou seja, um lucro típico de apenas **+23%**.
>
> Em contraste, **51,1% das rondas rebentam antes dos 2,00×**, incluindo **889 rondas (2,1%) que cortam instantaneamente a ≤1,00×**, onde é matematicamente impossível retirar. Como cada derrota tira 100% da aposta, **basta 1 derrota para apagar 4 a 5 vitórias típicas**. Além disso, clicar em qualquer barra funciona como *cross-filter* direto para o Separador 3.»
>
> *Dica visual:* Apontar primeiro para a barra azul `45,6%` (`1,01–1,20×`), depois para o corte instantâneo `2,1%` (`≤1,00×`).

### Slide 8 · Tab 1 · Statistical Transparency — Figs. 2 & 3 (`04:40 – 05:20` · 40s) — **J (Joshua)**
> **Fala:**
> «Logo abaixo, as **Figs. 2 e 3** garantem transparência estatística sobre os *outliers*.
>
> Na **Fig. 2**, mostramos que o saldo bruto positivo (+2,29M) é uma ilusão criada por apenas **493 apostas gigantes** (>50k bits). Assim que olhamos para os **99% de jogadas comuns**, a curva afunda de forma persistente até **−1,29M bits**.
>
> Na **Fig. 3**, em vez de eliminar *outliers* por frequência de jogo, as barras centrais mostram a média negativa dos **98% comuns** (`|saldo| ≤ 100k`), enquanto as faixas laterais preservam cada extremo acima de 100k como uma **bolinha clicável** com o valor real — como o `Alexy (−1,47M)` ou o `allg1124 (+3,18M)` — que abre diretamente o respetivo Raio-X.
>
> Passo de novo ao Alexandre para mostrar as estatísticas, os padrões e o Raio-X.»

---

## Bloco 3 · Padrões & Raio-X (`05:20 – 07:35`) — **Alexandre (X)**

### Slide 9 · Tab 2 · Statistics & Rankings (`05:20 – 05:55` · 35s) — **X (Alexandre)**
> **Fala:**
> «Para simplificar a transição entre o resumo global e o gráfico de dispersão, criámos o **Separador 2 — Estatísticas e Rankings**, que responde de forma direta a *“quantos jogadores fizeram mais?”*.
>
> Na **Fig. 4**, vemos que a maioria das contas apenas testa o jogo em poucas rondas — mais de 2.300 jogaram até 4 vezes —, mas o risco concentra-se nos **643 jogadores habituais (≥20 rondas, 15,5%)**.
>
> Destacam-se ainda **774 pessoas que estiveram a lucrar e acabaram no prejuízo** e **169 contas** com apostas individuais acima de 50.000 bits. Este separador inclui também a Fig. 5 (contagem por padrão de risco) e 3 rankings Top-8 clicáveis; qualquer barra filtra automaticamente o Separador 3.»

### Slide 10 · Tab 3 · Explore Patterns — Fig. 6 (`05:55 – 06:45` · 50s) — **X (Alexandre)**
> **Fala:**
> «No **Separador 3 (Fig. 6)** mapeamos todos os **4.149 jogadores reais**, cruzando a taxa de vitórias no eixo horizontal com o saldo real no eixo vertical.
>
> O achado mais forte está no **Quadrante da «Falsa Segurança»**, em baixo à direita: jogadores que ganham **50% ou mais das apostas** mas terminam a perder dinheiro. Isto acontece a **655 de 2.646 jogadores no total**, e a **43,2% dos habituais (177 em 410)**!
>
> Ao nível da codificação visual, garantimos separação semântica rigorosa: a **cor** codifica exclusivamente lucro (azul) vs. prejuízo (laranja), e a **forma** codifica o perfil de risco (`▲` Alto Risco, `●` Moderado, `■` Ocasional). O utilizador pode alternar entre escala `symlog` (com bandas por década) e **% ROI linear**, usar o **`d3.brush()` 2D** ligado à tabela e aos KPIs, aplicar 7 *presets* de risco, pesquisar qualquer nome ou comparar dois jogadores lado a lado.»
>
> *Dica visual:* Apontar para o quadrante inferior direito (`QUADRANTE «FALSA SEGURANÇA»`) e para os casos `maras` e `meanmachine1`.

### Slide 11 · Tab 4 · Player X-Ray — Fig. 7 (`06:45 – 07:35` · 50s) — **X (Alexandre)**
> **Fala:**
> «Ao clicar num jogador — por exemplo o **`meanmachine1`** — abrimos o **Separador 4: Raio-X Individual**. Este caso ilustra perfeitamente a Falsa Segurança: em **107 jogadas**, ganhou **75,7% das vezes**, mas terminou com **−60.860 bits** de prejuízo após uma escalada que chegou a **250.000 bits** numa única ronda.
>
> A **Fig. 7** sincroniza dois painéis com *crosshair* partilhado: em cima, o valor apostado em cada jogada, assinalando com **triângulos âmbar (`▲`)** sempre que o jogador aumentou a aposta logo após perder (*Loss Chasing* / Martingale); em baixo, o impacto imediato no saldo acumulado.
>
> Para históricos longos (>45 jogadas), ativa-se automaticamente um **mini-mapa `d3.brushX()`** para fazer *zoom*. O separador inclui ainda o Semáforo Familiar, a **Fig. 8** (`CashedOut` vs. `BustedAt`) e um aviso automático para amostras curtas (<5 jogadas).
>
> Devolvo agora ao Joshua para apresentar a avaliação e as conclusões.»

---

## Bloco 4 · Avaliação & Conclusões (`07:35 – 08:55`) — **Joshua (J)**

### Slide 12 · Iteration 2 · Heuristic Evaluation & Final Tests (`07:35 – 08:20` · 45s) — **J (Joshua)**
> **Fala:**
> «Na **Iteração 2**, realizámos uma **avaliação heurística** baseada em Nielsen, Zuk & Carpendale e Tufte, que nos permitiu corrigir **4 riscos concretos**:
> 1. **Consistência semântica** na Fig. 6, separando estritamente cor (lucro/prejuízo) de forma (nível de risco);
> 2. **Honestidade de escala**, adicionando bandas por década na `symlog`, aviso explícito e alternativa linear em `% ROI`;
> 3. **Coerência de contagens** na Falsa Segurança, distinguindo o total (`655/2.646`) dos habituais (`177/410`);
> 4. **Acessibilidade e rigor**, com paleta Okabe-Ito, distinção entre *Tilt* e amplitude de aposta, e salvaguarda para menos de 5 jogadas.
>
> Nos **testes finais** com colegas e utilizadores não-técnicos, todas as 5 tarefas foram concluídas com sucesso, verificando-se compreensão autónoma da mensagem principal, navegação fluida entre os separadores, um **SUS de ~82,5 (Grau A)** e zero erros funcionais no browser.»

### Slide 13 · Empirical Conclusions (`08:20 – 08:55` · 35s) — **J (Joshua)**
> **Fala:**
> «Em síntese, os 50.000 registos reais confirmam que **a casa ganha sempre — pela combinação de assimetria matemática e escalada comportamental**, resumida em três números:
> - **`−1,29M bits`** perdidos nos 99% de apostas comuns (mascarados por 493 baleias);
> - **`43,2%`** dos jogadores habituais com ≥50% de vitórias ainda terminam no prejuízo, porque 1 derrota apaga 4 a 5 vitórias;
> - e **`40,2%`** sobem a aposta logo após perder — contra `35,5%` após ganhar — atingindo em casos críticos como o `Alexy` uma escalada média de **+259%** e **−1,47M bits** de perda.
>
> Passo ao Alexandre para a nota de transparência e divisão do trabalho.»

---

## Bloco 5 · Transparência & Fecho (`08:55 – 10:00`) — **Alexandre (14) → Joshua (15)**

### Slide 14 · Transparency, Ethics & Team (`08:55 – 09:35` · 40s) — **X (Alexandre)**
> **Fala:**
> «Para total transparência académica: todo o código da aplicação é original em **HTML5, CSS3 e JavaScript ES6+**, tendo como única biblioteca externa uma cópia local oficial de **D3.js v7**, com estilo editorial inspirado no relatório SRIJ 2T 2026 e instruções completas no README.
>
> Declaramos também explicitamente o uso de ferramentas de IA (**Gemini / Antigravity**) como apoio na refatoração de código D3.js, auditoria estatística do CSV, revisão heurística e estruturação dos slides — assumindo os autores a validação integral de todos os dados, código, visualizações e conclusões.
>
> O trabalho foi distribuído de forma equilibrada **50% / 50%**: o Joshua focou-se nos dados, D3.js, avaliação e demonstração, e eu no design centrado no utilizador, D3.js, testes e slides.»

### Slide 15 · Thank You! (`09:35 – 10:00` · 25s) — **J (Joshua)**
> **Fala:**
> «Muito obrigado pela vossa atenção! Vamos agora passar ao **vídeo de demonstração interativa** da aplicação — e ficamos totalmente disponíveis para responder às vossas perguntas.»

---

## Checklist Rápido & Respostas Preparadas para Q&A (`5 min`)

### Antes de Começar
- [ ] Confirmar quem controla a passagem de slides (sugestão: quem está a falar ou 1 pessoa dedicada com sinal discreto).
- [ ] Ter o vídeo de demonstração aberto e pronto em ecrã inteiro (e a pasta `docs/` pronta via servidor local caso o docente peça exploração ao vivo).
- [ ] Respeitar o ritmo dos marcos: **02:40** (troca para J), **05:20** (troca para X), **07:35** (troca para J), **08:55** (Slide 14 X → Slide 15 J).

### 5 Perguntas Prováveis do Docente (e Respostas Curtas)
1. **«Porque usaram escala `symlog` na Fig. 6 se pode distorcer distâncias?»**
   > *Resposta:* «Exatamente por isso não a deixámos sozinha: os saldos variam de poucos bits a `+3,18M`, tornando uma escala linear ilegível para 98% das contas. Para garantir honestidade visual (Tufte), desenhámos bandas de fundo por década (`×10`), aviso explícito e um seletor instantâneo para **`% ROI linear`**, que elimina qualquer compressão logarítmica.»
2. **«Porque não removeram os outliers das visualizações?»**
   > *Resposta:* «Remover *outliers* sem avisar esconde informação real do dataset. Na Fig. 2 oferecemos o alternador explícito *Sem Baleias vs. Todas* (mostrando as 493 apostas `>50k`); na Fig. 3 mostramos a média dos 98% comuns em barra **e** cada outlier `>100k` como bolinha clicável com valor real; e na vista linear da Fig. 6 os extremos surgem destacados na borda superior.»
3. **«Como trataram os valores `NA` em `CashedOut` e `Profit`?»**
   > *Resposta:* «No formato do dataset Bustabit, `CashedOut = NA` significa que o jogo rebentou antes de o jogador retirar. Ignorar esses registos enviesaria totalmente os resultados para lucro; por isso, cada `NA` é contabilizado rigorosamente como perda de 100% da aposta (`Profit = −Bet`).»
4. **«Os dados são apenas 41 dias — até que ponto podem generalizar?»**
   > *Resposta:* «Temos esse cuidado explícito na aplicação: nunca afirmamos que o saldo da amostra equivale ao saldo de toda a vida do jogador. Aliás, no Raio-X (Separador 4), contas com menos de 5 jogadas mostram automaticamente um aviso de amostra curta, desaconselhando inferências de padrão comportamental.»
5. **«Porque criaram 4 separadores em vez dos 3 originais do mockup?»**
   > *Resposta:* «Na Iteração 1 o ecrã intermédio concentrava demasiada informação (estatísticas agregadas, dispersão, filtros e tabela). Dividir em **Sep. 2 (Estatísticas & Rankings)** e **Sep. 3 (Explorar Padrões)** reduziu a carga cognitiva e tornou mais natural responder primeiro a *“quantos jogadores fizeram mais?”* antes de filtrar padrões individuais.»
