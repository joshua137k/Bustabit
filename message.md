

### 🔄 Mapa da Dinâmica Intercalada (~11–12 min)
1. **Turno 1 · Alexandre (Slides 1–5):** Abertura, Motivação, o Fosso Expressividade–Concisão e Estado da Arte.
2. **Turno 2 · Joshua (Slides 6–9):** A Gramática Visual (Unit Spec, Tipos de Dados e Álgebra de Vistas: Layer, Concat, Facet, Repeat).
3. **Turno 3 · Alexandre (Slides 10–12):** A Gramática de Interação (Abstração *Selection*, *Transforms* e *Selection-Driven Encodings*).
4. **Turno 4 · Joshua (Slides 13–16):** *Resolving Brushes* em Multivistas, Arquitetura do Compilador e Avaliação com Exemplos Canónicos.
5. **Turno Final Partilhado · Alexandre + Joshua (Slides 17–19):** Ligação à Cadeira (Alexandre) e Conclusões, Opinião Crítica e Limitações (Joshua).

*(Nota: Se preferirem começar pelo Joshua no Turno 1 e inverter, funciona exatamente igual!)*

---

## 🎙️ GUIÃO INTERCALADO PASSO A PASSO

### 🔹 TURNO 1: ALEXANDRE (Slides 1 a 5 — Contexto e Motivação)

#### **Slide 1 & 2 — Capa e Índice (0:00 – 0:45)**
> **Alexandre:** "Bom dia/Boa tarde Professor e colegas. Eu sou o Alexandre Sousa e, juntamente com o Joshua Dourado, vamos apresentar o artigo *'Vega-Lite: A Grammar of Interactive Graphics'*, de Arvind Satyanarayan, Dominik Moritz, Kanit Wongsuphasawat e Jeffrey Heer, publicado na IEEE InfoVis em 2017.
> Vamos guiar-vos por quatro momentos: primeiro o contexto e o problema que motivou o artigo; depois a gramática visual e álgebra de vistas; de seguida o modelo declarativo de interação e o compilador; e por fim a avaliação e a nossa crítica ligada aos conceitos da cadeira."

#### **Slide 3 — 1. Context & Motivation (0:45 – 1:30)**
> **Alexandre:** "Porque é que escolhemos este artigo e porque é que ele é tão relevante? O Vega-Lite é o motor por trás de ferramentas que muitos de nós usamos em Python, como o **Altair**, e de sistemas de exploração como o **Voyager**, além de ser hoje o formato JSON de referência para gerar visualizações na web e através de LLMs.
> O grande avanço do artigo é propor a **primeira gramática declarativa de alto nível para gráficos interativos**. Como vemos na Figura 1 em baixo, permite especificar vistas sobrepostas, *small multiples*, *brushing & linking* e *cross-filtering* em poucas dezenas de linhas — cerca de **10 vezes mais conciso** do que em Vega ou D3.js."

#### **Slide 4 — The Expressiveness–Conciseness Gap (1:30 – 2:15)**
> **Alexandre:** "Os autores partem de uma tensão clássica: o fosso entre **expressividade e concisão**.
> Ferramentas de **baixo nível** como o D3.js e o Vega dão controlo total sobre os gráficos, mas têm baixa concisão: obrigam a escrever dezenas de linhas e *callbacks* imperativos para cada técnica de interação.
> Por outro lado, ferramentas de **alto nível** como o ggplot2 ou o Tableau (Polaris) são muito concisas graças a *smart defaults*, mas têm uma expressividade interativa muito limitada — oferecem apenas gráficos estáticos ou *widgets* e técnicas pré-definidas.
> O Vega-Lite preenche exatamente este espaço ao juntar **seleções compostas** a uma **álgebra de vistas**."

#### **Slide 5 — Related Work: Visualization Grammars (2:15 – 2:55)**
> **Alexandre:** "Resumindo o estado da arte nesta tabela: vemos que tanto a Gramática de Gráficos de Wilkinson como o ggplot2 são estáticos e limitados a *facets*. O Tableau usa uma álgebra de tabelas mas trata a interação fora da gramática. Já o D3.js e o Reactive Vega permitem interação customizada, mas à custa de especificações muito verbosas. O **Vega-Lite** consegue pela primeira vez juntar alta concisão em JSON, uma álgebra completa de multivistas e interação declarativa. Passo agora ao Joshua para explicar como funciona a base desta gramática visual."

---

### 🔹 TURNO 2: JOSHUA (Slides 6 a 9 — Gramática de Gráficos e Álgebra de Vistas)

#### **Slide 6 — 2. Grammar of Graphics: The Unit Specification (2:55 – 3:45)**
> **Joshua:** "Obrigado, Alexandre. Antes de podermos interagir com uma visualização, precisamos de a estruturar. No Vega-Lite, o bloco atómico é a **Unit Specification**, que descreve um único gráfico cartesiano através de quatro componentes: **data** (uma tabela relacional), **transforms** (como *binning*, agregação ou filtragem), **mark** (a marca geométrica: barra, linha, área, ponto) e **encodings** (que mapeiam atributos para canais visuais como $x, y$, cor ou tamanho).
> Um ponto-chave que liga diretamente à matéria da nossa cadeira é que cada canal exige o tipo de dado explícito: **Quantitativo (Q)**, **Temporal (T)**, **Ordinal (O)** ou **Nominal (N)**. Com base no par *(canal, tipo)*, o compilador infere automaticamente escalas, eixos e paletas — por exemplo, uma rampa de luminância para dados Quantitativos e matizes distintos (*categorical hues*) para dados Nominais."

#### **Slide 7 — Progressive Refinement (3:45 – 4:25)**
> **Joshua:** "Esta inferência permite explorar dados de forma progressiva mudando apenas poucas linhas de JSON. Aqui na Figura 2 vemos o mesmo *dataset* meteorológico representado de três formas: em **(a)** um gráfico de linhas com agregação temporal por mês e média da temperatura; em **(b)** um *scatterplot* com *binning* nos dois eixos onde o tamanho do círculo codifica a contagem (`count(*)`); e em **(c)** um gráfico de barras onde basta adicionar o atributo nominal `weather` ao canal de cor para o Vega-Lite empilhar as barras automaticamente."

#### **Slide 8 — View Algebra: Layer & Concat (4:25 – 5:00)**
> **Joshua:** "A partir de várias *unit specs*, o Vega-Lite introduz uma **álgebra de composição de vistas** com quatro operadores.
> Os dois primeiros são o **Layer** e o **Concat**. O `layer` sobrepõe múltiplos gráficos unitários no mesmo sistema de eixos — partilhando escalas por defeito, ou criando um gráfico de duplo eixo se definirmos a resolução como `independent`, como vemos na Figura 3(a). Já o `hconcat` e `vconcat` colocam vistas distintas lado a lado ou na vertical (Figura 3b), unificando eixos sempre que os canais alinhados usam o mesmo campo."

#### **Slide 9 — View Algebra II: Facet & Repeat (5:00 – 5:40)**
> **Joshua:** "Os outros dois operadores criam grelhas de *small multiples*, mas atuam de forma diferente sobre os dados:
> O **Facet** divide **um único dataset** pelos valores distintos de um atributo categórico — na Figura 4(a), um sub-gráfico por cidade — partilhando escalas quantitativas por defeito para facilitar a comparação.
> Já o **Repeat** mantém o **dataset completo** em cada célula, mas faz um ciclo sobre uma lista de atributos diferentes — na Figura 4(b), um gráfico para temperatura máxima e outro para precipitação. É este operador `repeat` que nos permite criar matrizes de dispersão (SPLOM) em meia dúzia de linhas. Agora o Alexandre vai mostrar como é que o Vega-Lite dá vida a estas vistas com a gramática de interação."

---

### 🔹 TURNO 3: ALEXANDRE (Slides 10 a 12 — A Gramática de Interação)

#### **Slide 10 — 3. Interaction & Compiler: The Selection Abstraction (5:40 – 6:30)**
> **Alexandre:** "Pegando nas vistas que o Joshua acabou de mostrar, como é que o Vega-Lite adiciona interação sem usar *callbacks*? Através da abstração **Selection**. Uma seleção é definida por três conceitos: os **backing points** (o conjunto mínimo de pontos guardados no domínio dos dados), uma **função predicado** (que avalia se um registo pertence ou não à seleção) e os **eventos DOM** que a atualizam.
> Há três tipos básicos de seleção:
> * **01 Point**: guarda um único ponto de dados, ativado por defeito com um `click`;
> * **02 List**: guarda uma lista discreta de pontos, ativada por defeito com `shift+click`;
> * **03 Interval**: guarda apenas o mínimo e o máximo de uma escala contínua, gerando automaticamente uma caixa de *brush* quando arrastamos o rato.
> Na Figura 5 vemos a flexibilidade disto: mudando apenas o `type` ou o evento `on: mouseover`, passamos de um clique simples para uma seleção múltipla ou para um efeito *paintbrush*."

#### **Slide 11 — Selection Transforms (6:30 – 7:15)**
> **Alexandre:** "Para tornar as seleções ainda mais expressivas, o Vega-Lite define **cinco transformações de seleção** que manipulam os *backing points* ou o predicado:
> 1. **Project**: altera o predicado para comparar apenas certos atributos ou canais — na Figura 6(c) em cima, projetar apenas em `x` ou `y` restringe o *brush* retangular a uma única dimensão;
> 2. **Toggle**: adiciona ou remove elementos numa seleção do tipo `list`;
> 3. **Translate**: aplica um deslocamento (*offset*) aos pontos da seleção, o que permite mover a caixa do *brush* (Figura 6b) ou fazer *pan* do gráfico;
> 4. **Zoom**: aplica um fator de escala ao intervalo selecionado;
> 5. **Nearest**: calcula uma decomposição de Voronoi para selecionar automaticamente o ponto mais próximo do rato, sem exigir que o utilizador acerte exatamente em cima do círculo."

#### **Slide 12 — Selection-Driven Encodings (7:15 – 8:00)**
> **Alexandre:** "Depois de declarada, a seleção parametriza os *encodings* visuais de três formas:
> 1. **Conditional Encoding**: aplica uma lógica `if-then-else` num canal — por exemplo, manter a cor dos pontos selecionados e pôr os restantes a cinzento;
> 2. **Data Filtering**: usa o predicado para filtrar os dados de outra vista (`filterWith`);
> 3. **Scale Extents**: usa a seleção para definir diretamente o domínio (`domain`) de uma escala.
> Na Figura 7 vemos um caso muito interessante: se inicializarmos uma seleção `interval` com as escalas do gráfico (`"init": {"scales": true}`), os operadores `translate` e `zoom` passam a fazer **Pan & Zoom** do *scatterplot*. E para não entrar em conflito com o *brush*, basta distinguir os eventos com `[!event.shiftKey]` para *pan* e `[event.shiftKey]` para *brush*. Passo de novo ao Joshua para ver o que acontece quando juntamos estas seleções em multivistas e como o compilador otimiza tudo isto."

---

### 🔹 TURNO 4: JOSHUA (Slides 13 a 16 — Resolução, Compilador e Avaliação)

#### **Slide 13 — Resolving Brushes (8:00 – 8:50)**
> **Joshua:** "Quando pegamos naquele *scatterplot* interativo que o Alexandre explicou e o colocamos dentro de um operador `repeat` para criar uma matriz de dispersão (SPLOM), surge uma ambiguidade: se o utilizador fizer um *brush* numa célula, existe um único *brush* para toda a matriz ou um por célula?
> O Vega-Lite resolve isto com o parâmetro **resolve** (Figura 8):
> * Por defeito é **single**: existe apenas um *brush* global; desenhar numa célula apaga o anterior (8a);
> * Com **independent**: cada célula mantém o seu próprio *brush* e destaca apenas os seus pontos (8b);
> * Com **union** ou **intersect**: cada célula tem o seu *brush*, e um ponto é destacado em toda a matriz se cair em *qualquer* um dos *brushes* (`union`, 8c) ou na *interseção* de todos (`intersect`, 8d);
> * E temos ainda as variantes **`union_others` e `intersect_others`**, que aplicam o filtro a todas as vistas *exceto* à célula onde estamos a interagir — o que é essencial para fazer *cross-filtering*."

#### **Slide 14 — Vega-Lite Compiler Architecture (8:50 – 9:35)**
> **Joshua:** "Como é que esta especificação de alto nível é transformada em código eficiente? O compilador do Vega-Lite traduz o JSON para uma especificação de baixo nível do **Reactive Vega** através de 4 etapas:
> 1. **Parse**: ingere o JSON e resolve os *smart defaults* usando regras percetuais;
> 2. **Build**: constrói uma árvore de modelos e componentes internos (`Data`, `Scale`, `Mark`, `Selection`, `Layout`);
> 3. **Merge**: percorre a árvore *bottom-up* e usa *hashes* para fundir componentes redundantes. Isto é crucial para a performance: numa SPLOM de $N \times N$, reduz o número de escalas de $2N^2$ para apenas $2N$ e garante que o *dataset* é carregado e agregado uma única vez;
> 4. **Assemble**: gera finalmente os sinais reativos e fluxos de dados em Vega."

#### **Slide 15 — 4. Evaluation & Critique: Canonical Examples (9:35 – 10:15)**
> **Joshua:** "Para avaliar a gramática, os autores recriam visualizações interativas clássicas mostrando a redução drástica de código:
> À esquerda (Figura 9a), um **Overview + Detail** em apenas 33 linhas de JSON: duas vistas concatenadas verticalmente (`vconcat`), onde a seleção `region` criada no gráfico de topo é passada diretamente como `"domain"` da escala $x$ do gráfico de detalhe em baixo.
> À direita (Figura 9b), um **Interactive Index Chart** em 28 linhas: usa uma seleção `point` no `mousemove` com Voronoi (`nearest: true`) que alimenta uma transformação `lookup` e recalcula em tempo real o ganho percentual de todas as ações face ao dia apontado pela linha vertical vermelha."

#### **Slide 16 — Cross-Filtering & Expressiveness (10:15 – 10:50)**
> **Joshua:** "Outro exemplo poderoso é o **Cross-filtering** em histogramas (Figura 10): usando `repeat` e `"resolve": "intersect_others"`, arrastar um intervalo num histograma filtra e re-agrega instantaneamente os outros dois.
> Na Figura 11, para evitar que o utilizador perca a noção da distribuição global ao filtrar, basta combinar o `repeat` com o operador `layer`: a camada base mostra o total a azul e a segunda camada sobrepõe os dados filtrados pela seleção a amarelo. Com isto, os autores demonstram que o Vega-Lite cobre as **7 categorias da taxonomia de interação de Yi et al.**, sendo uma ordem de grandeza mais conciso que o Vega."

---

### 🔹 TURNO FINAL PARTILHADO: ALEXANDRE + JOSHUA (Slides 17 a 19 — Síntese da UC e Crítica)

#### **Slide 17 — Connection to Course Concepts (10:50 – 11:25)**
> **Alexandre:** "Para fechar, quisemos ligar explicitamente o Vega-Lite aos modelos teóricos que estudámos nas aulas de Visualização de Informação:
> Primeiro, no **Modelo de Referência de Card, Mackinlay & Shneiderman (1999)**, as *Selections* do Vega-Lite materializam exatamente os arcos de retorno da interação humana: uma seleção pode alimentar uma transformação de dados (`filterWith`), um mapeamento visual (cor condicional) ou uma transformação de vista (`scale domain`).
> Segundo, suporta diretamente o **Mantra de Shneiderman**: *Overview first* com `layer` e `facet`, *Zoom & Filter* com `selections`, e *Details on demand* com `nearest` e `lookup`.
> Além disso, incorpora a **Eficácia Percetual** nos *smart defaults* do compilador e exemplifica na perfeição o **Modelo Aninhado de Munzner**, ao separar o desenho do *Idiom* (em Vega-Lite) da complexidade do *Algorithm* (gerado para o Reactive Vega)."

#### **Slide 18 & 19 — Conclusions, Critical Opinion & Bibliography (11:25 – 12:00)**
> **Joshua:** "Em conclusão, na nossa **opinião crítica**, o Vega-Lite resolveu de forma exemplar o *trade-off* entre concisão e expressividade. Nós sentimos exatamente esta diferença no nosso projeto prático em **D3.js** (sobre o Bustabit): implementar *brushing* coordenado, filtros e *zoom* em D3 exige gerir estado e eventos DOM manualmente em centenas de linhas, enquanto no Vega-Lite fica reduzido a primitivas declarativas que hoje até permitem a LLMs gerar gráficos interativos sem erros.
> Claro que existem **limitações**: o Vega-Lite está restrito a dados tabulares e sistemas cartesianos (não suporta redes, grafos *force-directed* ou 3D), e escolhas feitas em *compile-time* (como mudar dinamicamente a função de agregação) ou animações físicas customizadas continuam a exigir descer ao Vega ou ao D3.js.
> Deixamos no último slide a bibliografia e os recursos online. Muito obrigado pela atenção e estamos ambos à disposição para responder às vossas perguntas!"

---

### ✨ Porque é que esta divisão resulta muito melhor?
* **Ninguém fica "esquecido" em palco:** Nenhum de vocês fica calado mais de 3 minutos seguidos.
* **Passagens de testemunho com sentido:** 
  * Alexandre apresenta o problema $\rightarrow$ Joshua mostra a estrutura visual $\rightarrow$ Alexandre adiciona a interação a essa estrutura $\rightarrow$ Joshua mostra como a interação escala para multivistas e compila $\rightarrow$ Ambos fecham com a teoria da cadeira e a crítica comparada com o vosso projeto em D3.js!