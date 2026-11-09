# Base de Conhecimento Completa · Visualização de Informação (InfoVis 2026/2027)
**Universidade de Aveiro · Mestrado em Engenharia Informática**  
**Docente:** Prof. Paulo Dias  
**Projeto:** Bustabit · The House Always Wins (Diagnóstico e Apoio Familiar)  
**Autores:** Joshua Dourado (115799) & Alexandre Sousa (119030)  
**Data de Compilação:** Novembro de 2026  

---

## Índice Geral
1. [Síntese Estratégica: Alinhamento do Projeto Bustabit com a Matéria](#síntese-estratégica-alinhamento-do-projeto-bustabit-com-a-matéria)
2. [Documento 1: Enunciado e Requisitos do Trabalho Prático (2026/2027)](#documento-1-enunciado-e-requisitos-do-trabalho-prático-20262027)
3. [Documento 2: Mockup Inicial do Projeto Bustabit & Perguntas Centrais](#documento-2-mockup-inicial-do-projeto-bustabit--perguntas-centrais)
4. [Documento 3: Conceitos Básicos de Dados e Tipos de Variáveis](#documento-3-conceitos-básicos-de-dados-e-tipos-de-variáveis)
5. [Documento 4: Introdução à Visualização de Informação (InfoVis) e Modelos de Referência](#documento-4-introdução-à-visualização-de-informação-infovis-e-modelos-de-referência)
6. [Documento 5: Desenvolvimento de Aplicações de Visualização e Tarefas de Interação](#documento-5-desenvolvimento-de-aplicações-de-visualização-e-tarefas-de-interação)
7. [Documento 6: Técnicas de Representação Visual (Marcas, Canais e Cor)](#documento-6-técnicas-de-representação-visual-marcas-canais-e-cor)
8. [Documento 7: Desafios de Design, Integridade Gráfica e Escalas](#documento-7-desafios-de-design-integridade-gráfica-e-escalas)
9. [Documento 8: Avaliação em Visualização de Informação (Conceitos Gerais)](#documento-8-avaliação-em-visualização-de-informação-conceitos-gerais)
10. [Documento 9: Métodos de Avaliação: Heurísticas e Testes com Utilizadores (2026)](#documento-9-métodos-de-avaliação-heurísticas-e-testes-com-utilizadores-2026)
11. [Documento 10: Guia Prático de Avaliação e Aplicação do Questionário SUS](#documento-10-guia-prático-de-avaliação-e-aplicação-do-questionário-sus)

---

## Síntese Estratégica: Alinhamento do Projeto Bustabit com a Matéria

Esta síntese resume como os conceitos de todos os 10 documentos teóricos e práticos foram aplicados na aplicação do Bustabit:

* **O Fenómeno e o Utilizador-Chave:** O projeto estuda o jogo de colisão (*crash gambling*) da blockchain através de 50.000 apostas reais. A pedido do docente, a aplicação centra-se no **Familiar de quem aposta**, um utilizador leigo que precisa de compreender imediatamente se o seu familiar está em perigo e como a matemática da banca atua.
* **As 4 Perguntas Imediatas:**
  1. *Quem Ganha?* Menos de 1% dos jogadores regulares; casos isolados de "baleias" funcionam como isco publicitário.
  2. *Quem Perde?* 99% dos utilizadores comuns; o saldo agregado colapsa para -1.29 milhões de bits ao remover as duas apostas gigantes.
  3. *Quem Perde Mais?* Quem joga há mais tempo e disputa mais rondas (50+ jogos).
  4. *Porque Perde?* Mais de metade das rondas (51.1%) crasham antes dos 2.00x, existem crashes a 1.00x imediatos onde não dá para retirar, e o viés cognitivo de *Loss Chasing* (Martingale) faz o jogador aumentar as apostas em +259% após derrotas.
* **Pipeline de InfoVis (Card, Mackinlay & Shneiderman):** 
  * *Dados Brutos:* 50.000 registos JSON/CSV (`Id`, `GameID`, `Username`, `Bet`, `Profit`, `BustedAt`, `CashedOut`, `PlayDate`).
  * *Tabelas de Dados:* Agregações analíticas por jogador, cálculo do rácio de vitória, identificação de baleias e métricas de *Loss Chasing*.
  * *Estruturas Visuais:* Mapeamento em posições cartesianas (Scatterplot), comprimentos de barras (Histogramas e Séries temporais) e codificação de cor semântica.
  * *Vistas Interativas:* Brushing bidirecional coordenado (`d3.brush`), tooltips informativos, transições dinâmicas sem frameworks externas e isolamento modular.
* **Mantra de Shneiderman:**
  * *Overview First:* Visão global do saldo coletivo temporal e histograma de crashes.
  * *Zoom and Filter:* Seleção de clusters (Alto Risco, Moderado, Ocasional), estratégias (&lt; 2x, 2x-5x, 5x+) e volumes de apostas.
  * *Details on Demand:* Seleção via brush atualizando a tabela detalhada e clique no jogador para abrir o Raio-X individual ronda a ronda.
* **Avaliação de Usabilidade:**
  * Avaliação Heurística baseada nas 10 Heurísticas de Nielsen e nas Heurísticas de Zuk & Carpendale para visualização.
  * Teste com utilizadores reais com 5 tarefas representativas e questionário System Usability Scale (SUS).

---

## Documento 1: Enunciado e Requisitos do Trabalho Prático (2026/2027)

**Ficheiro Original:** `Visualization Assignment 26-27 (2).pdf`  
**Total de Páginas / Slides:** 4  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

Departamento de Eletrónica Telecomunicações e informática da Universidade de Aveiro
Information Visualisation
2026/2027 – 1st Semester
Practical Assignment
Application for the visual exploration of a data set
Introduction
This work consists in the conceptualization and implementation of a prototype of a simple application
for visual exploration. The visualisation must include at least three distinct views that clearly illustrate
characteristics of the data and allow the user to visually explore the data, helping him understand the
phenomenon and respond to a set of relevant questions.
Each group must choose/propose a work theme that allows the visualisation of data/information using
the d3.js tool. The use of data sets resulting from work developed by students in other curricular units
is encouraged.
The use of uncommon representations and the availability of interaction features will be valued in the
evaluation.
A website must be developed to present the generated visualisations in each context — for example,
making an introduction, describing the data, presenting the visualisations and conclusions obtained, etc.
A human -centred approach should be used, with several iterations of design, implementation, and
evaluation (at least two).
The first iteration must include:
· Analysis of the data and the phenomenon they represent, of users, context of use and main
questions that the application should help to answer.
· Justified choice of the visualisation techniques selected (for representation, presentation,
and interaction)
· Development of a low-fidelity prototype illustrative of the application's conceptual model
(on paper or using rapid prototyping S/W, such as Balsamiq)
· Usability testing of the prototype with users (can be done in class with classmates - Do not
forget to define the most important tasks that should be tested with users.).
The second iteration must correspond to the integration of the results obtained through the evaluation
with development of the prototype in d3.js, The prototype must be tested through a Heuristic Evaluation
and again with users as representative as possible of the target users.
Groups may propose the use of other libraries or Visualization S/W, however this possibility should be
discussed and justified with the lab teachers.
The work is to be carried out in a group of 2 elements.

#### Página / Slide 2

Evaluation of the first iteration
In classes on 26/10. Each group should bring a simple presentation (< 5 min) and the conceptual model
they propose to discuss with Prof. (first half of the class) , low-fidelity prototypes must be tested with
the help of colleagues (second half of the class).
Final presentation
Each presentation, whose duration should not exceed 15 minutes (10+5 min questions), will be
performed by the group members in the class on November 30th. Presenters must use careful language,
speak clearly and not exceed time.
Each group should produce a sober presentation and a short video of their work. The presentation must
be succinct and clearly explain what data was used and its source, indicate the target users of the
visualisations, in what context they will use them, what are their objectives in terms of visualisation/data
analysis, including a set of questions that must be answered using visualisations.
Delivery
Each group must deliver through e-learning the presentation slides, video demo and code developed by
the delivery date (30/11/2025).
Use the following rule for file names: TPnnmec1+nmec2, where n is the class number and the nmec1
and nmec2 are the student numbers of the two elements of the group. For example: a group from the
TP1 class that has developed the AppXYZ application and is ma de up of students with nmecs 44444
and 55555 must submit a file with the name: TP1-AppXYZ-44444+55555
The final presentation must also include the indication of the percentage of work of each student to
the assignment.
Warning
The developed visualisation must be original. In addition to the files distributed in the practical classes,
some code or existing libraries may be used (occasionally), but this fact must be clearly referenced in
the code/presentation and report.
Works that use a large volume of non-original code, without explicitly referencing it, will be void.
The tools created must be available for use, either through a code repository (github, gitlab) or zip file,
indicating any non -original code or library used. Instructions for downloading and installing
dependencies, APIs or commands necessary for its operation must be explicit in the README file.
Use of AI
Students may use AI-based tools to support the development of this assignment. Any use of such tools
must be explicitly disclosed in the final presentation, clearly indicating which tools were used, for
what purposes, and how they contributed to the work. Students remain responsible for the content,
analysis, visualizations, and conclusions presented.
Themes
Students are encouraged to choose and propose topics of their own interest (datasets that result from
work developed in other curricular units, etc…), however, here are some proposals/links where data
can be found to use in the assignment:

#### Página / Slide 3

Evaluation:
The following aspects will be considered in the assessment:
* Number and quality of visualizations: it is advisable to use at least 3 different graphs suitable for
exploring the data represented
* The possibility of exploring the data (filtering options, brushing, etc.). Remember Schneiderman’s
viewing mantra: 1 - Overview First, 2 - Zoom and Filter, 3- Details on Demand
* Organization of the page and interface
* Carrying out of user tests and presenting the main results, both in the paper prototype and in the
final application
* Complexity and completeness of the implementation
* Quality of presentations and video.
Dataset requirements
We suggest the following requirements for the datasets:
* At least 100 observations.
* At least 4 meaningful variables
* CSV, JSON or another easily convertible format.
* Publicly available and with a clearly identifiable source.
* No dataset where the intended visualization is obvious from the dataset itself.
* Avoid extensive datasets (above 100MB) since the objective is information visualization and
not data engineering.
Themes
Students are encouraged to choose and propose topics of their own interest (datasets that result from
work developed in other curricular units, etc…), however, here are some proposals/links where data
can be found to use in the assignment:
* origin of students from DETI
o https://www.dges.gov.pt/coloc/2026
o https://www.dges.gov.pt/pt/pagina/informacao-geral-publico
o Visualização online e interativo do relatório de acesso dos alunos ao deti
* Históricos de notas UA: visualizar um ficheiro com as notas de milhares de alunos da UA
disponibilizados de forma anónima.
Colaboração: Diogo Gomes
* UCI Machine Learning Repository, although this data is for training machine learning, the
objective is to explore and communicate the data visually.
o https://archive.ics.uci.edu/
* National Institute of Statistics , Portugal (INE): various themes are possible regarding
agriculture, environmental, justice, population, prices
o http://www.ine.pt
* PORDATA: Data on population, education, employment, Science and Technology, etc…

#### Página / Slide 4

o http://www.pordata.pt/
* Our World Data. 120 topics on the world largest problems
o https://ourworldindata.org
* European data. Datasets with information from European public-sector data.
o https://data.europa.eu/en
* Data.gov website provides authentic governmental data
o https://data.gov/
* Students are also encouraged to propose other assignments from other databases in line
with their interests
Autor: Paulo Dias
Data: 25 September 2026


---

## Documento 2: Mockup Inicial do Projeto Bustabit & Perguntas Centrais

**Ficheiro Original:** `Mockup_Bustabit_EN (1).pdf`  
**Total de Páginas / Slides:** 17  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

IN FO RM AT ION V IS UAL IZA TIO N
The house always wins
An interactive visualization of the Bustabit dataset that
shows, with real betting data, how online gambling leads
most players to losses and why that is a social problem.
Joshua Dourado – 115799
Alexandre Sousa – 119030

#### Página / Slide 2

DATASET
Gambling Behavior Bustabit (Kaggle). Each row is a bet in a “crash” game: the
multiplier climbs until it busts, and the player must cash out before that.
50,000
bets
~4,150
players
2016
from October to December
Currency: Bits (fractions of Bitcoin)

#### Página / Slide 3

DATASET · VARIABLES
Id · GameID · Username · Bet · CashedOut · Bonus · Profit · BustedAt · PlayDate
Bet & return metrics
Bet: amount bet (from 1 to hundreds of thousands of Bits).
CashedOut: multiplier at the moment of cash-out (e.g., 1.20x
to >100x; null if lost).
Bonus: percentage bonus granted by the house (average of
1% to 3%).
Profit: net profit obtained (null or 0 in losses).
Identifiers
Id & GameID: unique codes of the bet and of the round.
Username: identification of the bettor.
Game dynamics & time
BustedAt: multiplier at which the game ended (1.00x up to
>250,000x).
PlayDate: date/time of the bet (Oct/2016 – Dec/2016).
Point of attention: null values (NA) indicate player losses, requiring handling to calculate real losses.

#### Página / Slide 4

CENTRAL QUESTION
Who wins, who loses, and what happens to
those who keep playing?

#### Página / Slide 5

IN FO RM AT ION V IS UAL IZA TIO N
Potential users of the application
Players and potential players: see, with real betting data, that the house
always wins

#### Página / Slide 6

Screen 1 · Overview T HE GAME AND T HE HOUSE
6
How often does the game reach the high
multipliers that attract players? Overall, do players win or lose money over time?

#### Página / Slide 7

Screen 2 · Players WH O PL AYS MORE , L OSES MORE
7
Do those who play more often win or lose more? Who lost the most and how much did they lose?

#### Página / Slide 8

Screen 3 · Profile
WH AT HAPPENS TO T HOSE W HO KEE P
PLAY ING
1 11 21 31 41 51
When they cash out vs. when it busts
1× multiplier →
busts (BustedAt) wants to cash out (CashedOut)
How does a player evolve over time?
Do players wait too long before cashing?

#### Página / Slide 9

User testing T ASKS
TASKS TO AS K THE US ER
1. What percentage of players ended up at a loss?
2. In a typical game, does the multiplier usually go past 2×?
3. Do players who play more often win or lose more?
4. Which type of player loses the most, on average?
5. Open the profile of the player with the biggest loss. After
losing, do they bet more or less?
WHAT WE WANT TO
V ALID ATE
* Whether the terms (cash out,
multiplier, balance) are clear
* Whether navigation between
screens is obvious
* Whether the message (the game
harms those who play) comes
across without explanation
9

#### Página / Slide 10

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Overview
Overall, do players win or lose money?
ⓘ Glossary
ⓘ Glossary
▾Period: Whole period
Period: Whole period ▾
Players at a loss
[X]%
Total balance of the players
−[X] bits
Games that bust before 2×
[X]%
Cumulative balance of all players
Sum of profit (Profit) over time
−[X] bits
start end

#### Página / Slide 11

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Overview
Overall, do players win or lose money?
ⓘ Glossary
ⓘ Glossary
▾Period: Whole period
Period: Whole period ▾
Players at a loss
[X]%
Total balance of the players
−[X] bits
Games that bust before 2×
[X]%
Cumulative balance of all players
Sum of profit (Profit) over time
−[X] bits
start end
✓Whole period
Whole period ✓
October 2016
October 2016
November 2016
November 2016
December 2016
December 2016

#### Página / Slide 12

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Overview
Overall, do players win or lose money?
ⓘ Glossary
ⓘ Glossary
▾Period: Whole period
Period: Whole period ▾
Players at a loss
[X]%
Total balance of the players
−[X] bits
Games that bust before 2×
[X]%
Cumulative balance of all players
Sum of profit (Profit) over time
−[X] bits
start end
Glossary
✕
✕
Multiplier
Value that rises during the round until it busts.
Cash out
Withdraw the bet before it busts, locking in the multiplier.
Bust
The multiplier stops; whoever did not cash out loses the bet.
Balance (Profit)
Winnings minus losses, in bits.
Bits
Currency unit (fractions of Bitcoin).
Close
Close

#### Página / Slide 13

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Players
Do those who play more often win or lose more?
ⓘ Glossary
ⓘ Glossary
▾Player type: All
Player type: All ▾
Number of games vs. final balance
Each point is a player
0
few number of games →
Biggest losses
Click to view the profile
Player A
Player A
−[x] bits
−[x] bits
Player B
Player B
−[x] bits
−[x] bits
Player C
Player C
−[x] bits
−[x] bits
Player D
Player D
−[x] bits
−[x] bits
Player E
Player E
−[x] bits
−[x] bits

#### Página / Slide 14

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Players
Do those who play more often win or lose more?
ⓘ Glossary
ⓘ Glossary
▾Player type: All
Player type: All ▾
Number of games vs. final balance
Each point is a player
0
few number of games →
Biggest losses
Click to view the profile
Player A
Player A
−[x] bits
−[x] bits
Player B
Player B
−[x] bits
−[x] bits
Player C
Player C
−[x] bits
−[x] bits
Player D
Player D
−[x] bits
−[x] bits
Player E
Player E
−[x] bits
−[x] bits
✓All
All ✓
Occasional
Occasional
Regular
Regular
High risk
High risk

#### Página / Slide 15

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Players
Do those who play more often win or lose more?
ⓘ Glossary
ⓘ Glossary
▾Player type: All
Player type: All ▾
Number of games vs. final balance
Each point is a player
0
few number of games →
Biggest losses
Click to view the profile
Player A
Player A
−[x] bits
−[x] bits
Player B
Player B
−[x] bits
−[x] bits
Player C
Player C
−[x] bits
−[x] bits
Player D
Player D
−[x] bits
−[x] bits
Player E
Player E
−[x] bits
−[x] bits
Glossary
✕
✕
Multiplier
Value that rises during the round until it busts.
Cash out
Withdraw the bet before it busts, locking in the multiplier.
Bust
The multiplier stops; whoever did not cash out loses the bet.
Balance (Profit)
Winnings minus losses, in bits.
Bits
Currency unit (fractions of Bitcoin).
Close
Close

#### Página / Slide 16

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Profile · Player A
How does a player evolve over time?
ⓘ Glossary
ⓘ Glossary
← Back to players
← Back to players
Number of games
[X]
Final balance
−[X] bits
After losing, bets
[X]% more
Result of each game
Each bar is a game: won or lost
1 60
won lost

#### Página / Slide 17

Bustabit
Overview
Overview
Players
Players
Profile
Profile
Profile · Player A
How does a player evolve over time?
ⓘ Glossary
ⓘ Glossary
← Back to players
← Back to players
Number of games
[X]
Final balance
−[X] bits
After losing, bets
[X]% more
Result of each game
Each bar is a game: won or lost
1 60
won lost
Glossary
✕
✕
Multiplier
Value that rises during the round until it busts.
Cash out
Withdraw the bet before it busts, locking in the multiplier.
Bust
The multiplier stops; whoever did not cash out loses the bet.
Balance (Profit)
Winnings minus losses, in bits.
Bits
Currency unit (fractions of Bitcoin).
Close
Close


---

## Documento 3: Conceitos Básicos de Dados e Tipos de Variáveis

**Ficheiro Original:** `Data_Basic concepts.pdf`  
**Total de Páginas / Slides:** 14  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

1
Data – Basic concepts
Currently there are numerous sources that produce large amounts of data. The trend in
recent years has been a progressive increase in this quantity, which is expected to continue.
Every day data is generated (by sensors, software, means of communication and others, such
as meteorological satellites, weather forecast software or mobile phones) which, if they do
not somehow allow us to generate value, it will not be worth keeping them. This value can be
obtained through various approaches, such as statistical analysis or machine learning, with
visualization being a possibility to provide greater understanding to those who analyze the
data, and can support better d ecisions. This document discusses what can be visualized and
presents the main characteristics of the data that are relevant for choosing the visualization
techniques to be used in a specific case. Understanding the data and the phenomenon it
represents is a fundamental step; If not adequately treated, it may compromise the
usefulness and effectiveness of the result. In what follows, a possible classification of the main
types of data and datasets is presented, aiming at helping to understand the organization of
the introduction of the most common visualization techniques.
1. What may be visualized
When thinking about data, probably the first idea that comes to mind is numerical values,
such as height, weight, temperature or pressure. However, there are other types of data that
are not numeric (for example days of the week or car brands), or even that do not have a
value (such as links between nodes in a transportation network, or text) . Analyzing all of these
types of data can provide understanding and support better decisions, but it is critical to their
analysis and visualization to know their meaning in the real world (for example, whether they
correspond to a person's name or type of product), as well as like their type. The data appears
grouped into datasets. Next, some important aspects of a visualization project are presented,

#### Página / Slide 2

2
regarding the types of data a nd types of datasets and data preparation, a fundamental step
so that visualizations can be produced.
1.1 Data types
Figure 1 presents basic types of data that can be visualized: items, attributes, links, grids and
positions. An item is a discrete individual entity, such as a row in a simple data table or a node
in a network. For example, items can be people, stocks in NASDAQ, stores of a retail company,
countries. They are characterized by their attributes. An attribute is some specific property
that can b e measured, observed. Attributes can be, for example, height, price, type of
product, type of shares or stores. A link is a relationship between items, generally within a
network, for example the connection between two bus stops in an urban transport network,
the connection between nodes in a graph, or the connection between two people in a social
network. A grid indicates how continuous data is sampled in terms of geometric and
topological relationships, such as where atmospheric temperature was measured, or X-ray
absorption level samples are obtained from the body of a patient undergoing a Computerized
Tomography (CT).
Figure 1. What may be visualized- Data types: items, attributes, links, and grids (Munzner, 2014).
A position provides a location in space, usually two -dimensional (2D) or three -dimensional
(3D). It can be, for example, a latitude -longitude pair corresponding to a location on the
Earth's surface or three numbers specifying a location within a region of space where X-ray
absorption was measured in CT equipment.

#### Página / Slide 3

3
1.2 Attribute types
A significant part of design problems in visualization are related to questions about how to
visually encode attributes, (e.g., using grephical elements as points or lines , and visual
properties as length and color) , which is related to human visual perception and the type of
attribute to be visually encoded.
Attributes can be categorical or ordered, the latter being divided into ordinal and quantitative
(Figure 2). Within the latter, we also distinguish the interval and ratio attributes.
Categoric
Examples of categorical (or nominal) attributes
are those in which the possible values are clearly
different, but cannot be intrinsically ordered.
This is the case of attributes such as “car brand”,
“course taught at a University”, or “order code”.
It makes no sense to say that “Toyota” is bigger
or smaller than “ Ford”, for example. Of course,
they can be ordered alphabetically, but then we
are ordering the words that represent the
brands. The brands themselves have no order.
Ordinal
Ordinal attributes are those in which an order
can be established between the different values.
This does not necessarily imply that there is a
numerical, quantitative value (and, in so -called
“pure ordinals”, there is not). For example,
clothes can come in size S, M, L or XL. It is known
that a size S will be smaller than an M, and so on.
We cannot, however, say that an S is twice
smaller than an M. We only know that it is smaller (in fact, effective sizes vary from brand to
brand and from model to model). Other examples could be “month of the year”, “day of the
week”, or “satisfaction with a service”.

#### Página / Slide 4

4
Quantitative
Quantitative attributes can be continuous or discrete. Although the data processed in a
computational system are always discrete values, they may correspond to situations in which
there is or is not the possibility of existing any intermediate values between two
measurements, such as atmospheric temperatures (in which there is the possibility of having
values measured with such a resolution as large as possible for the measuring instrument
used), being continuous value s, or a count of occurrences, in which the values only assume
discrete values (e.g. the number of students per class).
Ratio
Ratio attributes are quantitative data in which there is a minimum reference value, typically
zero. The difference between this and other quantitative data is that, as this minimum exists,
it makes sense to estimate the proportions between different values of the attribute. A ratio
attribute is, for example, the height of an object. Nothing has a negative height. Thus, in
relation to a book measuring 60 cm high and another measuring 30 cm, it is possible to say
without a doubt that the first is twice as long as the second. On the other hand, temperature
measured in degrees Celsius is not a ratio attribute, but merely a quantitative one. If one day
it is 40 ºC and the other 20 ºC, it is not possible to say that the first day was “twice the
temperature” as the second. The difference (20 ºC) can be calculated, but a proportion cannot
be established. Otherwise, what should one say when comparing, for example, two days with
* 10ºC and 10ºC, respectively? Likewise, although height is a ratio attribute, altitude is not
(there are negative altitudes).
Quantitative vs Ordinal
Note that a numeric value can correspond to attributes of different types. For example, if a
number represents the number of students in a course, its type is quantitative and it makes
perfect sense to add two of these numbers; however, if the number represents a course code,
it is not quantitative, but just the designation of a category that is a number rather than a text
name, and therefore adding two such numbers does not make any sense.
Some confusion often arises regarding ordinal data that are “disgui sed” as quantitative, as
they are represented by numbers: for example, consider a satisfaction survey with questions
that must be answered using a Likert -type scale with five levels (as illustrated in Figure 3),

#### Página / Slide 5

5
which end up being coded with values between 1 and 5 in a table. In this case, it is only
possible to guarantee that a person who answers 4 to a question will be more satisfied than
if they answered 2, but it is not possible to guarantee that they are twice as satisfied. Although
this way of coding satisfaction data is a frequent situation, an alternative coding could be used
in A, B, C, D and E, which would help to avoid the “temptation” of calculating statistical
parameters and applying methods, which only make sense for quantitative data, such a s the
mean, standard deviation or Student's t test. In the case considered, the use of the median or
non-parametric tests will be appropriate. This issue is also relevant for choosing which
visualization techniques to use, since there are techniques that d o not make sense to be
applied to ordinal data (such as the histogram).
Figure 3. Alternative ways to obtain responses to a satisfaction survey using a Likert-type scale
with five levels: stars on the left and, on the right, possible coding of levels in data analysis (1-5).
1.3 Datasets types
A dataset is any collection of information that is the object of analysis. The four basic types of
datasets are tabular data, networks, fields, and geometry (spatial data). Other ways to group
items include clusters, sets, and lists. In real-world situations, complex combinations of these
basic types are common.
Figure 3. Types of datasets – tabular data, networks, fields and geometry.

#### Página / Slide 6

6
The datasets are composed of different combinations of the five types of data mentioned
above: items, attributes, links, grids and positions.
Tabular Data
Often the data is organized in tables with rows of items and columns of attributes, like the
simple example shown in Figure 5. Note that there are several terms that can be used to
designate the rows and columns of a table. In this document “items” and “attributes” are
used, respectively; however, the terms “objects” are frequently used for what is represented
in the rows and “variables” or “dimensions” for what is represented in the columns.
Each cell in the table is fully specified by the combination of a row and a column - an item and
an attribute - containing a value for that pair.
Temporal data can be considered a particula r case in which there are several attributes
measured at different moments over time, which deserves special attention since there are
numerous situations in which they assume special relevance, such as in Science or Economics,
with specific statistics methods, as well as visualization techniques, especially suitable for data
of this type.
Figure 5. Tabular data: simple table with items, attributes and cells.
Networks and trees
Networks specify relationships between items generally called nodes or nodes; This book
adopts the designation of links and nodes for these concepts, respectively. For example, in a

#### Página / Slide 7

7
metro network (Figure 6, on the left), the nodes are the stations and the links represent the
line sections that connect them. The term “graph”, used in some domains, also designates a
set of nodes with connections between them. There are many other situations in the real
world that can be considered networks, such as road networks, computer networks or social
networks. Nodes and links can have attributes.
Figure 6. Examples of visual representations of a network (left) and a tree (right)1
Trees, which are a particular case of network in which there is a hierarchical relationship
between nodes, do not have cycles: each child node has only one parent node connected to
it, although each parent node may have several child nodes (Figure 6, right). Company
organizational charts or directory trees on a computer are examples of real-life situations that
can be well represented by trees. There are appropriate visualization techniques specific to
represent this data.
Continuous fields
Fields a re sets of cells with attribute values corresponding to measurements obtained
directly, or by calculation, from a continuous domain (in which there is the possibility of
obtaining measurements on an infinite number of points, which means that it will alw ays be
possible to obtain a measurement, between any two other existing measures). Continuous
fields represent continuous phenomena that can be measured in the physical world or
1 https://www.metrolisboa.pt/viajar/mapas-e-diagramas/
http://www.visualcomplexity.com/vc/project.cfm?id=137

#### Página / Slide 8

8
simulated using simulation software. Possible examples are the air speed aroun d a
mechanical structure in a wind tunnel, real or virtual, the temperature and pressure in a given
area of the Earth's atmosphere or the absorption of X -rays in a complementary diagnostic
exam obtained from a CT scan. The measurements obtained can be sc alar, vector or tensor
(for example, atmospheric temperature or X-ray absorption, air speed in the wind tunnel and
mechanical deformation of a structure, respectively), corresponding to scalar, vector or
tensor fields, and can be obtained and visualized in a space with three dimensions (3D), or
with two dimensions (2D), as exemplified through visualizations in Figure 7.
Figure 7. Visualization of continuous fields (from left to right: vector 2D, and scalar 3D)2
In these cases, each cell is associated with a specific region of space and the cells may have
larger or smaller intervals between them, resulting in a more or less sparse sampling,
producing a dataset with lower or higher resolution. Mathematical functions can also be
continuous and be represented by continuous field datasets (as illustrated through
visualizations in Figure 8).
2https://reference.wolfram.com/language/howto/PlotAVectorField.html;
https://www.mevislab.de/
https://www.math.umd.edu/~jmr/241/surfaces.htm;
https://www.ipma.pt/pt/otempo/prev.numerica/

#### Página / Slide 9

9
When a continuous field dataset is obtained through sampling at completely regular intervals,
as in the case of a CT scan, the cells are organized according to a uniform grid, there is no
need to explicitly store the grid geometry. However, there are cases where sampling is not
uniform (for example, it is not done in a regular way, or it is done along a curvilinear shape),
which implies storing more information about the geometry and topology. In either case, it is
necessary to consider the mathematical issues of sampling, how often to take measurements,
what type of interpolation will be possible and how values can be shown between the
sampled points in a way that does not lead to error. These issues are studied in areas such as
Signal Processing and Statistics, but must be considered when visualizing data of this type,
being fundamental in Scientific Data Visualization (SciVis).
Figure 8. Examples of visualizing one and two variables functions (from left to right)3
Geometry and spatial data
This type of dataset contains information in the form of items with explicit spatial positions:
points, one -dimensional lines or curves, 2D surfaces or regions, or 3D volumes. Being
intrinsically spatial, they are generally used for tasks that require understanding the shape (as
is also common in the case of continuous fields). These datasets do not necessarily have
attributes and generally become interesting in Visualization only when they are obtained in a
way that requires consideration of design choices (such as isobar or isotherm lines on a
3 https://mathworld.wolfram.com/GammaFunction.html
https://reference.wolfram.com/language/howto/PlotFunctionsOfTwoVariables.html

#### Página / Slide 10

10
weather chart or burned forest contours generated from a field , in the first case, and from
satellite images in the second). In most cases, this data serves as a reference on which other
data is visualized, such as, for example, the geometry of an airplane wing on which the
pressure exerted by the air, or a map on which a drought index are represented as illustrated
in Figure 9). The datasets corresponding to sets of positions on the Earth's surface, which are
generally called georeferenced data, were among the first to be visualized and are currently
produced in large quantities by sensors, being especially interesting in Info rmation
Visualization; also, for this type of data there are specific adequate visualization techniques.
Figure 9. Examples of using geometry to visualize other datasets4: pressure around an airplane
wing (left) and the PDSI (Palmer Drought Severity Index) in Portugal (right)
2. Data preparation
Before making any decision regarding how to visualize a dataset, it will be necessary to ensure
that the data is in the appropriate form to be visualized. Data preparation is a fundamental
phase in a visualization process; if it is not properly carried out, it compromises the usefulness
of the result, since not even an excellent visualization project can overcome poor quality data.
However, the work that this preparation involves is often underestima ted in terms of the
detail required and can involve a large amount of work that was not foreseen at the outset,
ending up unrecognized. This phase can easily consume a very significant part of the resources
4 https://www.simscale.com/docs/tutorials/tutorial-compressible-flow-simulation-around-a-wing/
https://www.ipma.pt/pt/oclima/observatorio.secas/

#### Página / Slide 11

11
needed in a visualization project, whatever its size. Therefore, data integrity is essential, even
more so when the volume of data increases and it becomes necessary, for example, to
update, aggregate or use it for calculations and it is sensible to consider that if you do not
have access to data already properly prepared, it will take much more time than anticipated
to prepare them. In more sophisticated organizations, data may already be made available in
a suitable form to be directly used in a visualization project, but in many situations, this does
not happen and it becomes necessary to prepare it before proceeding with visualization.
The following are the main types of actions that can be carried out in the data preparation
phase: first, cleaning and then transformation, which may involve deletion, obtaining derived
data, coding, aggregation or normalization.
2.1 Data cleaning
The data generally contains typing errors or inconsistencies, does not comply with a standard,
or does not make sense considering the reality it represents, so it needs to be “cleaned”
before starting to analyze it in more detail. Some cases could be, for example, finding in a
service user register, an address in the city of Lusboa, a user with a height of 2.85m, or a
telephone number with an incorrect number of digits. However, sometimes values that
appear abnormal may not be so and care must be taken to confirm before correcting.
Basically, only with knowledge of the domain to which the data refers is it possible to clean
it. Care must also be taken to keep an updated record of all corrections made so that it is
possible to identify any problems that have occurred.
Outlier detection
There are numerous techniques that allow obtain ing an indication of when a value requires
special attention. One of the most common is the detection of outliers, values that “fall
outside” the most usual range for a given attribute. A simple ways to find an outlier is:
* Calculate the quartiles of the data: order them and find the value that leaves behind
25% (Q1), 50% (Q2 or median) and 75% (Q3) of the various values in the set;
* Calculate interquartile range (IQR = Q3-Q1);
* Identify as outliers all values that are more than 1.5 x IQR above Q3 or below Q1.
Other more sophisticated forms may be better applied to specific cases.

#### Página / Slide 12

12
Missing data
Another common problem is that datasets are incomplete, with items in which some of the
attributes are missing. There are five recurring ways of dealing with this missing data.
One possible way is to simply delete the record in which the value of an attribute is missing.
We can also not delete it, but assign a sentinel value to the attribute in question. This will be
a value that is guaranteed not to be a possible value for this attribute (a height of -1 meter,
for example). This will help us, when creating the visualization, to be sure that this value was
missing and to be able to show it (or not) appropriately.
A little more sophisticated way would be to assign to the missing attribute the average value
of all values of that attribute in the rest of the dataset. The underlying logic is that this will be
a typical value and therefore a suitable replacement.
In a slightly more informed way, we can assign the value of that attribute in the nearest item
to the missing attribute. This makes sense in the case where there is a correlation between
the values of the various attributes considered. Imagine, for example, a dataset whose items
are people and two attributes are their height and the size of the shoes they wear. It is known
that, although the match is not perfect, taller people wear bigger shoes. Imagine, now, that
we do not know the s hoe size of a given person, who is 1.75m tall. It is not unreasonable to
assume that this will be the same as someone else having also 1.75m. It may not be the exact
value, but it probably won't be far from it. In more complex datasets, with more attribute s,
the similarity between items will be stronger and this method will have better results.
Finally, a more general way will be through value assignment, in which, using more or less
sophisticated statistical methods, it is decided which value to use. In general, the choice of
which method to use depends on the domain in question. In different cases, different
methods will make more or less sense.
2.2 Data transformation
After “cleaning” the data, this phase focuses on organizing it in a way suitable for the
visualization project. Examples of some possible transformations are:

#### Página / Slide 13

13
Elimination - taking into account the objectives of the analysis, some of the observations may
not be necessary or deviate from the pattern of the rest (such as outliers) or some attributes
may only be needed to calculate the derived data, so they can be eliminated (for example if
it is only important to analyze the evolution of average temperatures or daytime and monthly
temperature ranges in a set of locations, it will probably not be worth maintaining the
maximum and minimum daytime temperatures in the locations). However, it is good practice
to investigate the appropriateness and impact of deletion beforehand.
Coding - if the data includes answers to open-ended questions it will be necessary to analyze
the answers and create a coding (for example, Lisbon, Porto or Algarve region as preferred
national tourist destinations).
Aggregation - if the level of detail is excessive for the analysis in question, it may be necessary
to aggregate t he data (for example, North, Center and South, in the case of national
destinations, or by season of the year and not by week).
Standardization - some may be necessary to obtain coherent data when coming from
multiple sources or to conform to conventions ( e.g., using degrees Celsius or Fahrenheit to
measure temperature values).
In addition to these basic transformations, there are other relevant issues that must be
considered before making decisions regarding how to visualize the data, such as
dimensionality reduction (i.e., what to do when there are too many attributes) . Finally, the
importance of this preliminary step for the success of any visualization project is paramount.
Derived attributes
It is often necessary to create derived attributes, calculated from those originally existing in
the dataset, and add them as new attributes. This is the case of calculating average
temperatures per week or month, or the thermal amplitude of the various days considered in
a dataset.
The calculation of derived attribu tes often arises from a deep reflection on what you really
want to visualize. Consider a dataset that consists of a person measuring their weight daily
over the course of a few months. The constant attribute in the dataset is, therefore, the
weight. However, what this person really wants to see is not the weight itself, but whether

#### Página / Slide 14

14
they are gaining weight or losing weight. That said, there is a derived measure whose
visualization and analysis is much more suitable for this objective: not the weight itself, but
the variation in weight compared to the first day. This will allow a direct assessment of the
increase or decrease in weight, explicitly visually coded.
In short, it is important to reflect on the questions that really need to be answered. Often, the
attributes originally present in the dataset are not the ones that are used in the visualizations.
Summary
In this document what can be visualized is discussed and the main characteristics of the data
that are relevant for choosing the visualization techniques to use in each case are introduced.
A possible classification of the main types of data and datasets that can serve as a basis for
organizing the presentation of visualization techniques is presented. The basic types of data
that can be visualized - items, attributes, links, positions and grids – are also described as well
as the main types of datasets in which data can be organized - tabular data, networks and
trees, continuous fields, geometry and spatial data; examples of visualizations of these types
of datasets are given. Finally, the importance of the issue of data preparation is stressed, and
some of the most used methods are briefly addressed.
Main bibliography
Camões, J. (2018). Data at Work: Best practices for creating effective charts and information
graphics in Microsoft® Excel®, O’Reilly.
Fisher, D. and Meyer, M. (2018). Making data Visible, O’Reilly.
Kirk, A. (2019). Data Visualisation A Handbook for Data Driven Design (2nd Ed.). Sage.
Munzner, T. (2014). Visualization Analysis and Design. A K Peters/CRC Press.
Spence, R. (2014). Information Visualization, An Introduction. Springer.


---

## Documento 4: Introdução à Visualização de Informação (InfoVis) e Modelos de Referência

**Ficheiro Original:** `Introduction-to-Data-Vis-InfoVis-2026.pdf`  
**Total de Páginas / Slides:** 71  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

An Introduction to Data and
Information Visualization
Beatriz Sousa Santos, University of Aveiro, 2026
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática

#### Página / Slide 2

What is Visualization?
Is the process of exploring, transforming and representing data as
images to gain insight into phenomena
Passamoquoddy Bay Portuguese Higher Education
(106 measures) (data from 120 000 candidates)
2
(Ware 2019)

#### Página / Slide 3

Why and how to represent data visually?
* The human visual system is a most powerful pattern seeker
“seeing is understanding…”
* We see patterns displayed in certain ways more easily
than in others …
3
(Ware 2019)

#### Página / Slide 4

Some visual encodings are better than others…
Visualization is not just “intellectual curiosity, but potentially saves
lives, depending on the decisions…” (Heer, 2023)
Evaluation of Artery Visualizations for Heart Disease Diagnosis | IEEETVCG

#### Página / Slide 5

(Heer, 2023)
Jeff Heer on Augmenting Data Scientists: The Promise and Peril of AI-Assisted Analysis
(youtube.com)
Some visual encodings are better than others…
How many times is the
largest circle larger?
How many times
is the largest
rectangle larger?

#### Página / Slide 6

(Nussbaumer Knaflic, 2015)
An exercise in preattentive processing: how many “3”?

#### Página / Slide 7

Storytelling with Data | Cole Nussbaumer Knaflic | Talks at Google
The best encodings depend on the user’s tasks…

#### Página / Slide 8

Why show the data in detail?
and not only aggregated parameters
Visualization helps in situations where seeing the dataset structure in detail is
better than seeing only a brief summary of it (loosing information).
Anscombe quartet: data sets with same
simple statistical properties (Tufte, 1983)
(Munzner, 2014)
9
Anscombe's quartet - Wikipedia

#### Página / Slide 9

Outline of the lectures:
Data and Information Visualization: Introduction
Information Visualization:
* Creating a visusalization
* Data characteristics
* Representation
* Presentation
* Interaction
* Evaluation
Computer graphics:
* Interactive graphics systems; Primitives and attributes
* Geometric transformations and projections
* Visualization pipeline, visibility, illumination and surface rendering,
geometric transformations and projections
10

#### Página / Slide 10

11
Definition
Objectives
History
Applications
Model
How to obtain and evaluate a Visualization?

#### Página / Slide 11

12
* Visualization is the process of exploring, transforming and
representing data as images (or other sensorial forms) to gain
insight into phenomena
* There are several expressions used to designate different areas of
Visualization:
* Scientific Visualization
* Data Visualization
* Information Visualization
* The differences among these areas are not completely clear
* Industry uses mainly Data Visualization …
Definition

#### Página / Slide 12

13
* “The representation and presentation of data that exploits our visual
perception abilities in order to amplify cognition” (Kirk, 2012)
Definition (yet another)
(Kirk, 2012)

#### Página / Slide 13

16
* Visualization is different from Computer Graphics and Image
Processing since:
1- it deals mainly with multi-dimensional data
( >= 3D, time varying)
2- data transformation is fundamental
(may be changed to increase insight)
3- it is essentially interactive,
(including the user in the process of data creation,
transformation and visualization)
* However, there is some overlap:
* The output of a visualization process is images
* In general uses much CG

#### Página / Slide 14

Visualization benefits
* Helps us think
* Reduces load on working memory
* Offloads cognition
* Uses the power of human perception
17
Data Visualization for Human Perception | The Encyclopedia of
Human-Computer Interaction, 2nd Ed.

#### Página / Slide 15

Data
Ah HA ! !We l ook at
tha t pic tur e
and gai n
insight
Information visualization
The process of information visualization: graphically encoded data is
viewed in order to form a mental model of that data (Spence, 2007)
18

#### Página / Slide 16

Visualization, Visual Data Mining,
and related fields
19

#### Página / Slide 17

Visualization and Visual Data Mining
* Visualization is a field of Computing focused on how to visually
explore, transform and represent large amounts of data to gain
insight into phenomena
* Visual representations take advantage of the human eye’s broad
bandwidth pathway into the mind
* Visual Data Mining uses visualization in decision support to
facilitate data exploration and understanding; it involves
* Selecting data,
* Transforming,
* Representing visually
20

#### Página / Slide 18

Visualization and Visual Data Mining
* Visualization as a scientific field is the process of exploring,
transforming and representing data as images (or other sensorial
forms) to gain insight into phenomena
* Visual data mining techniques are of high value in exploratory data
analysis (Keim, 2002)
* Specially when little is known about the data and the exploration
goals are vague
* Since the user is directly involved, shifting and adjusting the
exploration goals is automatically done if necessary
21

#### Página / Slide 19

* Main advantages of visual over automatic data mining techniques
(statistics or machine learning):
* can easily deal with highly inhomogeneous and noisy data
* is intuitive and requires no understanding of complex mathematical or
statistical algorithms or parameters.
* Visual data exploration techniques provide a much higher degree of
confidence in the findings of the exploration.
* This makes them indispensable in conjunction with automatic exploration
techniques.
22

#### Página / Slide 20

Visual Analytics
The science of analytical
reasoning supported by
interactive visual interfaces.
http://www.visual-analytics.eu/faq/
“The Visual Analytics Process combines
automatic and visual analysis methods
with a tight coupling through human
interaction in order to gain knowledge
from data.”
23
“Detect the expected and discover
the unexpected”
Illuminating the Path - The Research
and Development Agenda for Visual
Analytics
(Thomas and Cook, 2006)

#### Página / Slide 21

Examples in industry, pollution and
seismic risk awareness, combining
Visualization & Augmented Reality
Situated Visualization

#### Página / Slide 22

25
Immersive Visual Analytics
(Skarbez et al., 2019)
https://www.frontiersin.org/articles/10.3389/frobt.2019.00082/full
Visualization Meets Immersive Computing

#### Página / Slide 23

Visualization and Machine Learning
* Information Visualization and Visual Data Mining leverage the
human visual system to provide insight and understanding of
unorganized data
* Machine Leaning and Visualization share a focus on data and
information
* The main difference is the role of the user in the data exploration
and modeling:
* Machine Learning -> has as ultimate goal to get rid of the user
* Information Visualization -> allows the user to discover patterns and
adjust models
http://drops.dagstuhl.de/opus/volltexte/2012/3506/pdf/dagrep_v002_i002_p058_s12081.pdf
(Keim et al., 2012)
26

#### Página / Slide 24

* One of the most critical aspects
of being a data scientist is to
visualize what you are actually
trying to make sense of
…
* “it is impossible to build a model
unless I understand what the
data means
* You may do some boxplots,
scatterplots, trend analysis …
* Domain scientists play a very
important role”
27
Interviews with Netflix Data Scientists:
How important is Visualization in your job?
https://classroom.udacity.com/courses/ud404/lessons/9239573934/concepts/92387205290923

#### Página / Slide 25

When are Visualization solutions most appropriate?
* to analyze data when people don't know exactly what questions they need
to ask in advance
* for long-term use, where a human intends to stay in the loop indefinitely
(e.g. in scientific discovery, medical diagnosis)
* for long-term use to monitor a system, so that people can take action if they
spot unreasonable behavior (e.g. in stock market)
* for transitional use where the goal is to “work itself out of a job", by helping
the designers of future purely computational solutions, etc.
28

#### Página / Slide 26

29
Visualization in the Data Science Process
Information Visualization may be useful in several stages:
* Exploring the data
* Selecting the automatic models to use
* Monitoring the performance of the models
* Detecting when they need to be updated
* Explaining the models
* Analyzing the results …
XAI – Explainable AI:
recent active trend in AI

#### Página / Slide 27

30
* The usefulness of graphical representations of large amounts of
data has been recognized long ago:
XVIII e XIX centuries- use of graphics in statistics and science:
W. Playfair, C. J. Minard
XX century- J. Bertin, E. Tufte
* The use of the computer made Visualization a more practicable
discipline:
1987 - Identification of Visualization as an autonomous discipline
Visualization in Scientific Computing
(McCormick, de Fanti and Brown – 1987)
Brief history

#### Página / Slide 28

31
* Plenty of Visualization examples of the “pre-computer age”:
* Inclination of planetary orbits – Xth century
* Import/ export (Playfair) – XVIIIth century
* Magnetic declination (Halley) – XVIIIth century
* Russia campaign of Napoleon (Minard) –XIXth century
* Cholera out-brake in London (Dr. Snow) – XIXth century
Brief history

#### Página / Slide 29

32
“Pre-computer” Visualization:
One of the oldest known Visualizations
Inclination of orbits along the time - Xth century (Tufte,1983)

#### Página / Slide 30

33
One of the first Visualizations used in “business”
Import/export during the period from1770 to1782
by William Playfair (Tufte, 1983)
One of the first visualizations
using contours (isolines)
Magnetic declination 1701
Edmund Halley (Tufte,1983)

#### Página / Slide 31

“Ancestors” of simple representations of univariate data
W. Playfair, Statistical Breviary, 1801
34
Exports and Imports of Scotland to and
from different parts for one
W. Playfair’s The Commercial and
Political Atlas, 1871
https://en.wikipedia.org/wiki/William_Playfair

#### Página / Slide 32

35
Multidimensional Visualization
6 dimensions: place (2), n. of men and direction of the army, date, temperature
Minard chart of Napoleon's Russian Campaign - Wikipedia
1861 by Charles Minard (Tufte,1983)

#### Página / Slide 33

36
Visualization in scientific discovery
Discovering the cause of the London cholera out brake, 1853-54
John Snow - Wikipedia

#### Página / Slide 34

37
* In general:
Data (scientific) Visualization (DV) - Data having an inherent spatial
structure
(e.g., CAT, MR, geophysical, meteorological, fluid dynamics
data)
Information Visualization (IV) – “Abstract” data not having an
inherent spatial structure (tabular data)
(e.g., stock exchange , S/W, Web usage patterns, text)
* These designations may be misleading; both DV and IV start with
(raw) data and allow to extract information
* Borders between these areas are not well defined …
Data and Information Visualization

#### Página / Slide 35

IEEE Visualization: evolution of names in a major conference ….
* Vis -> SciVis ~2015
38
T. Dang , H.N. Nguyen, and V. Pham, WordStream: Interactive Visualization for Topic Evolution
EUROVIS 2019

#### Página / Slide 36

1995 2024
Our works: from Sci Vis to InfoVis to Sit Vis & XAI
t

#### Página / Slide 37

40
Applications of Scientific Visualization
* Scientific Visualization is currently used in many scientific areas:
* Medicine
* Meteorology, climatology, oceanography
* Fluid dynamics
* Cosmology
* etc., etc.
* Let us see some examples …
* Can you think of an area where data visualization cannot be applied?

#### Página / Slide 38

41
Medicine
(education)
* Human anatomy
* using volume rendering
* VOXELman (University of Hamburg)
* Visible Human project (National Library of
Medicine-USA)
Visible Body - Virtual Anatomy to See Inside the Human Body
The National Library of Medicine's Visible Human Project
The Visible Human Project - Applications

#### Página / Slide 39

42
The data sets were designed to serve as
(1) a reference for the study of human anatomy,
(2) public-domain data for testing medical imaging
algorithms,
(3) a test bed and model for the construction of
network-accessible image libraries.
Have been applied to a wide range of educational,
diagnostic, treatment planning, virtual reality,
artistic, mathematical, and industrial uses.
About 4,000 licensees from 66 countries
As of 2019, a license is no longer required to
access the VHP datasets.
An example of Scientific Visualization:
The visible Human Project
(1994,1995)
The Visible Human Project - Applications

#### Página / Slide 40

43
* Movement of the drill is
controlled with a force
feedback device
UKE - Faculty of Medicine - VOXEL-MAN
Cavity Preparation with Voxel-Man Dental
VOXELman,
University of Hamburg
Medicine
(e.g. surgery training)

#### Página / Slide 41

Combining imaging from MRIs, CT scans and angiograms to create a
three-dimensional model that physicians and patients can see and
manipulate — just like a virtual reality game – Stanford Medicine
44
Virtual reality system helps surgeons, reassures patients | Medical Center
Development | Stanford Medicine
Virtual reality, augmented reality can improve surgeons' training | STAT

#### Página / Slide 42

45
Medical Imaging
MeVisLab: MeVisLab

#### Página / Slide 43

Climate research
(by NOAA)
* The Climate Explorer offers graphs,
maps, and data of observed and
projected temperature, precipitation,
and related climate variables for every
county in the contiguous US
* The tool shows projected conditions
for two possible futures:
* one in which humans make a
moderate attempt to reduce global
emissions of heat-trapping gases,
* one in which we go on conducting
business as usual.
Visualizing Climate Data | NOAA Climate.gov
Climate Explorer | U.S. Climate Resilience Toolkit

#### Página / Slide 44

Climate monitoring:
Drought Severity Index
Precipitation
(by IPMA)
IPMA - Monitorização da Seca Meteorológica
IPMA - Resumo boletim clima

#### Página / Slide 45

48
Sea Level Trends - NOAA
Tides & Currents
See Level Trends

#### Página / Slide 46

Visualization and Virtual Reality at the Automotive Industry
Maserati Innovation Lab LIVE TOUR | Motor Valley Fest Digital 2020
* YouTube
90% of the new Maserati M20 was digitally developed
Tested in a VR simulator, improving results, reducing time and cost of development

#### Página / Slide 47

Example of fluid mechanics visualization
NASA/Boeing 777 Nose Landing Gear Noise Flow Visualization
NASA/Boeing CFD
visualization of
vortices responsible
for the noise created
by the 777's noise
landing
50

#### Página / Slide 48

Software visualization
Visualization of S/W Architectures in VR and AR | IEEE Xplore
Visualizing GitHub Issues |EEE Xplore
Immersion vs. familiarity: A controlled
experiment of S/W evolution visualization
in VR | Empirical Software Engineering

#### Página / Slide 49

Algorithm visualization
visualising data structures and
algorithms through animation
* VisuAlgo
52
* Beyond mathematical
and empirical analyses
of algorithms

#### Página / Slide 50

Machine Learning
visualization
Visualization Tools for Machine
Learning Pipelines: A Review -
2025 | IEEE Xplore
A survey of surveys on the use of
visualization for interpreting
machine learning models - 2020
53
* To help understand the
“inner workings” of neural
networks and other AI
methods
Visualizing Weights

#### Página / Slide 51

Machine Learning
visualization
54
* To help understand the “inner workings” of Reinforcement Learning
methods
Main (tiagodavi70.github.io)
* Experiment with this Reinforcement Learning simple example:

#### Página / Slide 52

Ground
Penetrating Radar (1999)
Tomography
(2004)
Scientific Visualization (examples “made in UA”)
Tomography
(2008)
Tomography and SPECT
(1996)
Electrical and mechanical
ground resistivity (2010)
Tomography (2011)
Laser scanner (2015)
Pollution
(2022)

#### Página / Slide 53

56
The process of creating a (simple) Visualization
The users should be supported in their tasks (answer their
questions) and get insights from analyzing the visualization
It is a human-in-the-loop process
Data may be acquired from the world (e.g. sensors, questionnaires)
or simulated (e.g. Finite Element Analysis, weather models)
Transform Map Display

#### Página / Slide 54

57
“human-in-the-loop” problems involve the user as a part
* They are very complex due to the facts that:
* humans are very complex systems
* not well known
* in general we cannot change them
* Target users’ profile, needs, and context of use must be carefully
considered whenever designing a visualization

#### Página / Slide 55

Visual Data Exploration applications
Developing this type of application implies a specific approach:
Human-centred design
To let the users visually and
interactively explore data it is
necessary to provide ways to
interact along the process
Transform Map Display
An overview of visualization and visual analytics
applications in water resources management -
ScienceDirect

#### Página / Slide 56

59
* Then a visualization technique is applied, involving:
* data transformation through several methods
(e.g. scale transformation, noise filtering, outlier elimination, changing resolution, etc.)
* mapping to an adequate form to represent data visually
(e.g. lines, points, color)
* producing an image or sequence of images (display)
* This process is repeated as needed to provide insight
* Data can be
* simulated
(e.g. stress of a mechanical part,
phantom of the human body, etc.)
* acquired from the real world

#### Página / Slide 57

60
* The choice of the right mapping is
fundamental, and is particularly difficult in
InfoVis
* It’s generally easier in Data Visualization,
since the data are inherently spatial
* Consider terrain altitude data, sea depth
or values of a function:
* different mappings or abstract
visualization objects can be used,
e.g.
* contours (iso-lines)
* pseudo-color
* three-dimensional surface
Patent landscape (Cheng, 2003)
http://www.ipo.gov.uk/informatic-
recycleseparate.pdf

#### Página / Slide 58

61
* E.g. medical data visualization, visualizations tend to be “literal”
and thus the mapping phase does not vary as much as in other
applications
* however, there are some possibility of variation
* In Visualization of
abstract data there is no
“natural metaphor”
* Making the visual
mapping process more
difficult

#### Página / Slide 59

* Visualization may be used with different purposes:
* personal exploration - explorative analysis
* discussion with colleagues - confirmative analysis
* presentation to other people
62
Classical examples for:
a) exploration
b) presentationa)
b)
for

#### Página / Slide 60

Presentation example: World health
by Hans Rosling: 200 years of health/income – 120 000 values in 4 min
63Hans Rosling's 200 Countries, 200 Years, 4 Minutes -
The Joy of Stats - BBC

#### Página / Slide 61

64
Whatever the purpose, a visualization:
* Should allow offload internal cognition and memory usage to the
perceptual system, using carefully designed images as a form of
external representations (external memory)
* To support users’ tasks
To design simple visualizations or visual data mining applications:
* Need to find what are the questions users will ask!

#### Página / Slide 62

day Max T Min. T
1 15 7
2 14 8
3 13 6
4 13 6
5 12 6
6 13 7
7 13 7
8 14 8
9 15 5
10 12 5
11 13 6
12 12 7
13 11 8
14 11 8
15 12 8
16 12 9
17 13 9
18 14 9
19 14 8
20 13 8
21 13 8
22 12 7
23 12 7
24 11 7
25 11 6
26 11 7
27 13 6
28 14 6
65
Example: how to select simple charts?
Max and Min temperatures along the month of February (in ºC):
Q1- What were the maximum and minimum values of MaxT?
Q2- What was the most frequent MaxT?
Q3- In how many days was that MaxT value attained?
Q4- How were the daily temperature ranges?
Q5 – What was the maximum temperature range?
* What type of chart would you use to answer Q1?
* And the other questions?

#### Página / Slide 63

day Max T Min. T
1 15 7
2 14 8
3 13 6
4 13 6
5 12 6
6 13 7
7 13 7
8 14 8
9 15 5
10 12 5
11 13 6
12 12 7
13 11 8
14 11 8
15 12 8
16 12 9
17 13 9
18 14 9
19 14 8
20 13 8
21 13 8
22 12 7
23 12 7
24 11 7
25 11 6
26 11 7
27 13 6
28 14 6
66
Example: how to select simple charts?
Temperatures along the month of February (in ºC): a few possible charts
day
n. of days
11 12 13 14 15 Max T (ºC)
ºC
11 ºC
12
13
14
15
Max T (ºC)

#### Página / Slide 64

0
5
10
15
20
1 3 5 7 9 11 13 15 17 19 21 23 25 27
Max and min temperatures
(˚C) in February
Series1 Series2
67
Simple example
Temperatures along the month of February (in ºC):
day
Anything “odd” about this chart?
ºC
day
T(ºC)
Would you prefer this one?
Do not forget “cultural aspects”,
nor individual differences!
What if the user is color-blind?
Test it using https://www.color-
blindness.com/coblis-color-blindness-simulator/
11 ºC
12
13
14
15
Max T (ºC)

#### Página / Slide 65

68
Information Visualization Reference Model
Visualization can be described as the mapping of data to visual form
supporting human interaction for visual sense making
(Card et al., 1999)
Raw
data
Data
tables
Visual
structures Views
task
Data
Transformation
Visual
Mappings
View
Transformation
Human interaction
Remember:
Visualization is a Human in the loop process! ->
which calls for specific methods
This course focus on Information Visualization

#### Página / Slide 66

69
What future?
* Visualization seems to have becoming and continuing to be:
* More real-time
* More interactive
* More intelligent
* More immersive
* More collaborative
* More multisensorial
* More accessible and ethical
* …
* Integrating more other technologies (edge and quantum
computing…)

#### Página / Slide 67

In a nut shell:
Do you have a lot of data?
* Visualization may be the solution (or at least part of it)
* But:
* How to produce a visualization?
* And evaluate it?
What?
Who
?
When and where?
How?
We will address these topics in the next lectures
…

#### Página / Slide 68

There are many Visualization techniques
How to select in each case?
to clearly and accurately
communicate insights?
Visualization Techniques Quiz

#### Página / Slide 69

72
* Data characteristics
* Representations, presentation and interaction
* The process of developing a Visualization application
* Human characteristics fundamental for Visualization
* Evaluation
* Important skills in the profile of “Data Scientist”
Next sessions:

#### Página / Slide 70

Books
* Spence, R., Information Visualization, An Introduction, Springer, 2014
* Munzner, T., Visualization Analysis and Design, A K Peters/CRC Press, 2014
* Kirk, A., Data Visualisation: A Handbook for Data Driven Design, 2nd. Ed.,
Sage, 2019
* Fisher, D., Meyer, M., Making Data Visual: A Practical Guide to Using
Visualization for Insight, O'Reilly, 2018
* Ware, C., Information Visualization, Perception to Design, 3rd ed.,Morgan
Kaufmann, 2012
* Ward, M., Grinstein, G., Keim, D., Interactive Data Visualization: Foundations,
Techniques, and Applications, 2nd ed., CRC Press, 2015
* Card, S., J. Mackinlay, B. Shneiderman, Readings in Information Visualization:
Using Vision to Think, Academic Press, 1999
* Bederson, B. , B. Shneiderman, The Craft of Information Visualization:
Readings and Reflections, Morgan Kaufmann, 2003
* Tufte, E., The Visual Display of Quantitative Information, Graphics Press, 1983
* Tufte, E., Envisioning Information, Graphics Press, 1990
* Friendly, M., "Milestones in the history of thematic cartography, statistical
graphics, and data visualization“, 2008

#### Página / Slide 71

74
Interesting Talks
​Michael Friendly: History of Visualizations (youtube.com)
Jeff Heer on Augmenting Data Scientists: The Promise and Peril of AI-Assisted
Analysis


---

## Documento 5: Desenvolvimento de Aplicações de Visualização e Tarefas de Interação

**Ficheiro Original:** `Developing a Visualzation application.pdf`  
**Total de Páginas / Slides:** 15  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

Developing a Visualization Application
A possible definition of Visualization is “the representation and presentation of data
exploiting our visual perception capabilities to amplify cognition” (Kirk, 2012). This definition
encompasses two fundamental phases in the process of designing a visualization: the decision
on how the data will be visually encoded (represented) through visual structures organized in
a certain way (visualization techniques, which can be, for example, a bar graph or a scatter
plot); and the decision on how, where and when these representations will be presented to
the user, to produce the images to be displayed corresponding to various views, always in
order to provide a greater understanding of the data and, ultimately, of the phenomenon that
gave rise to them . Although these two phases are very important, before anything else, it is
essential to understand the problem domain, what should be shown, to whom and why.
Although initially the visualizations were static, with the representation and presentation
being fixed, nowadays situations in which the aim is to allow visual exploration of the data
are very common, so it will be necessary to provide for the possibility of interaction on the
part of the user (for example, allowing filtering the data they want to visualize, choose the
visual representations to use or change the views produced).
Effectively, any visualization is intended to be seen by humans. It does not have to generate
the insights, calculate the values, or present the conclusions. Visualization makes information
more evident and understandable, but it is the human with their knowledge and their
questions, in their context, who reaches the conclusions. It is for this reason that we have to
design visualization taking all of this into account, to properly support the user, and it is

#### Página / Slide 2

essential to use a Human-Centered Design1 methodology to develop visualization solutions
that can help achieve the user´s goals.
This fundamental human involvement makes visualization a very different approach to
machine learning, although both can be used to solve the same problems (possibly at
different moments in a data analysis process).
The process of developing a visualization application includes numerous choices, namely the
choice of techniques to be used in each phase, most appropriate to the specific problem in
question. Like any design process, it is arduous, very rarely simple and linear, and has to meet
a series of constraints specific to the problem at hand. Thinking that there is a simple set of
rules that guarantee an effective solution is idealistic . However, there is already knowledge,
whether theoretical or based on practice, that allows us to understand which techniques work
best for each situation. There are also development approaches that increase the likelihood
of achieving an effective solution. Methodologies of the type generally referred to as Human-
Centered Design have been used successfully to develop visualization solutions. They are
iterative and begin by considering the needs and characteristics of the users for whom the
visualization is being developed. They should include iterations with implementation of
prototypes of increasing fidelity, evaluation and redesign (as illustrated in Figure 1), until a
solution is reached that can meet the objectives.
Figure 1. Iterative approach to develop a Visualization application.
This design process is part of a larger visualization production process, which must be carried
out, as previously mentioned, using a methodology that takes into consideration the problem
domain, the characteristics of the users for whom the visualizations are intended, the task s
1 https://www.interaction-design.org/literature/topics/human-centered-design?
Re/design
Evaluation
Implementation

#### Página / Slide 3

that these will have to perform with the help of visualizations and the context in which they
will do so, but also the access and cleaning of the data to be represented, as well as technical
aspects of implementation.
However, if these are the operations necessary to produce a visualization (treating the data,
visually coding it, producing the images and allowing the user to intervene throughout the
process), the different and fundamental question arises: “how to inform all the decisions that
must be made throughout all these phases to be able to produce a solution that supports
users in the best way possible?” This is achieved through an appropriate development
methodology. Creating a visualization is not an exact science. There will rarely, if ever, be a
single right answer or optimal solution; it is much more about a design process to arrive at
solutions that are satisfactory.
It should be noted that there are two possible “angles of attack” for visualization design: top
down or bottom up 2. Problem-driven work, the most common approach, starts at the top
domain situation level and work down through abstraction , visualization technique , and
algorithms. In technique -driven work, the work starts at one of the bottom two levels,
visualization technique or algorithm design, inventing new techniques, or new algorithms to
implement existing visualization techniques.
Problem-driven visualization, starts by trying to understand the problems of some real-world
users and design ing a solution that helps th em work more effectively. In visualization
literature, this is generally called a design study. Most often the problem can be solved using
existing visualization techniques and the challenge lies at the abstraction level. While
sometimes the problem motiva tes the creation of new techniques , if no existing ones seem
to adequately solve the problem , this is an endeavor more often conducted in the scope of
research and not development. In what follows several important aspects of a methodology
for developing visualization solutions using the top-down approach are addressed: the design
process stages, a taxonomy of abstract tasks , as well as ways to evaluate and validate the
choice of techniques to us e. Al l this is vital to ensure, as much as possible, that a useful
solution for the intended users is obtained.
2https://learning.oreilly.com/library/view/visualization-analysis-
and/9781466508910/K14708_C004.xhtml#c04_sec4-4

#### Página / Slide 4

1. Design Process Stages
The process of designing a visualization application (or just a visualization) is an iterative
process (the various phases are repeated and refined until a good solution is reached),
centered on the user (the user has a central and participatory aspect in the design process).
The four main st ages of this methodology allow the designer to understand the relevant
aspects of the process, may be summarized as four key questions, extending the methodology
proposed by (Munzner, 2014):
1. Who are the users and in what context do they operate (who?).
2. Their tasks and questions they want to answer, i.e. why the visualization is needed. (why?)
3. Obtain/process/understand the data available for this purpose. (what?)
4. The best way to visually represent this data, in order to allow users to carry out their tasks
and answer their questions. (how?)
This visualization design process also has points of contact with the so -called Information
Visualization reference model, presented in (Card et al., 1999). This, simpler one, focuses in
particular on the last two phases, but already highlights the notion that the user is part of the
process, which gives it the human-in-the-loop nature of the process (Figure 2). Without the
human this process makes no sense, and it is desirable to provide the user with the possibility
of intervening in all phases through in teraction mechanisms as indicated by the arrows that
connect the user to each of the phases. It is also desirable that they can obtain other data, if
the already available data are not sufficient nor adequate to carry out the intended tasks.
Figure 2. The InfoVis reference model (adapted from Card et al., 1999), plus the possibility of getting more
data.
Data Data structures Visual structures Views
Data Treatment Visual Encoding Image
Production
Interaction

#### Página / Slide 5

1.1 Who: Users and Context
The first aspect to understand is who the visualization is for and in what way it will be used.
User characteristics include their profile (such as profession and level of education), which
can vary greatly between users, as well as the characteristics of the human visual and
cognitive systems, which, although they vary, are more constant.
The context of use is also very important and a visualization may be most suitable for
supporting certain users in analyzing a dataset in one circumstance and not suitable in
another; for example, the same medical doctor may have to analyze data for a patient sitting
in their office or in an intensive care room, and will require different visualization techniques.
In recent years, the context of use has become more important in the design of a visualization
as it is more frequent to use mobile devices to visualize data, which can occur in a wide variety
of situations (such as on the street or in a factory shop floor). This introduces limitations due
to the device used (such as screen size, lack of keyboard, processing capacity , or or
connectivity issues). Moreover, in the near future, an increase in Immersive Visual Analytics
may imply using Extended Reality technologies, introducing other types of limitations and
design issues to consider (Skarbez et al.,2019)(Saffo et al. 2023).
This initial design stage is particularly important if the designer/developer is unfamiliar with
the application area. The best way to achieve the necessary understanding is, in general, to
spend time with potential users to identify their actual needs and how they work, understand
the phenomenon under analysis, the data that represents it, the area of application, etc. This
work must be complemented by reviewing information on the topic.
1.2 Why: Tasks and Questions
The tasks that the visualizations should support involve specific questions that users will want
to answer by analyzing the visualizations (for example, which month or district saw the
highest sales of a certain product or how the average seawater temperat ure has varied over
a period of time). Understanding these tasks and questions from the outset allows us to know
why the visualization is important and what will be used for.
A visualization can effectively be created with many different purposes in view. To
communicate, explore, understand, find new information, prove hypotheses, make
decisions… A visualization that adequately supports users in a given task may be inadequate

#### Página / Slide 6

in another, for the same dataset. Therefore, user tasks are as important in the design of a
solution as the type of data and analyzing them in a more abstract way and independent of
the application domain allows consider ing the similarities and differences in many contexts,
so a taxonomy of tasks is a useful approach. This topic is briefly addressed in Section 2.
1.3 What: Data
Before considering representation and presentation, it is necessary to obtain and understand
the data to visualize (what). These may be “raw” data that were collected from the world, or
generated by simulation, treating them and placing them in a suitable format for the use of
visualization techniques. If this is not done, not even the most appropriate visualization and
interaction techniques will achieve good results.
Several questions should be asked by the developer. Is the phenomenon continuous or
discrete? How many attributes does the dataset have? What is the nature of the data to be
represented visually? Are they quantities, do they have some intrinsic order (like the days of
the week), are they categories (like the names of countries)? Are they georeferenced data
(associated with a geographic location), do they express relationships (like connections on a
social network), or are they text?
This stage (sometimes referred to as the mathematics phase of the visualization process) can
be more or less complex and laborious depending on the state of the raw data. It can be quite
time-consuming, and may involve the need to create derived attributes, treat a lot of missing
data, a lot of outliers , use different units (e.g. of the metric or English system s), and change
the format if the current one does not lend itself to the application of visualization techniques.
Another question that may arise at this stage is the need to reduce the number of attributes
to be visualized (reduction of complexity).
This stage of the visualization process is often underestimated and often considered “less
interesting”, but it is fundamental and often will consume a more significant amount of time
and effort than anticipated . The document “Data-Basic concepts ” briefly a ddresses data
processing and includes some bibliographical references to further explore this issue.

#### Página / Slide 7

1.4 How: Visual Representation
Now, knowing the users, the data available and what tasks the users need to perform, it is
necessary to decide how to visually represent the data . As already mentioned, d ifferent
techniques will be appropriate according to the type of phenomenon and data, the type of
user task and context of use. Another important aspect is to consider whether the
visualizations will be static or dynamic, i.e., if want users should be able to manipulate the
views, for example observing from another angle, or at a different scale, or whether it will
even be necessary to allow users to control all the stages of creating a visualization (changing
the processing of data, choosing parameters used in the visual representation, for example a
color scale of a map or the scale of the axes of a line graph, or even selecting the type of
representation to use, for example use a n histogra m or line graph ). Following the InfoVis
reference model (Figure 2), t his stage can be subdivided into two phases, the design phase
and the engineering phase.
Figure 3. Examples of often used visualization techniques to represent different types of data: a) tabular, b)
temporal, c) relation, d) georeferenced, e) text data.
The design phase can be considered the core phase of the visualization design process. The
selection of the appropriate visualization techniques for each case must take into

#### Página / Slide 8

consideration how people perceive and analyze visual structures in images so that effective
and efficient visualizations can be obtained. Th e topics of data visual encoding, perception
and use of color (aspects closely related to the characteristics of the human visual and
cognitive system and which establish the necessary foundations for understanding the
advantages and limitations of visualization techniques ), are presented in detail in (Ware,
2013). The most used visualization techniques to represent the main types o f data: tabular
and temporal data, relationships, georeferenced data and text, are presented, for instance,
in (Munzner,2014) and (Spwncw,2014) illustrating with examples and discussing applicability
conditions, advantages and disadvantages. Figure 3 shows examples of visualization
techniques often used to represent data of these types.
This phase also includes the design of interaction aspects, closely related to visualization
techniques, very relevant as users may need to analyze different facets of the d ata or using
different points of view, especially when static visualizations cannot handle appropriately
with the scale and complexity of the data. Taking into consideration the limitations of the
human cognitive system (for example the ability to focus attention), trying to show everything
simultaneously is not a good solution, even when there are no limits imposed by devices, such
as screen size. Issues relating to the sele ction of interaction techniques are also increasingly
important, as it becomes more common to use different types of non-traditional approaches
to visualizing data in different contexts (e.g. using virtual and augmented reality or mobile
devices). Figure 4 shows some examples of these techniques.

#### Página / Slide 9

Figure 4. Examples of often used Interaction techniques: a) filtering b) details-on-demand c) semantic zoom d) magic
lens3.
The engineering phase can be more or less complex, involving programming skills or not,
depending on the software used to produce the visualizations; for example, creat ing
visualizations using Excel or SPSS, does not imply programming, it is only necessary to select
in the use r interface the correct options that allow to obtain the desired visual
representations. However, if we want to develop a visual data exploration application in
Google Charts, PowerBI, Matplotlib and D3.js relatively advanced programming skills are
needed.
Please note that there is a constant risk in the design of any visualization: the possibility of
designing a solution that could mislead users. Although there is no way to guarantee that this
will not happen, since users are an integral part of the process and very different from each
other, there are principles that, if followed, minimize the possibility of this happening. Design
Principles are fundamental and are addressed by several Visualization books (Ware, 2013)
(Munzner,2014) (Fisher and Meyer, 2018) (Tufte, 2001), and web sites 4. An adequate
methodology for developing the solution, involving several levels of evaluation and validation,
3 Adapted from https://www.spotfire.com/demos, google maps, and (Spence, 2007)
4 https://www.perceptualedge.com/

#### Página / Slide 10

is also fundamental; this topic is briefly addressed in section 3 and explored in more detail in
the document “Evaluation in Visualization”.
In short, a good definition of the problem is fundamental to inform the design of a
visualization, and it is good practice to create several alternatives so that those that prove to
be best can be chosen through some evaluation process. The design of appropriate solutions
will be easier and more likely to be successful, the better the development methodology and
the g reater the knowledge about existing techniques , their applicability conditions and
limitations. However, it will always be necessary to evaluate the solutions and for this there
are methods that help selecting the best alternatives for each case.
2. Abstract Task Taxonomy
As already mentioned, visualization can support many different tasks. It can support the
discovery (exploration), presentation (explanation), or appreciation (enjoying) of information;
it can also support the production of more information for later use. It can be used to generate
new hypotheses, such as when exploring a completely unknown dataset, or to confirm
existing hypotheses about one that is already partially un derstood. In other words, a
visualization can be used by users to perform data -driven tasks, but a specific visualization
can adequately support one task and be completely unsuitable for another, to be performed
based on exactly the same dataset, by the sa me users, in the same context of use.
Consequently, it is essential to bear in mind that understanding the tasks that users will
perform is as important for the design of a visualization as understanding the type of data in
question.
However, when describ ed in terms of the application domain, the tasks can appear very
different from case to case, although in general there are many similarities, so a more abstract
and application-agnostic description allows to more easily understand which are the most
appropriate visualization techniques for each situation. Therefore, it is central to understand
how tasks identified in the application domain as being important can be expressed in
abstract terms. For example, the tasks of answering the questions “what is the difference
between the prices of vegetables sold on local markets and supermarkets?” and “which
movies genres were most popular during the year 2020?” may seem very different, but they

#### Página / Slide 11

correspond to comparing values between groups and recognizing that th is is a comparison
task allows more easily identify which visualization techniques can be used.
Furthermore, considering the tasks that users will perform with the support of the developing
visualization in an abstract way and independent of the application domain is also important
to better understand how to treat the original data, for example whether it will be useful to
derive new attributes. Obtaining derived data is a fundamental process in visualization and
can be done through more or less complex ar ithmetic, logical or statistical operations. Let's
look at a simple illustrative case: starting from a dataset of maximum and minimum daytime
temperatures recorded throughout the year, in several locations, if one of the tasks that users
want to perform is analyzing the variation in thermal amplitude, it may be appropriate to
include in the dataset the derived attribute diurnal amplitude (Tmax -Tmin).
For these reasons, a taxonomy of tasks is useful. Different taxonomies of visualization tasks
have been proposed by several researchers, all describing generic tasks with no connection
to the problems or vocabulary of a specific application domain. These tasks describe possible
reasons why a visualization should be used. Next the taxonomy proposed by Tamara Munzner
(Munzner, 2014) is presented. This taxonomy, in a first level, considers three levels of actions
related to users' objectives: analyze, search and consult, indicated in Figure 5.
Figure 5. Thee levels of actions (reasons to use a visualization): analyze, search e query (Munzner, 2014)
In the case of Analyze, users may want to consume existing information, such as discovering
something new, presenting to others what they already understand, or simply casually

#### Página / Slide 12

enjoying a visualization. For example, and considering again the dataset with maximum and
minimum daytime temperatures of various locations, users may want to visually explore the
dataset of temperatures recorded in a given location to discover the best time of year to visit
that location, to present to others the characteristics of the climate of that location, or
without a specifi c objective, merely to enjoy the view. They may also want to produce new
material, temporarily annotating a visualization with graphic elements or text, possibly
recording it for later use. They can also produce data derived from the original dataset.
Analyzing a visualization, in general, implies the need to Search for elements of interest. The
search task can be divided into four alternatives, Search or Find, if the identity and location
of the search object are known, or Navigate and Explore if the search object is unknown.
After elements of interest have been found through search, a frequent task will be to Query
these elements, in one of three ways: Identify, Compare or Summarize. While Identify
involves only one element (for example finding out which day the maximum temperature was
reached during a month), Compare and Summarize refer to two elements or a set of
elements, respectively (for example comparing maximum temperatures of two days, or
observe the temperatures of every day of a month). Summarizing corresponds to having an
overview of the data; it is a very common task in visualization, often being the first approach
to visually exploring a dataset; This idea is expressed in the Information seeking mantra :
“Overview first, zoom and filter, then details on demand” proposed by Ben Shneiderman
(Shneiderman,1996).
An abstraction of the tasks provided by this or another taxonomy, together with an
abstraction of the data (an issue addressed in the document “Data-Basic Concepts ”), are
fundamental in the process of designing a visualization application. However, there are
“threats to validity” at all stages of the process, meaning it will always be necessary to
evaluate and validate the decisions made throughout the process so that the result is useful.
In the following section we briefly address this issue.

#### Página / Slide 13

3. Evaluation and Validation
At each of the stages presented, threats to the validity of the solution under development
may occur. In fact, to avoid these threats we must use different approaches to evaluate and
validate the decisions made.
At the first stages, there is a risk to not correctly identified the problem to be solved by users
using visualization (for example, users will not want to answer the identified questions, but
others), which compromises the usefulness of the solution, even if the remaining stages are
performed adequately. An appropriate form of evaluation is to use qualitative methods such
as interviews with target users or focus groups 5. A form of further evaluation and validation
could be to analyze the adoption rate by users (Munzner, 2014).
At the second and third stages, there is the possibility to have incorrectly identified the types
of data or abstract tasks, which will probably result in a choice of inappropriate visualization
or interaction techniques in the next stage . One form of evaluation and validation will be
testing by users to solve their own problems. To evaluate whether the techniques are
appropriate, it is possible to analytical evaluation methods based on known design principles,
such as heuristic evaluation 6 or cognitive walkthrough, or carry out studies with users, for
example tests based on low -fidelity prototypes or controlled experiments. In the document
“Evaluation in Visualization” the most commonly used methods for evaluation and validation
in Visualization are presented.
Finally, at the last stage there is the possibility of implementing the techniques using
inefficient or ineffective algorithms, resulting, for example, in longer execution time or
greater memory consumption than desirable, or lower accuracy in data representation. In this
case it i s possible to analyze the algorithmic complexity or carry out other types of tests
commonly used to validate algorithms in general . To further explore the topic there is
bibliography in this area.
5 https://www.interaction-design.org/literature/article/how-to-conduct-focus-groups
6https://www.interaction-design.org/literature/article/heuristic-evaluation-how-to-conduct-a-heuristic-
evaluation

#### Página / Slide 14

Generally, it will be necessary to carry evaluation and val idation of the decisions in a later
stage, since there are strong interdependencies and decisions taken at one stage will naturally
affect the results at subsequent stages. However, in some cases , evaluation and validation
can be partially carried out at the same stage; for instance, some evaluation can be performed
without implying a full implementation as it is possible to obtain user feedback on selected
visualization or interaction techniques based on low-fidelity prototypes. These prototypes can
be simply paper prototypes, or can be made using a rapid prototyping tool 7. Figure 6 shows
an example of a low -fidelity prototype for user testing to understand whether selected
visualization and interaction techniques support user tasks , before implementing any
functional application.
Figure 6. Example of a low fidelity prototype used in usability tests to evaluate the visualization and interaction
techniques selected to represent the data and support the user tasks.
References and other Bibliography
* Card, S., Mackinlay, J., Shneiderman, S. (1999). Readings in information visualization: using
vision to think. Morgan Kaufmann.
* Fisher, D. and Meyer, M. (2018). Making data Visible. O’Reilly.
7https://www.interaction-design.org/literature/article/prototyping-learn-eight-common-methods-and-best-
practices
Casualties

#### Página / Slide 15

https://learning.oreilly.com/library/view/making-data-visual/9781491960493/cover.html
* Kirk, A. (2019). Data Visualisation A Handbook for Data Driven Design (2nd ed.). Sage.
* Kirk, A. (2012). Data Visualization: A successful design process. Pack Publishing.
https://learning.oreilly.com/library/view/data-visualization-a/9781849693462/cover.html
* Mazza, R. (2009). Introduction to Information Visualization, Springer.
* Munzner, T. (2014). Visualization Analysis and Design. A K Peters/CRC Press.
https://learning.oreilly.com/library/view/visualization-analysis-and/9781466508910/
* Saffo, D., Di Bartolomeo, S., Crnovrsanin, T., South, L., Raynor, J., Yildirim, C., & Dunne, C.
(2024). Unraveling the Design Space of Immersive Analytics: A Systematic Review. IEEE
Transactions on Visualization and Computer Graphics, 30(1), 495 –506.
https://doi.org/10.1109/TVCG.2023.3327368- Shneiderman, B. (1996). "The eyes have it: a
task by data type taxonomy for information visualizations". Proceedings 1996 IEEE Symposium
on Visual Languages, pp. 336-343.
* Skarbez, R., Polys, N., Ogle, J. T., North, C., & Bowman, D. (2019). “Immersive Analytics:
Theory and Research Agenda”. Frontiers in Robotics and AI, 6 (September)
* Spence, R. (2014). Information Visualization, An Introduction. Springer.
* Telea, A. (2015). Data Visualization, Principles and Practice (2nd ed.). Routledge.
https://learning.oreilly.com/library/view/data-visualization-2nd/9781466585263/
* Tufte, E. (2001) The Visual Display of Quantitative Information, 2nd ed., Graphics Press, 2001
* Ward, M., G. Grinstein, D. Keim (2010). Interactive Data Visualization. A K Peters/CRC Press.
* Ware, C. (2013). Information Visualization, Perception to Design, 3nd ed., Morgan Kaufmann.
https://learning.oreilly.com/library/view/information-visualization-
3rd/9780123814647/xhtml/CHP003.html


---

## Documento 6: Técnicas de Representação Visual (Marcas, Canais e Cor)

**Ficheiro Original:** `Representation-2026.pdf`  
**Total de Páginas / Slides:** 84  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

Representation
Visual encoding of value
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática
Beatriz Sousa Santos, University of Aveiro, 2026
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática
Covid-19 World Map: Cases, Deaths and Global Trends - The New York Times

#### Página / Slide 2

Interaction with data governed by high-order cognitive processes involves:
* Representation (how to code visually the data)
* Presentation (what/when/where to show on the screen)
* Interaction (how to let users explore the data)
DATA
PERCEPTION
INTERPRETA TION
REPRESENTATION of data
PRESENTATION of the
represented data
INTERACTION to select
the required view of data
The scope of this book
HIGHER-ORDER
COGNITIVE
PROCESSES
Internal modelling
Strategy formulation
Problem (re)formulation
Evaluation of options
Decision making
etc.
(Spence, 2007)
3

#### Página / Slide 3

* The Human Visual system is the product of millions of years of
evolution
* Although very flexible, it is tuned to
data represented in specific ways
* If we understand how its mechanisms
work we will be able to produce better results
4
Remember:

#### Página / Slide 4

* Visual attributes as size, proximity are quickly processed by visual
perception, before the cognitive processes come into play
320
260
380
280
Example: mapping numerical values
to the length of bars:
(Mazza, 2009)
6

#### Página / Slide 5

Example of change blindness
(Spence, 2007)
7
Some more examples
on how humans see…
and their limitations…
Analyze carefully the image

#### Página / Slide 6

Example of change blindness
(Spence, 2007)
What is missing now?
8

#### Página / Slide 7

Inattentional blindness
The Monkey Business Illusion
Change blindness
Derren Brown - Person Swap
9

#### Página / Slide 8

Designing a Visualization
* The process must be preceded by good design
* The main problem in designing a visual representation is the choice of mapping,
as to:
* help the user to attain their goals
* faithfully reproducing the information codified in the data
* The visual representation suitable depends on:
* the nature of the data and phenomenon
* the users’ tasks and needs (the questions)
* the user profile and context of use
* …
10

#### Página / Slide 9

Procedure to follow to create visual representations of abstract data
Taking into consideration the users’ tasks, profile and context of use:
1. Define the problem and the users’ questions, profile and context of use
2. Examine the nature of the phenomenon and data
3. Pre-process the data
4. Determine the number of attributes
5. Choose the visual structures (how to represent the data)
6. Establish how and when to present to the user
and the type of interaction
test several ideas and redesign when needed… 12

#### Página / Slide 10

quantitative
Measure scale of data to represent ordinal
categorical
univariate
number of variables/ bivariate
attributes trivariate
multivariate
tables
networks
dataset types spatial or geographical
fields
geometry
…
Next: visualization techniques
organized according the n. of
variables/attributes (1, 2, 3, n)
of tabular data
14
Important aspects to consider to select a Visualization technique:
continuous
Nature of phenomenon
discrete

#### Página / Slide 11

Common Visualization Techniques
for univariate, bivariate and trivariate data
Univariate data dot plot
box plot
bar chart
histogram
pie chart
…
Bivariate data scatter plot
line plot
time series
…
Trivariate data surface plot
contour plot
3D representation
bubble plot
…
Cherries
Apples
Kiwis
Grapes
Oranges
y
x
x
t
x
z
y
15

#### Página / Slide 12

Representing univariate data
* A common situation consists in representing a set of values
* Well established techniques exist
* But new ones can be invented!
Example:
Price for a number of cars:
* dots on a linear scale
* box plot
(that will answer many questions:
median value, outliers,...)
60
50
40
30
20
10
Price
(£K)
(Spence, 2007)
Dot plot Tukey boxplot
The Boxplot and its pitfalls

#### Página / Slide 13

* precise detail is often not needed
* A bar chart is a common way to represent
one attribute,
* but we may combine to represent more
attributes
17
(Wilke, 2019)
A common way to representing univariate data

#### Página / Slide 14

Simple (and common) representations
of one attribute data
* Two common techniques not to be confused !
Histogram represents a distribution of numerical data
Bar chart represents number of occurrences of categorical/ordinal data
Both represent data by rectangular bars (vertical or horizontal) with length
proportional to the values they represent
Cherries
Apples
Kiwis
Grapes
Oranges
# students Students’ grades
Fruit production
Bins
0-2 3-4 5-6 7-8 9-10 11-12 13-14 15-16 17-18 19-20
grade (0-20)
Tons

#### Página / Slide 15

* Selecting an adequate bin width is important
* Which seems better?
A B C
(Wilke, 2019)

#### Página / Slide 16

Another simple (and too common) representation
20
* Pie Chart
Represents numerical proportion, parts of an whole
The arc length of each slice (its central angle and
area), is proportional to the quantity it represents
Are much controversial:
many experts recommend avoiding them
Save the Pies for Dessert
It is difficult to compare different sections of a pie
chart, or to compare data across different pie charts
Native English
speaking population
Variations of pie charts:

#### Página / Slide 17

* What are the issues with this pie chart?
Exercise
Save the Pies for Dessert
* What are the issues with this pie chart?
* What if the user needs to assess and
compare the companies market share?
* What are the issues with this pie chart?
21

#### Página / Slide 18

22
* Simple criteria to determine whether a pie chart is acceptable
* Consider it only if:
* The parts make up a meaningful whole
* The parts are mutually exclusive
* There are <6 parts and slices have not very different sizes
If the main purpose is to compare between the parts,
use a different chart!
Understanding Pie Charts - eagereyes.org

#### Página / Slide 19

Prize winning Pie chart!
23

#### Página / Slide 20

100 200 300 400
5
4
3
2
1
Price (k euros)
N. of bedrooms
Representing bivariate data
* The scatterplot is a conventional representation
of two continuous variables
Each observation is represented by a point on a two dimensional space
The axes are associated with these two attributes
This representation affords awareness of:
* general trends
* local trade-offs
* outliers
Correlation is not causation
24

#### Página / Slide 21

The line chart
One of the oldest known and ubiquitous Visualizations
Inclination of orbits along the time - Xth century (Tufte,1983)
25
Representing bivariate data

#### Página / Slide 22

* A line chart or line plot or line graph or curve chart displays a
quantitative variable as a series of data points called 'markers'
connected by straight line segments
26
* Basic type of chart common
in many fields
* Often used to visualize a
trend in data over intervals of
time
* Is it reasonable to connect
the data points by a solid
line?

#### Página / Slide 23

* If one attribute is more important than the other or must be examined
first,
* it may be appropriate to employ logical or semantic zoom
Example:
Analyzing a list of cars:
* price is the first attribute to examine
* semantic zoom reveals data about
a second attribute
* This technique is quite general: it can encompass many attributes and many
levels of progressive zoom
60
50
20
10
Price
( £K)
40
30
40
30
35
Ford
Nis san
VWMerc
Jag
Jag
Ford
SEAT
(Spence, 2007)
27

#### Página / Slide 24

* These are only some of the visualization techniques to represent value
* There are a lot more …
* Here are some that you may have seen already
* violin plots
* lollipop charts
* Heat-maps
Heat map – Wikipedia
Some more visualization techniques:
Lollipop plot | the R Graph Gallery
Violin plot - Wikipedia

#### Página / Slide 25

Heat map
May represent quantitative or ordinal data also in tabular format through colour
and help detect patterns
Heatmap - Learn about this chart and tools to create it

#### Página / Slide 26

Representing trivariate data
* Since we live in a 3D world, representing trivariate data as points in a
3D space and displaying a 2D view seems natural
Price
Time
Bedrooms
AB
C
D
* However, these representations
of abstract data can be ambiguous
* This can be mitigated by
interaction,
allowing the user to reorient the
representation
“for 3D to be useful, you’ ve got to be
able to move it” (Spence, 2007)
32

#### Página / Slide 27

* Interaction (brushing) can help – objects identified in one view are highlighted
in the other two planes
* change blindness must be taken into account and ensure that the user
notices the highlight in the other two planes
The highlighting of houses in one
plane is brushed into the remaining
planes.
(Spence, 2007)
33

#### Página / Slide 28

* An alternative representation for trivariate (and hypervariate) data is a
structure formed from the three possible 2D views of the data
Price
Time
Bedrooms
AB
C
D
Scatterplot matrix
Example: houses (price, number of
bedrooms, time of journey to work )
A
B C
D
Price
Bedrooms
(Spence, 2007)

#### Página / Slide 29

Other Simple (and common) representation of 3D data
* In a bubble chart data are represented as a disk that expresses two
of the values through the disk's xy location and the third (less
accurately) through the size of the disk (radius or area?)
* Mapping the atribute/variable to disk size
must be done carefully. The interpretation
of may be ambiguous
* Representing one more dimension
through color
35

#### Página / Slide 30

quantitative
Measure scale of data to represent ordinal
categorical
univariate
number of variables/ bivariate
attributes trivariate
multivariate
tables
networks
dataset types spatial or geographical
fields (continuous)
geometry
…
36
Important aspects to consider to select a Visualization technique:
continuous
Nature of phenomenon
discrete
Next: field data

#### Página / Slide 31

Simple representations of a function
(field) of two variables
* Contour plots
* contour line (a.k.a. isoline, isopleth,
or equipotential curve) of a function of two
variables is a curve along which the
function has a constant value, so that the
curve joins points of equal value.
* Often used in SciVis
* Typical in meteorological charts (isobars
and isothermal curves)
* and maps (to represent altitude or depth)

#### Página / Slide 32

* Surface plots (also often used in SciVis)
* May be combined with color
(preferably in a redundant way and carefully
selecting the scale)
38

#### Página / Slide 33

* Volumetric data
39
Representing a 3D scalar function
volumetric data
3D Slicer image computing platform | 3D Slicer
T
S C

#### Página / Slide 34

Representing
vectors
in a 2D field
IPMA - Corrente à superfície
Fluid flow and vector fields
(video) | Khan Academy
40

#### Página / Slide 35

quantitative
Measure scale of data to represent ordinal
categorical
univariate
number of variables/ bivariate
attributes trivariate
multivariate
tables
networks
dataset types spatial or geographical
fields
geometry
…
Next: visualization techniques
organized according the n. of
variables/attributes (1, 2, 3, n)
41
Important aspects to consider to select a Visualization technique:
continuous
Nature of phenomenon
discrete

#### Página / Slide 36

42
etc.usf.edu/maps/pages/100/167/167.htm
1915 – Orographic Chart of the World
A special category of trivariate data:
Maps (latitude and longitude + a value)

#### Página / Slide 37

Semantic zoom in Google Maps

#### Página / Slide 38

Choropleth maps - A standard approach to communicating aggregated
data by geographical areas using color encoding of the geographic area
They require some care: what are the possible issues?
44
Covid-19 World Map: Cases, Deaths and Global Trends - The New York Times
October/30/2021

#### Página / Slide 39

They require some care: what are the possible issues?
45
Portuguese elections in 1976

#### Página / Slide 40

How can these issues be mitigated?
Visualizations of the US 2020 Election
(choropleth + bar)
47

#### Página / Slide 41

48
* Graduated Symbol Maps are an alternative to the choropleth map;
* Symbols are placed over an underlying map; may show more dimensions
* Avoid confounding geographic area with data values
Obesity in the US (2008)
(Heer et al., 2010)

#### Página / Slide 42

49
* Cartograms distort the shape of geographic regions so that the area
directly encodes a data variable.
* There are several types
* Dorling cartograms represent each geographic region with a sized
circle placed so as to resemble the true geographic configuration
Obesity in the US (2008)
(Heer et al., 2010)
In this example:
* area encodes the total number
of obese people per state
* color encodes percentage of
obese population

#### Página / Slide 43

50
Cartograms:
Using distortion to
represent a variable
Worldmapper | the world as you've never seen it before/
State visits made by Queen Elizabeth II
Population Increase 1973 to 2022
50

#### Página / Slide 44

quantitative
Measure scale of data to represent ordinal
categorical
univariate
number of variables/ bivariate
attributes trivariate
multivariate
tables
networks
dataset types spatial or geographical
fields
geometry
…
Next: visualization techniques
organized according the n. of
variables/attributes (1, 2, 3, n)
of tabular data
51
Important aspects to consider to select a Visualization technique:
continuous
Nature of phenomenon
discrete

#### Página / Slide 45

Representing Hypervariate (multivariate) data
* Many real problems are of high dimensionality
(even after reducing dimensionality…)
* The challenge of representing hypervariate data is substantial and continues
to stimulate invention
* Some of the mentioned representation techniques can be scaled to represent
hypervariate data (to a limited extent),
* Reducing complexity can be mitigated through different ways (e.g. data
preparation, interaction, …)
52

#### Página / Slide 46

Reducing complexity in Visualization
* Consider dimensionality reduction of the dataset
* Several methods can be used to reduce dimensionality (e.g.):
* Principal Components Analysis
* t-SNE (t-distributed stochastic neighbor embedding), etc.
* But there are other alternatives along the visualization pipeline
(e.g. filter)
Available on Moodle:
53

#### Página / Slide 47

Techniques for Hypervariate (multivariate) data Visualization
* Coordinate plots parallel coordinate plots
star (radar, or spider) plots
* Scatterplot Matrix
* Maps
* Icons/glyphs
54

#### Página / Slide 48

* Parallel coordinates plots are one of the most popular techniques for
hypervariate data
* They have a very simple basis
(Spence, 2007)
…
…
55

#### Página / Slide 49

Consider a simple case of bivariate data:
1- A scatterplot represents the price and number of
bedrooms associated with two houses
2- the axes are detached and made parallel; each
house is represented by a point on each axis
3- To avoid ambiguity the pair of points representing a
house are joined and labeled
A
B
Price
Number
of
bedrooms
Price Number
of
bedrooms
Price Number
of
bedrooms
A
B
56

#### Página / Slide 50

* For objects characterized by many attributes the parallel coordinate plots
offer many advantages
A example for six objects, each characterized by seven attributes:
A B C D E F G
The trade-off between A and B, and the correlation between B and C, are
immediately apparent. The trade-off between B and E, and the correlation
between C and G, are not.
trade-off between A and B
correlation between B and C
objects
attributes
57

#### Página / Slide 51

A parallel coordinate plot representation of a collection of cars, in which a
range of the attribute Year has been selected to cause all those cars
manufactured during that period to be highlighted.
58

#### Página / Slide 52

Properties of parallel coordinate plots:
* Suitable to identify relations between attributes
* Objects are not easily discriminable; each object is represented by a polyline
which intersects many others
* They offer attribute visibility (the characteristics of the separate attributes are
particularly visible)
* The complexity of parallel coordinate plots (number of axes) is directly
proportional to the number of attributes
* All attributes receive uniform treatment
59

#### Página / Slide 53

* Star plots (aka radar or spider plots) have many features in
common with parallel coordinate plots
* An attribute value is represented by a point
on a coordinate axis
* Attribute axes radiate from a common origin
* For a given object, points are joined by straight lines
* Other useful information such as average values or thresholds can be
encoded
Sport
Literature
Mathematics
Physics
History
Geography
Art
Chemistry
(Spence, 2007)
object
60

#### Página / Slide 54

Properties of star plots:
* Their shape can provide a reasonably
rapid appreciation of the attributes of
the objects
* They offer object visibility and are suitable to compare objects
(by visibility it is meant the
ability to gain insight pre-attentively;
without a great cognitive effort)
Bob’s performance Tony’s performance
(Spence, 2007) 61
https://syncedreview.com/2019/08/16/deepmind-
bsuite-evaluates-reinforcement-learning-agents/

#### Página / Slide 55

Example:
Use visualization techniques to help answer the following questions:
Is there a relation between wanted salary and experience?
How many candidates ask for a salary in [30000, 50000] and in [55000, 75000]?
How many candidates have an advanced level of English?
Education Age Prof. Experience English Wanted salary
# (MSc/PhD) (years) (years) (Bas/Adv) ($$/year)
1 MSc 22 0 Advanced 36000
2 MSc 23 0 Basic 36000
3 MSc 24 1 Advanced 36000
4 PhD 30 7 Advanced 72000
5 MSc 25 1 Basic 40000
6 PhD 29 5 Advanced 60000
7 MSc 31 7 Advanced 55000
8 MSc 23 0 Advanced 36000
9 MSc 26 2 Intermediate 40000
10 PhD 32 9 Intermediate 65000
11 BSc 30 7 Intermediate 30000
12 PhD 40 17 Advanced 80000
13 MSc 28 4 Advanced 40000
… the complete table has many more candidates and attributes, but you may test with these …

#### Página / Slide 56

Example:
Parallel coordinates using Examples | Flourish
It is necessary to code the ordinal variables:
PhD-4 MSc-2 BSc-1 Advanced-4 Intermed-2 Basic-1 Y-1 N-0
Select the variables units to get similar values in all axes:

#### Página / Slide 57

It is possible to have “details on demand” by user interaction

#### Página / Slide 58

* The scatterplot matrix (SPLOM) is applicable to higher dimensions
* However, as the number of attributes increase, the number of different pairs
of attributes increases rapidly:
* 2 attributes -> 1 scatterplot
* 3 attributes -> 3 scatterplots
* 4 attributes -> 6 scatterplots
We may try to reduce the
number of dimensions
keeping the more relevant
Scatterplot matrix for 6 attributes of a car dataset
65

#### Página / Slide 59

* Another example of Scatterplot
matrix for a car dataset
66
(Heer, et al., 2010)

#### Página / Slide 60

* A single scatterplot can be
used together with other
encoding techniques to
represent data of higher
dimension
https://www.mathworks.com/matla
bcentral/fileexchange/48005-
bubbleplot-multidimensional-
scatter-plots
67

#### Página / Slide 61

A scatterplot representing 5 variables
Hans Rosling's 200 Countries, 200 Years, 4 Minutes: 120 000 values
https://www.youtube.com/watch?v=jbkSRLYSojo
Income (x), Age expectancy (y) , Time (t), Continent (color), Population (size of circle)
68

#### Página / Slide 62

Chernoff Faces allow attribute values to be encoded in the features of
cartoon faces
They were originally used to study geological samples, each characterized
by 18 attributes
Icons (glyphs) represent a number of attributes qualitatively or quantitatively
Chernoff face - Wikipedia
y
x
A stranger
(Tufte, 2001)
69

#### Página / Slide 63

* Examples in SciVis
* Two examples of metaphorical icons:
* with direct relation between icon and object (house icon)
* no direct relation between facial features and attributes they represent
(Chernoff faces)
Glyph (data
visualization) -
Wikipedia

#### Página / Slide 64

Multidimensional icons representing eight attributes of a dwelling
house
£400,000
garage
central heating
four bedrooms
good repair
large garden
Victoria 15 mins
flat
£300,000
no garage
central heating
two bedrooms
poor repair
small garden
Victoria 20 mins
houseboat
£200,000
no garage
no central heating
three bedrooms
good repair
no garden
Victoria 15 mins
Textual descriptions of the dwellings represented by the multidimensional icons
(Spence, 2007)
71

#### Página / Slide 65

OECD Better Life Index | OECD
(Kirk, 2012)
Glyph chart example:
Based on a shape being the main artifact of representation
The physical properties of the shape represent different categorical variables
sized according to the associated quantitative value and distinguished through color
Lisbon

#### Página / Slide 66

Small multiples:
arrangement approach
that facilitates efficient
and effective
comparisons
(Kirk, 2012)
73
Useful arrangement of several charts

#### Página / Slide 67

Dashboards
visual display summarizing a dataset providing information at-a-glance (e.g. KPIs)
74
https://www.nngroup.com/articles/dashboards-preattentive/
Prototype:
“Portal dos
indicadores,
UA”
(Few, 2004)
“A dashboard is a visual display of the most important information needed to
achieve one or more objectives; consolidated and arranged on a single screen
so the information can be monitored at a glance”
What Do We Talk About When We Talk About Dashboards? | IEEE (2019)

#### Página / Slide 68

As seen by people with green-blind deuteranopia; does it work?
https://www.color-blindness.com/coblis-color-blindness-simulator/

#### Página / Slide 69

Dashboards
visual display summarizing the Portuguese transplant situation
76Doação e Transplantação de Órgãos – SNS

#### Página / Slide 70

Population of major cities in England,
Wales and Scotland. Circle area is
proportional to population. (Spence, 2007)
Things that “pop-out”
77
Some more examples
on how humans see…

#### Página / Slide 71

Pre-attentive processing: Things that “pop out”
“We can do certain things to symbols to make it much more likely that they will
be visually identified even after a very brief exposure” (Ware, 2004)
Orientation
Shape
Enclosure
Colour
Where is the blue square?
(Spence, 2007)
78
But we should be careful…

#### Página / Slide 72

79
* How many cherries?
(Ware, 2004)
Color is a strong visual cue

#### Página / Slide 73

80
How many cherries?
Color may support users in many tasks!
Or not ...
Using color is complex as color perception is complex…
Color is a strong visual cue: it may help users perform their tasks
If correctly used

#### Página / Slide 74

Color scales
Fundamental use cases for color in visualization:
* distinguish groups of data (qualitative color scales)
* represent data values (sequential color scales)
* Highlight (accent color scales)
The types of colors and the way in which they should be used are quite different
(some examples next)
81
Fundamentals of Data Visualization

#### Página / Slide 75

Qualitative color scales
Colors are chosen to be clearly distinct
and not stand out relative to others
82
Fundamentals of Data Visualization

#### Página / Slide 76

Sequential color scales
Colors should indicate which values are larger or smaller, and how distant
two specific values are from each other, may be monochrome, diverging …
83
Fundamentals of Data Visualization
monochrome
diverging

#### Página / Slide 77

Accent color scales
85
https://clauswilke.com/dataviz/
These scales contain a set of subdued
colors and a matching set of stronger,
darker, more saturated colors

#### Página / Slide 78

86
A- no preattentive association that
allows efficiently determine the
values (Kirk, 2012)
B- a single hue and a sequential color
scheme representing values in an
immediately understandable way
A B
Color may not help or even make it more difficult!

#### Página / Slide 79

The misuse of colour in science communication
87
The misuse of colour in science communication |
Nature Communications

#### Página / Slide 80

Remember:
* Not everyone sees color:
* The most common form of color
blindness is deuteranopia (“daltonism”)
* There are color blindness simulators:
Try this one:
/
Deuteranopia
Tritanopia
Normal vision
Home - Colour Blind AwarenessCoblis — Color Blindness Simulator –
Colblindor
88

#### Página / Slide 81

Some rules to use color in visualization
89
* Make it right is Black and White
* Less is more, or less is better
* Avoid using fully saturated colors in large numbers and in large areas
* Use fully saturated colors only when you want to highlight
* Use blue in larger areas and not in small areas
* Mind colorblindness and use simulators to test your designs
* When adopting color to distinguish, use colors that are easily distinct
from each other
* …

#### Página / Slide 82

Color models
Are used to measure and produce color
The basic H/W oriented models are RGB (additive) and CMY (subtractive)
RGB: emitting/screens/projectors CMYK: reflecting/printers
Are not related to human perception, but to the physical process
Should not be used directly to produce color scales
90

#### Página / Slide 83

There are color models (HSV and HSL) based
on perceptual variables:
hue (violet, blue, green, yellow, red …)
saturation (amount of white)
value/brightness
used when we intuitively describe colors (e.g. light blue or dark green)
HSV HLS
Are more adequate for users to specify color
Other models (perceptually corrected) are better to specify quantitative color
scales (e.g. L*, a*, b* color model)
91

#### Página / Slide 84

Bibliography
* Kirk, A., Data Visualization: a successful design process, Packt Publishing, 2012
* Kirk, A., Data Visualization: a handbook for data driven design * , Sage, 2016
* Mazza, R., Introduction to Information Visualization, Springer, 2009
* Munzner, T., Visualization Analysis and Design * , A K Peters/CRC Press, 2014
* Spence, R., Information Visualization, Design for Interaction, 2nd ed., Prentice
Hall, 2007
* Spence, R., Information Visualization, an Introduction, 3rd ed., Springer, 2014
* Ware, C., Information Visualization * , 3rd ed., Morgan Kaufmann, 2013
* Wilke, C., Fundamental of Data Visualization, 2019
* Tufte, E., The Visual Display of Quantitative Data, 2nd ed, Graphics Press, 2001
* Books with * and other interesting books at:
https://learning.oreilly.com/playlists/74bfec5e-4346-48ff-82b4-657fda6922b6
92


---

## Documento 7: Desafios de Design, Integridade Gráfica e Escalas

**Ficheiro Original:** `Issues-in-InfoVis-Data and Design-2026.pdf`  
**Total de Páginas / Slides:** 53  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

Issues in Visualization:
Data and Design Process
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática
Beatriz Sousa Santos, University of Aveiro, 2026

#### Página / Slide 2

Interesting questions:
Why have a human in the decision-making loop?
Why have a computer in the loop?
Why use an external representation?
Why depend on vision?
Why show the data in detail?
Why use interactivity?
What is the design space of visualization idioms?
Why focus on tasks?
Why are most designs ineffective?
What resource limitations matter?
How can better be measured? (Munzner, 2014, chap. 1)
3

#### Página / Slide 3

4
Recapping: Information Visualization Reference Model
Visualization can be described as the mapping of data to visual form
supporting human interaction for visual sense making (Card et al., 1999)
Raw
data
Data
tables
Visual
structures Views
task
Data
Transformation
Visual
Mappings
View
Transformation
Human interaction
Visualization is a Human in the loop process! -> which calls for specific
methods
This course focus on Information Visualization

#### Página / Slide 4

The process of creating a Visualization/
a Visual Data Exploration application
5
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática
Human-in-the-loop process

#### Página / Slide 5

6
The process of creating a (simple/static) Visualization
The users should be supported in their tasks (answer their
questions) and get insights from analyzing the visualization
Data may be acquired from the world (e.g. sensors, questionnaires)
or simulated (e.g. Finite Element Analysis, weather models)
Transform Map Display

#### Página / Slide 6

7
“human-in-the-loop” problems involve the user as a part
* They are very complex due to the facts that:
* humans are very complex systems
* not well known
* in general we cannot change them
* Target users’ profile, needs, and context of use must be carefully
considered whenever designing a visualization

#### Página / Slide 7

Visual Data Exploration applications
Developing this type of application implies a specific approach:
Human-centred design
To let the users visually and
interactively explore data it is
necessary to provide ways to
interact along the process
Transform Map Display
An overview of visualization and visual analytics
applications in water resources management -
ScienceDirect
What is Human-Centered Design (HCD)? | IxDF What Is
Human-Centered Design? | Harvard BS

#### Página / Slide 8

* Visualization designers must take into account three very
different kinds of resource limitations, those of:
* Humans,
* Computers,
* Displays (more and more possibilities…)
9

#### Página / Slide 9

How can we produce a Visualization?
10
* There are many possible Visualization solutions, but how to select
the more adequate to a specific case?
* To obtain efficacy it is fundamental:
* a correct definition of goal and user tasks
* apply adequate methods and evaluate
in several iterations until the goals are ~satisfied …
* I.e. using a human-centered approach
Design
Implementation
Evaluation
(Munzner, 2014)
* Designing Visualizations/Vis applications is a “wicked problem”
What Are Wicked Problems and How Might We Solve Them? | IxDF

#### Página / Slide 10

11
Questions to guide the Visualization creation process:
Who are the users (profile and context of usage)
Why the user needs it (tasks and questions to support)
What data to visualize
How to design the visualizations (visualization techniques to use)
After answering the questions
it is easier to select the techniques
Test and iterate several ideas!
Framework for analyzing Visualization use
11

#### Página / Slide 11

The problem of Visualization design
* Only a very small number of possibilities are reasonable …
most are ineffective
Consider multiple alternatives that seem interesting and then
select the best!
(based on evaluation …)
(Munzner, 2014)
12

#### Página / Slide 12

Creating Visualizations
(Mazza, 2009)
* Good design and evaluation is the key to success in producing a Visualization
* Visualization S/W (e.g. Tableau, Spotfire, PowerBi, Flourish Studio, etc.)
can provide many visual templates;
* In spite of variation, all S/W packages follow the same generation process
13
Data structures Visual structures Views
Transformations interactions manipulations
More knowledge about the phenomenon/ more data

#### Página / Slide 13

(Mazza, 2009)
* Creating a visualization can be modeled as a process including several stages:
* data preprocessing and transformation
* visual encoding/ mapping
* creation of images/ views
Note: this is similar to the visualization reference model
14
not forgetting evaluation in several iterations!

#### Página / Slide 14

1. Preprocessing (Data transformation):
* Abstract data (which don´t have a specific connection with physical space)
are rarely in a suitable format for automatic treatment and visualization
* Raw data (data supplied by the world around us, a.k.a. data sets) have to be
given an organized logical structure to be processed by the Visualization S/W
15
Camões, J., Data at Work: Best practices for creating effective charts and
information graphics in Microsoft® Excel®, New Riders, 2016

#### Página / Slide 15

2. Visual encoding
(mapping):
* It is necessary to decide:
* which visual structures to use to
represent the data
* their location in the display
* Some types of abstract data can be easily
mapped to a spatial location
* Examples:
.- data with a geographical or topological
structure
* Yet, many types of data don’t have an easy
correspondence with the dimensions of the
physical space around us How to Display Complex Network Data
with Information Visualization | IxDF
Choropleth maps

#### Página / Slide 16

Rules for visual mapping
Basic for visualization techniques
Three structures must be defined in the visual mapping:
* Spatial substrate
* graphical elements
* graphical properties
* Spatial substrate - dimensions in physical space where the visual representation
is created (can be defined in terms of axes and type of data)
* Graphical elements - anything visible appearing in the space
points, lines, surfaces, volumes
* Graphical properties – properties of the graphical elements to which the human retina
is very sensitive - retinal variables:
size, orientation, color, texture, and shape
18

#### Página / Slide 17

* Spatial substrate axes (x, y, …)
type of data (quantitative, ordinal, categorical)
* Graphical elements points
lines
surfaces
volumes
* Graphical properties retinal variables:
size,
orientation
color (depends on physiology and culture)
texture
shape
* 
19

#### Página / Slide 18

Bertin’s guidance regarding the suitability
of various visual encoding methods to
support common tasks
(Spence, 2007)
Note that only size is adequate to
represent quantity accurately
The marks are
perceived as
PROPORTIONAL
t o each other
Association Selection Order Quantity
Size
Value
Texture
Colour
Orientation
Shape
The marks can
be perceived as
SI MILAR
The marks are
perceived as
DIFFERENT,
forming families
The marks are
perceived as
ORDERED
20

#### Página / Slide 19

Using color and shape to support association:
21

#### Página / Slide 20

The relative difficulty of assessing quantitative value as a function
of encoding method, as established by Cleveland and McGill
(Spence, 2007)
Length
Position
Angle
Slope
Area
Volume
Colour
Density
Most accurate
Least accurate
22

#### Página / Slide 21

3. Creation of views:
* Views are the final result of the generation process
* Producing them corresponds to the “computer graphics phase”:
* Often the quantity of data to represent is too large for the available space
* To overcome this problem there are presentation
and interaction techniques as:
* Zooming
* Panning
* Scrolling
* Focus + context
* Magic lenses
* ...
23Bifocal Display | The Encyclopedia of Human-Computer Interaction, 2nd Ed.

#### Página / Slide 22

Interaction with data governed by high-order cognitive processes involves:
* Representation
* Presentation
* Interaction
(Spence, 2007)
24
The process of visualization
Let us increase the known solution space organizing the methods!
Phenomenon

#### Página / Slide 23

Data Characteristics
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática

#### Página / Slide 24

* Data may have a lot of different forms and there are many techniques and
systems to visualize them
* A data classification is important to:
* predict what visualization techniques are adequate
* make easier the communication about the data
* allow a more systematic approach to Visualization
….
26

#### Página / Slide 25

27
Census Year
Population by age group
Group 1: 0-14 years Groups 2: 15-64 years Group 3: 65 + years
1960 2591955 5588868 708569
1970 2451850 5326515 832760
1981 2508673 6198883 1125458
1991 1972403 6552000 1342744
2001 1656602 7006022 1693493
2011 1572329 6979785 2010064
2021 1331188 6588239 2423639
Attribute/variable
Item/
object
cell
Tabular Data -> InfoVis
3D/4D Spatial Data -> SciVis
https://www.paraview.org/
ParaView for
Computational Fluid
Dynamics
1960 1970 1981 1991 2001 2011 2021
Group 1 Group 2 Group 3

#### Página / Slide 26

Data Abstraction
* Four basic dataset types:
* Tables
* Networks
* Fields (continuous)
* Geometry (spatial)
* Five basic datatypes
* Items
* Attributes
* Links
* Positions
* Grids
28
Categorical
Ordered Ordinal
Quantitative
(Munzner, 2014)
Attribute/variable
Item/object
SciVis
InfoVis

#### Página / Slide 27

* Data representation level:
* Qualitative (or categorical)
* Quantitative (or numeric)
* Data nature:
* Continuous
* Discrete
* Measuring scale:
* Nominal
* Ordinal
* Interval
* Ratio 29
(Spence, 2007)

#### Página / Slide 28

* Examples of measuring scales and types of data:
* nominal --> car brands, gender, animal species…
* ordinal --> week days, preferences, levels measured in a Likert-type scale
* Interval --> date, IQ, temperatures in ºC
* Ratio --> temperatures in ºK, weight, height
* The ratio scale represents the highest level of representation, has a absolute,
non-arbitrary zero (unlike the interval scale)
* This is a general classification and might be used to select the statistical
methods to use with the data
30

#### Página / Slide 29

Model, structure and format of the data
to Visualize
* Consider a data set with three columns:
latitude longitude d
* Which is the most adequate way to visualize these data?
* If d is depth, the selected visualization technique may involve interpolation
(ex: contours)
* If data represent location and the number victims of traffic accidents, interpolation
and contours do not make sense
Know the data structure is not enough
It is necessary to know the phenomenon behind the data!
31

#### Página / Slide 30

* Consider a data set with three columns:
latitude longitude d
* Which is the most adequate way to visualize these data?
Example: beyond the structure
of the data to Visualize
32
* If d is depth or altitude?
the selected visualization
technique may involve
interpolation
(e.g. isocontours,
isosurfaces, 3D surface)

#### Página / Slide 31

* Consider a data set with three columns:
latitude longitude d
* Which is the most adequate way to visualize these data?
Example: beyond the structure
of the data to Visualize
33
* If d is depth or altitude?
the selected visualization
technique may involve
interpolation
(e.g. isocontours,
isosurfaces, 3D surface)

#### Página / Slide 32

* What if the data represent location and the number of “deer crashes”?
* Interpolation and contours don’t make sense!
34
Know the data structure is not enough
It is necessary to know the phenomenon
behind the data and the users’ tasks

#### Página / Slide 33

Data preparation
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática
What is Data preparation? Steps
in the Preparation Process

#### Página / Slide 34

* Data preparation is very important and very time consuming
* Several phases and terms:
Data pre-processing
Data wrangling
Data cleaning, Data tiding …
Data transformation
Data integrity becomes more essential when the volume of data increases
4. Data Preparation | Data at Work: Best practices for creating effective charts and
information graphics in Microsoft® Excel®
“Brilliant visualizations cannot redeem bad data!”
Or
“Garbage in garbage out …” 36

#### Página / Slide 35

Cleansing Data
* Data is dirty: it contains typos, inconsistencies, fails in some
way to meet a standard…
Transforming Data
(at the variable level)
* Encoding
* Aggregation
* Derived data
* Removal
* Standardization
37

#### Página / Slide 36

Examples:
Cleansing Data
Birth date: Feb/30/2000
Temperature: -300 °K
City: Lixboa
Transforming Data
* Encoding – answers to an open question need to be parsed and coded
* Aggregation – detail may be excessive (age: <18; 18-40; 41-65; >65)
* Derived data – add new relevant variables (T range= Tmax-Tmin)
* Removal – remove data that are not needed
* Standardization – M/F; °C or °F
38

#### Página / Slide 37

Developing a Visual data exploration
application
a very brief introduction
39

#### Página / Slide 38

Phases of the development cycle
of a visual data exploration application
Start by understanding the users and their questions to elicit
requirements …
40
(Kirk, 2019)

#### Página / Slide 39

* There are several methods that can be used to help requirement
elicitation of an interactive application, e.g.
* User models (such as Personas)
* Scenarios
* Task analysis
* …
* Low fidelity prototype
* To apply in the Visualization mini-project 41
Typical in user-centered
design approaches
(UCD)

#### Página / Slide 40

Personas
* Personas are fictional characters based on user research to help
understand:
* users’ needs,
* experiences,
* behaviors
* goals
* Foster empathy with users
* Make the design task at hand less complex
* Guide the ideation processes, and help to achieve the goal of
creating a good user experience for the target user group
42Personas – A Simple Introduction | IxDF

#### Página / Slide 41

* Stories and contexts about how the user groups use a future
product/service
* Note the goals and questions to be achieved and sometimes define the
possibilities of how the user(s) can achieve them on the application
* Scenarios are critical for
* designing
* UX testing
(Note: Different from User stories
and Use cases)
43
Scenarios
Usability – Digital.gov
What are User Scenarios? | IxDF

#### Página / Slide 42

44
Available on Moodle:

#### Página / Slide 43

Effective Visualization
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática
Beatriz Sousa Santos, University of Aveiro
The Visual Display of Quantitative Information -
Edward Tufte

#### Página / Slide 44

Effective visualization
Implies saying the truth about the data
Tufte presents a lot of commented examples in his book:
46
Tufte, E., The Visual Display of Quantitative Information, Graphics Press, 1983
There are methods to
evaluate visualizations
that should be used along
the process of creating a
visualization
Lie Factor - InfoVis:Wiki

#### Página / Slide 45

47
this example has several problems:
Legends have a constant size in one side and variable in the other
In roads, future usually lies in front, not behind
Lie Factor = 14.8

#### Página / Slide 46

48
* Perception varies with
* context
* experience
(Tufte, 1983)

#### Página / Slide 47

49
* How do we know that the visual image represents the underlying numbers?
* One way to try to answer these questions is to conduct experiments on the
visual perception of graphics
(Tufte, 1983)

#### Página / Slide 48

50
A “classic” poor visualization example:

#### Página / Slide 49

51
These three parallelipeds have been placed in na optical plane
in front of the other eight, creating the image that the newer
budgets tower over the older ones
Arrows pointing straight up emphasize
recent growth
Horizontal arrows provide emphasis,
Encorage the impression that recent
years have shot up from a small stable base

#### Página / Slide 50

52
Leaving behind the distortion we have a calmer view:
Two statistical lapses also bias the chart :
* Population increased10%
* there was substantial inflation
Final result

#### Página / Slide 51

53
Decorations without lies:

#### Página / Slide 52

Effective visualization: more poor examples analyzed
54
There are methods to
evaluate visualizations
that should be used along
the process of creating a
visualizationPerceptual Edge - Examples
Visualization design objectives | Data
Visualization: a successful design process

#### Página / Slide 53

* Spence, R., Information Visualization, An Introduction, Springer, 2014
* Munzner, T., Visualization Analysis and Design *, A K Peters, 2014
* Kirk, A., Data Visualisation- A Handbook for Data Driven Design, 2nd. Ed.,
Sage, 2019
* Fisher, D., Meyer, M., Making Data Visual. A practical Guide to using
Visualization for insight *, O’Reilly, 2017
* Camões, J., Data at Work : Best practices for creating effective charts and
information graphics in Microsoft Excel *, Pearson Education, 2016
* Ware, C., Information Visualization, Perception to Design *, 3nd ed.,Morgan
Kaufmann, 2012
* Alberto Cairo, How Charts Lie: Getting Smarter about Visual Information, W. W.
Norton & Company; 1st edition, 2020
* Tufte, E., The Visual Display of Quantitative Information, Graphics Press, 1983
* Explore books marked * and other books at the playlist:
Playlist: CT- Data Visualization 55
Main bibliography


---

## Documento 8: Avaliação em Visualização de Informação (Conceitos Gerais)

**Ficheiro Original:** `Evaluation in Visualization.pdf`  
**Total de Páginas / Slides:** 23  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

1
Evaluation in Visualization
It is very difficult to get a good solution to a visualization problem on the first try. As we
mentioned in the document about how to develop visualizations, several iterations of
cycles of conceptualization, prototyping and evaluation are usually necessary to ensure
that the final solution is suitable to help target users accomplish their tasks, in the
context in which they should do so. There a re assessment methods of different nature,
complexity and with different application conditions, and it is a good strategy, in most
cases, to use several, since different methods can provide different and complementary
information. The selection of evaluat ion methods to use, as well as the way to apply
them, will depend on several aspects such as the development phase, the complexity
and criticality of the application, as well as the specificity of the application and target
users. For example, visualizatio ns that will support decision -making with serious
consequences or in critical conditions (such as in monitoring dangerous processes, or in
intensive medical care) should be evaluated in a more exhaustive way, using more
methods, or methods in their more pr ecisely (e.g., testing involving more participants,
target users, or domain experts).
In Visualization we can use evaluation methods from other areas such as Interactive
Computing Systems, Image Processing or Computer Graphics, focusing on different
aspects, such as usability, image quality, or the algorithms used to generate visual
representations; however, to evaluate visual data exploration applications, it is more
common to use usability and user experience evaluation methods (User eXperience-UX),
which should occur at the second and third design levels in the development cycle.
These methods will eventually require some adaptation to the specific nature of these
applications which, although interactive, are characterized by having a very significant
content of visualizations. According to the ISO (International Standards Organization)

#### Página / Slide 2

2
definition, evaluating usability involves evaluating the extent to which a product can be
used by specific users to achieve specific objectives with effectiveness, efficien cy and
satisfaction in a specific context of use. In this chapter we cover the main usability
evaluation methods that can be used throughout the development process, whether for
a simple set of static visualizations, or a sophisticated application for visu al data
exploration. They are organized, according to a commonly used classification, illustrated
in Figure 1, into analytical and empirical methods. The f ormer are carried out by
Visualization experts, not involving participants, and the second are carried out with the
collaboration of participants, as representative as possible of the target users. The
assessment methods we present can be used in the context of formative assessment, or
summative assessment. In the first case, they will be used throughout the development
process, to improve the solution (identifying problems); in the second case, to evaluate
the quality of the final solution (for example, to check whether established requirements
are met, or to compare alternatives).
Figure 1. Possible classification of the main usability evaluation methods that have been used in Visualization
It should be noted that a good evaluation strategy in the context of a development
process should involve the use of seve ral methods and the results obtained should be
used to implement improvements that can solve the identified problems. Occasionally,
it may not be possible to solve all problems due to lack of time or other resources, in
which case resolution priority must be managed according to the severity of the problem
and the cost of its solution; Therefore, serious problems must be resolved, even if this
is costly, but less serious problems can be resolved if it is easy, leaving it up to a new
version to fix them, otherwise.

#### Página / Slide 3

3
Note that, although evaluation is a fundamental activity in the development of a
Visualization solution, whether simpler or more complex, focusing only on evaluation
may not lead to an overall improvement in usability, since it is only one part of a process
iterative. It is always necessary to start from understanding the user's needs, making an
adequate characterization of the problems to be solved by users, which corresponds to
the first level of design; Only then will it be possible to design po tentially useful and
usable solutions, evaluating and improving them based on the results obtained, in
several cycles of design, implementation and evaluation, until the established objectives
are achieved.
A visualization is created to answer a set of questions taking into account a particular
set of data and, being something made “to measure”, it is also necessary to evaluate it
in a personalized way, and understand if it actually allows not only to answer the
questions to be that intends to answer, but adds or allows checking context knowledge
and potentially finding existing patterns in the data, which the user may or may not have
previously known.
1. Analytical methods
Analytical usability evaluation methods do not involve user participation, which, on the
one hand, is an advantage, on the other, it is a disadvantage. Effectively, not involving
users makes the process more expeditious, as well as less complex and expensive;
however, it is simultaneously a limitation, since it is not possible to know the needs and
characteristics of users well and they can vary greatly from one another, making it very
difficult to anticipate their behavior and identify all the problems that a solution may
have. Nevertheless, the use of these methods is very useful. T hey should be used, as
early as possible in the development process, to detect possible problems and improve
the solution, before investing time and effort in developing complex prototypes and
evaluating with users. There are several analytical methods tha t can be adapted for
evaluation in Visualization, with Heuristic Evaluation being the one that has been most
used. Another easily usable analytical method for evaluating data exploration

#### Página / Slide 4

4
applications is the Cognitive Walkthrough. We briefly describe these two methods
below and leave reading suggestions to explore the topic.
1.1 Heuristic evaluation
Heuristic Assessment was initially proposed by Nielsen & Molich in 1990 1. It is an
inspection method in which several experts use sets of rules of thumb (so -called
heuristics) to evaluate the usability of user interfaces. These rules are based on
characteristics that solutions must have to be usable and provide adequate UX. Analysts
must carry out systematic and independent analyzes of all aspects of the user interface
to detect potential usability problems, analyzing compliance with sets of known
heuristics (for example those proposed by Nielsen-Molich2) and prepare a consolidated
report that can help development teams to improve the usability of the solution. This
method has the advantage of being relatively simple to use, not requiring much time or
experience on the part of evaluators to produce useful results; can be used ear ly in the
development process and can be applied to a low -fidelity prototype; however, it can
also be used to evaluate the usability of final solutions. The main limitation of this
method is the fact that it is subjective, i.e., the results will depend on the analysts who
carry out the evaluation. To alleviate this , several analysts should be involved . Some
studies indicate that a number of evaluators between three and five will be adequate
for most cases. Note that, when potential usability problems could cause errors with
serious consequences, we should consider increasing this number, as well as involving
highly experienced evaluators. Adapting this method to be used in Visualization may be
done using sets of specific heuristics, with several sets having been proposed for this
purpose.
1https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/theory-heuristic-
evaluations/
https://www.interaction-design.org/literature/topics/heuristic-evaluation
2 https://www.nngroup.com/articles/ten-usability-heuristics/

#### Página / Slide 5

5
How to perform a Heuristic evaluation
As we mentioned previously, heuristic evaluation is carried out by several evaluators
who begin by carrying out an independent analysis, verifying compliance with a set of
heuristics. Wh enever any of the heuristics appears not to be fulfilled, the evaluator
registers a potential usability problem and the heuristic, or unfulfilled heuristics,
assigning a degree of severity to the problem according to a chosen scale. After everyone
has their analyses, the evaluators communicate and discuss their results and produce a
report aggregating all the results and conclusions. This procedure is important to ensure
independent assessments and maximize the number of problems found. Assessment
results c an be recorded in a written report or by having assessors verbalize their
comments to an observer who records them.
Although the severity of usability problems depends on several aspects (the frequency
with which the problem occurs, the impact if it occurs and its persistence), it is common
to combine them into a single classification as a global assessment, in order to facilitate
prioritization and decision-making in its resolution. A commonly used scale is the scale,
also proposed by Nielsen and Molich, w ith five levels: 0 – I do not consider it to be a
problem; 1- “cosmetic” problem, to be resolved only if possible; 2- minor problem, with
low priority for resolution; 3- serious problem, with high resolution priority; 4- usability
catastrophe, with an unavoidable resolution. The first level (zero) is reserved for use in
the results integration phase, when an evaluator does not consider it to be a problem,
some aspect highlighted by another evaluator as a potential usability problem.
A good way to summarize the results of the various evaluators would be to produce a
table as in Figure 2 in which the potential problems found by each of the evaluators are
presented through an explanatory name of the problem, the severity by each evaluator
and the median of the values for each issue. This helps quickly understand which aspects
require urgent intervention and which can be left for a new version. The report must
also include a detailed description, and illustration of each issue, the unmet heuristics
and possible ways to improve.

#### Página / Slide 6

6
Potential usability issue Grade by evaluator Severity
Description Alice Bruno Carol David Median
Unreliable Internet access 1 3 2 0 1,5
Unclear error messages 3 2 3 3 3
Undistinguishable colour scale levels 2 2 2 3 2
Difficult to see time filter 2 2 3 3 2.5
Confusing map navigation 1 1 2 1 1
Difficult to define Region of Interest 2 2 1 2 2
Figure 2. Example of a table resulting from heuristic evaluation by four evaluators of a visual data exploration
application with a short description, the severity [0,4] and the median for each found potential usability issue.
Heuristics list
The first list of usability heuristics was proposed by the method's authors and includes
ten rules that help to systematically analyze the interaction aspects of an application.
They are quite generic, meaning they also apply to visual data exploration app lications.
However, these applications have a very significant content of visualizations that are not
specifically treated by those heuristics, and specific heuristics have been proposed to be
used in Visualization. In this context, an appropriate strategy could be to carry out a
heuristic evaluation using more than one set of heuristics, seeking to ensure a more
complete analysis of the visualization and interaction aspects. We present below two
sets of heuristics that allow an analysis from both points of view: the heuristics of
Nielsen and Molich and the heuristics of Zuck et al.
Nielsen and Molich3 heuristic lists
There are ten general principles to guide the design of interactive systems to obtain a
usable solution. They are called "heuristics" because they are general rules and not very
specific usability directives.
3 https://www.nngroup.com/articles/ten-usability-heuristics/

#### Página / Slide 7

7
1: Visibility of system status – users must be informed about what is happening;
Adequate feedback must be provided within a reasonable period of time.
2: Correspondence between the system and the real world – user terminology must be
used, with familiar terms, phrases and concepts and follow real-world conventions.
3: User control and freedom – users often select options by mistake; There must be an
obvious and quick way to exit an unwanted state, as well as undo an action or recover it
(undo and redo).
4: Consistency and standards - different terms, situations or actions should not be used
with the same meaning; Existing conventions must be followed.
5: Error Prevention – An error-preventing design is preferable to clear error messages.
6: Recognize instead of remember – objects, actions and options must be clearly visible;
the user should not have to remember information from one part of the dialogue to
another and the instructions for use should be visible or easily accessible whenever
necessary.
7: Flexibility and efficiency of use – there must be “accelerators” that provide more
efficient interaction for experienced users; It should also be possible to customize
frequent actions.
8: Aesth etic and minimalist design - dialogue should not contain irrelevant or rarely
necessary information; supplementary information competes with relevant information
and reduces its relative visibility.
9: Help recognize, diagnose and recover from errors - error messages should use
simple, clear language accurately indicating the problem, suggesting a solution.
10: Help and documentation - although it is preferable if the application can be used
without documentation, it may be necessary to provide help and doc umentation; Help
must be easy to search, concise and focused on the user's task, indicating concrete steps
to be taken.

#### Página / Slide 8

8
Zuk et al. heuristics
This list of specific heuristics includes useful general principles to guide the design of
visualizations to achie ve a solution that is effective. They facilitate a more detailed
analysis of specific aspects not addressed by previous heuristics and are based on
studies in the areas of Vision and Visualization Sciences. They address aspects of visual
perception, a fundamental theme in Visualization, but very complex, as well illustrated
by Adelson's illusion, which we can see in Figure 3. In this image, squares A and B appear
to have a very different color, although they have exactly the same gray level,
demonstrating that what we understand from an image is not just related to the levels
of light intensity that reach our retinas and alerting for the need to take perceptual
aspects into consideration in the design of a visualization.
Figure 3. Adelson´s visual illusion: A e B have exactly the same grey level; however, they are perceived as having
very different levels4.
The heuristics of Zuk et al. were obtained by analyzing a set of works carried out by
researchers in the field of Visualization and include the following principles:
1: The visual representation must be long enough to be perceived – for example, the
smallest bar in a bar graph must be long enough to be easily visible; Figure 4 shows an
example (on the left) where this does not always happen.
2: Color in general does not provide order information – for example, the levels of a
scale represented by red, green and blue will not be perceived as having an order; if you
want to convey an order, progressive levels of gray or the same tone should be used (for
4 https://michaelbach.de/ot/lum-adelsonCheckShadow/

#### Página / Slide 9

9
example, starting with a lighter shade of gray, gradually darkening to black); This will
allow you to easily understand that there is an order, although the direction of the scale
may be ambiguous (for example, black represents which end of the scale?).
3: The perception of color varies according to the size of the colored item – there is a
complex relationship between color, size and shape in perception; the color of very small
areas is difficult to perceive, so we should avoid using color in very small visual marks in
visualizations; the perceived size also varies with color.
Figure 4. Examples illustrating the Zuk et al. heuristics 1 and 4: on the left, some bars are too small and almost
indistinguishable; the left circle seems lighter than the circle on the right, while they have the same colour.
4: Local contrast affects the perception of color and gray levels – local contrast affects
the perception of color due to its role in the process of color constancy (the ability to
perceive the co lor of an object consistently under various lighting conditions ); this
implies that the same color is also perceived differently according to the background it
is on (including gray levels, as we can see in figure 16.4 (on the right); we must,
therefore, take this aspect into account when designing a visualization.
5: Consider people with color perception problems – there is a significant percentage
of users with this type of problem (the most common is color blindness, which implies
difficulty in distinguishing greens and reds), so we should avoid conveying information
only through color, or, alternatively, be careful to use a simulator (for example Coblis 5)
to check how the visualization is perceived by users with these characteristics.
5 https://www.color-blindness.com/coblis-color-blindness-simulator/

#### Página / Slide 10

10
6: Pre-attentive processing increases with the field of vision – Pre-attentive processing
corresponds to the process that occurs in the subconscious in which important
information is filtered, making it possible to take advantage of this type of rapid
processing of visual stimuli in visualization design. Spontaneously perceiving visual
characteristics (such as color, shape or moveme nt), i.e., without requiring conscious
analysis, becomes easier when the field of vision is larger.
7: Quantitative assessment requires variation in position or size – so that users can
perceive a quantitative value, with the maximum possible precision, fr om a visual
representation, it must be represented by the length of a visual mark or the position
along of an axis. Figure 5 shows the results of a widely used study on the relative
difficulty of evaluating a quantitative value as a function of the coding mechanism.
Figure 5. Relative accuracy of quantitative values visual encoding methods according to the study by Cleveland
and McGill (adapted from Spence, 2014).
8: Preserve data dimensionality in visual representation – maintaining data
dimensionality helps to understand it, allowing you to obtain meaningful insights and
make informed decisions; In general, we should only use three -dimensional
representations if the data is also three -dimensional (for example, data obt ained from
a patient's Computed Tomography); in other situations, in general, we should avoid it.
Length
Position
Angle
Slope
Area
Volume
Colour
Density
Most accurate
Least accurate

#### Página / Slide 11

11
9: Represent the greatest amount of data in less space – condensing high-dimensional
data into a smaller space, keeping as much information as possible (i.e., dimensionality
reduction), aims to reduce the complexity of the visual representation without losing
critical patterns, present in the original dataset.
10: Remove the superfluous – space in a visualization is an important asset and must be
used well; irrelevant or rarely necessary information competes with relevant
information and reduces its relative visibility; you must carefully choose what is
represented in the visualization; allowing faster insights and better understanding of
data, facilitating decision making, as the most important information is presented more
clearly.
11: Consider Gestalt laws – Gestalt laws 6 are principles that describe human v isual
perception and how similar elements are grouped, patterns recognized and complex
images understood; are useful for organizing visual elements in a visualization so that it
is easy to understand (for example, the law of Proximity implies that you must place the
name of an attribute close to the axis on which it is represented so that it is easily
understandable that it refers to this axis).
12: Provide multiple levels of detail – the ability to analyze data with different levels of
detail allows you to support diverse analytical needs and facilitate a deeper
understanding of the data, allowing users, for example, to identify patterns and
recognize relationships that may not be immediately apparent. apparent at first
analysis.
13: Integrate text whenever relevant – text, for example in the form of visualization
titles, as well as axis captions, is essential for a visualization to be understandable; we
must use carefully selected notes; Annotations are informative elements that provide
valuable context, ex planation, and highlighting. They are essential for improving the
effectiveness, clarity and overall impact of visualizations, allowing for better
understanding and interpretation of data and phenomena.
6 https://www.interaction-design.org/literature/topics/gestalt-principles

#### Página / Slide 12

12
1.2 Cognitive Walkthrough
While Heuristic Evaluation is probably the method that has been most used to
analytically evaluate a visualization or a visual data exploration application, there are
other methods that can easily be adapted, such as Cognitive Walkthrough, or the use of
indices based on the human visual and cognitive systems characteristics.
Cognitive walkthrough 7 is a task -based usability inspection method that involves a
multidisciplinary team of evaluators (including usability experts and programmers,
among others) who go thr ough each step of a task flow and answer a set of questions,
with the objective of identifying aspects of the user interface that may present
difficulties for users. This method is especially suitable for evaluating ease of learning,
so it can be used with benefit to evaluate visualizations and applications that should be
especially intuitive and easy to learn to use. In its original version, it included four
questions that should be answered at each step of the task under analysis; however, a
simpler version, the Streamlined Cognitive Walkthrough, includes only two questions:
1. Will the user know what to do in this step?
2. If the user performs the correct action, will they be able to recognize that they are
progressing towards their goal?
The team takes n ote of situations in which the answers are not affirmative to these
aspects, which need to be improved. Like heuristic evaluation, cognitive walkthrough
allows you to find problems at an early stage of development, without having to
organize a usability test, which can be expensive and time-consuming. It corresponds to
an analysis more focused on the ease of learning of just a set of tasks to be performed
by a user, while heuristic evaluation corresponds to a more general analysis of usability.
Note that the use of these analytical methods can be very useful, but does not eliminate
the use of empirical methods, as previously mentioned.
7 https://www.nngroup.com/articles/cognitive-walkthroughs/
https://www.interaction-design.org/literature/article/how-to-conduct-a-cognitive-walkthrough

#### Página / Slide 13

13
2. Empirical Methods
Empirical usability evaluation methods involve participants who are as representative of
the target users as possible. We can divide them into Survey methods (Interviews or
Questionnaires), Observation, Utility or Usability Tests and Controlled Experiments. The
first two types are often used together in usability testing and controlled experiments,
where we ask participants to use a visualization or application, while we observe them
and ask them some questions, usually when they have finished using it. However, they
can also be used in isolation, in this case, more frequently, within studies to establish
usability requirements or evaluate usefulness. In visualization, since solutions are very
often developed to support domain experts in very specific situations, it becomes
especially interesting to carry out utility tests to find out whether the solution can be
used with benefit by these users.
We can consider that usability tests are generally used in an “engineering approach”, to
improve and evaluate a solution and controlled experiments, whose planning and
implementation is more complex, are mainly used in a research context to test
hypotheses (for example, whether visualization technique A is more suitable than B, for
specific users to perform a certain task, in a certain context). Empirical methods allow
direct and valuable information to be obtained about how users use the solution under
development and the problems they encounter; however, this does not mean that
analytical methods are not used; As we mentioned previously, we should desirably use
both types of methods, as they are complementary.
Below we briefly describe the main empirical methods in their most used variants in
Visualization. It is important not to forget that studies involving users involve issues of
ethics and data privacy that must be taken care of by consulting an Ethics Committee.
2.1 Inquiry
We can divide survey methods into Interviews and Questionnaires; In either case, they
must be carefully prepared so that at the end of the process it is possible to obtain

#### Página / Slide 14

14
results that answer the questions that motivated the questionnaire or interviews. These
methods are widely used in Social Sciences and there is an extensive bibliography on
how to prepare and analyze the data collected, such as the book by G. Larossi (2011) 8.
Questionnaires have the advantage of being able to easily reach a large number of
participants; however, interviews, although longer, are more flexible, being easily
adaptable to the particular circumstances of each participant. In Visualization, these
methods are often used to identify requirements, to understand the pr oblem and the
target users. They are also used in evaluation, more frequently integrated into user tests
and controlled experiments; however, questionnaires can be used to evaluate views
with the great advantage of being sent to participants by email and posted on a website.
They can also be used on crowdsourcing platforms, with studies suggesting that this type
of approach can produce useful assessment results in a short time.
There are questionnaires for usability evaluation, already widely used and with well-
known results, generic enough to also be used with benefit in the evaluation of visual
data exploration applications. We mention two well -known ones: the System Usability
Scale (SUS) and the Questionnaire for User Interface Satisfaction (QUIS) 9. Both must be
answered by participants after using the application and include a set of questions that
ask users' opinions regarding various aspects (ease of use and learning, as well as
satisfaction). Answers are given on an ascending scale of 1 to 10 and allo w a generic
indication of the usability of the application to be obtained.
2.2 Observation
Observation is a method widely used in usability testing and controlled experiments,
also in Visualization. As the name implies, it involves observing participants, usually
8 The Power of Survey Design: A User's Guide for Managing Surveys ... - Giuseppe Larossi
9 https://www.usability.gov/how-to-and-tools/methods/system-usability-scale.html
https://digital.ahrq.gov/health-it-tools-and-resources/evaluation-resources/workflow-assessment-
health-it-toolkit/all-workflow-tools/questionnaire

#### Página / Slide 15

15
while they perform tasks with the help of visualizations or the application under
evaluation. There are several types of observation, more or less complex and expensive
to implement, with advantages and disadvantages that must be weighed before usi ng
observation in specific situations. A simple possibility consists of direct observation, in
which the observer observes, as discreetly as possible, what the participant is doing and
takes note of relevant aspects for later analysis. This way of observing is simple, but the
observer must be careful not to interfere, except when strictly necessary (for example,
when the participant requests help or is having great difficulty in carrying out the task,
in order not to waste time unnecessarily). Indirect observation through a glass mirrored
on only one side, as found in some usability laboratories, has the advantage of allowing
the observation of the more natural behavior of participants who, not seeing the
observers, more easily forget that they are watching. be observed. It is also possible to
record participants' behavior on video for later analysis. Another form of observation
that can help obtain more relevant information is to ask the participant to “think out
loud”, that is, to justify what they are doin g. However, it has the disadvantage of
changing the participant's behavior and, sometimes, what they are transmitting is what
they are doing and not why they are doing it. It is also possible to use a combination of
several of the ways described.
In any ca se, it will always be necessary to inform and request permission from
participants to be observed. The so-called “informed consent” is a fundamental step in
any study with participants and should be one of the first steps in this type of study.
2.3 Utility tests
As we mentioned earlier, in visualization, solutions are very often developed to support
domain experts (e.g. doctors, engineers or scientists) in very specific situations. As these
solutions are tailor -made for these situations, evaluating the exte nt to which they
actually allow you to provide relevant information is extremely important. It is,
therefore, a good strategy to conduct utility tests to find out whether the solution can
be used with benefit by its intended users. These tests, being focused on evaluating the
practical value of an application or visualization technique to support users' goals,

#### Página / Slide 16

16
generally include the use of observation methods and surveys of domain experts who
are asked to explore the solution and provide feedback. They may also involve trying to
understand whether the solution provides complex, qualitative, unexpected and
relevant insights from the visual analysis of the data. The tests are carried out in a case
study format, individually, in which the application is presente d to the user, who is
instructed to use the “think aloud” protocol. In this way, when interacting with the
visualization, in a freer or more structured way, domain experts verbalize insights,
frustrations, eventual discovery of new patterns or verification of context knowledge.
As the results of utility tests are predominantly qualitative, their analysis must
consolidate and harmonize the different case studies, reflecting positive points, needs
and gaps in the solution.
These tests allow you to better understand the practical benefits and limitations of the
solution, ultimately guiding improvements in design and implementation that lead to
better results for target users. They additionally complement other forms of evaluation,
as they provide a measure of h ow useful the visualization or application actually is,
validating its relevance to the context in which it was created.
2.4 Usability tests
So-called Usability Tests are fundamental in the evaluation of interactive systems in
general, as well as applicati ons involving visualization. They allow you to detect
problems that might otherwise not be identified. They aim to test the ease of use of a
final design or solution with a group of participants representative of the target users.
They usually involve obse rving participants as they perform specific tasks 10 and can be
carried out based on prototypes with increasing degrees of fidelity throughout the
development process. They provide insights into users’ goals, preferences, as well as
difficulties; They help reduce development costs and adapt the solution to u sers,
increasing satisfaction and accessibility. They are crucial for determining usability and
10 https://www.interaction-design.org/literature/topics/usability-testing

#### Página / Slide 17

17
ensuring that it ends up meeting users’ expectations. They can be used in formative
assessment, as they allow us to understand which improvements are necessary, or in
summative assessment, to determine the degree of usability, for example to compare
alternatives or to ensure that usability requirements are verified.
The main objectives of a usability test are to determine whether users can complete
tasks successf ully and independently; evaluate their performance and level of
satisfaction while trying to complete tasks, identify problems and their severity, as well
as find solutions to these problems.
How to perform a usability test
Carrying out a test to evaluate the usability of a visualization application involves a set
of steps; Firstly, it will be necessary to carefully plan the test, defining exactly what you
want to evaluate, identifying the target users and defining the usability measures to be
used and how to collect the corresponding data; At this stage we must also decide
whether to take place in person or remotely, what tasks the participants will need to
carry out, identify the necessary resources, the number of participants and how to
recruit them, as well as the documentation to prepare. It is very important to carry out
a pilot test to rehearse the entire test (for example, check that the tasks are
understandable and the documentation is complete and contains no errors); The results
of the pilot test must be used to correct any problems detected, before carrying out the
usability test with participants. After carrying out the test, it will be necessary to analyze
the recorded data to report the results that should allow the application development
team to implement improvements that can resolve identified problems. This process
may have to be repeated more than once to validate the improvements made. In what
follows we present relevant aspects to consider in the phases of a usability test 11.
Participants
The correct selection of participants is a fundamental aspect for us to obtain significant
results; We should look for participants who are representative of the target users,
11https://www.interaction-design.org/literature/article/the-basics-of-recruiting-users-for-usability-
testing

#### Página / Slide 18

18
considering factors such as age, gender, education and experience i n the application
domain and with visualization. Recruiting appropriate participants can be complex and
we must use criteria to include or exclude potential participants based on relevant
characteristics (e.g., to identify potential participants who have v ision problems, lack
knowledge of the application domain, or be involved in the design or application
development) to avoid biased results. Sample size is also important; In general, it is
considered that between 3 and 5 will be an adequate number of parti cipants, in most
cases, to discover the main usability problems 12.. If statistical significance is desired, a
much higher number of participants will be needed, possibly several dozen, depending
on what is intended to be measured); Note, however, that usabi lity tests generally do
not have this objective. The compensation to be offered to participants is also an
important aspect; It can be just symbolic (like a small gift or a snack), or monetary, based
on the time spent and salary level of the participants.
Tasks to give to participants
When selecting tasks for usability testing of a visualization application, we must create
realistic scenarios based on the target users' workflow, specifying the context and
including all necessary details; however, we should not give too specific instructions
such as “select option x”, or follow “link y”, to avoid users being directed to the answer.
Since it is not possible to include tasks corresponding to all aspects of the application in
a test, we must choose them carefully, and it is a good strategy to include tasks that test
the most important functionality and aspects that have been considered potentially
problematic, for example in a prior analytical assessment. Usability testing should begin
with a period of familiari zation and simple tasks and we should provide one task at a
time so that participants are able to complete the tasks and do not become disoriented.
12 https://www.usability.gov/how-to-and-tools/methods/recruiting-usability-test-participants.html

#### Página / Slide 19

19
Usability measures
We can use several common measures to evaluate different aspects of viewing and
interaction13; In general, measures of effectiveness, efficiency and satisfaction are used.
Some of the most used effectiveness measures are completion rate (percentage of users
who completed tasks); the success rate (percentage of participants who successf ully
completed the task); the error rate (number of errors participants made while carrying
out the task); types of error (provide information on aspects that are not very usable).
Some of the most commonly used efficiency measures are task time (time spent by users
to complete tasks) and number of selections or links followed (measures user
interactions while completing tasks).
We can use several common measures to evaluate different aspects of viewing and
interaction; In general, measures of effectiveness , efficiency and satisfaction are used.
Some of the most used effectiveness measures are completion rate (percentage of users
who completed tasks); the success rate (percentage of participants who successfully
completed the task); the error rate (number of errors participants made while carrying
out the task); types of error (provide information on aspects that are not very usable).
Some of the most commonly used efficiency measures are task time (time spent by users
to complete tasks) and number of selecti ons or links followed (measures user
interactions while performing tasks).
Satisfaction measures correspond to opinions, and it is also possible to record users'
feelings and emotional responses in relation to the application. As we mentioned
previously, t here are well -known questionnaires that allow users to obtain a general
assessment of the usability of the application.
Protocol and documentation
When moderating a usability test, it's crucial that we follow best practices to ensure the
session runs smoothly and provides valuable insights. We must warmly welcome
participants and create a pleasant environment during the test, to ensure that they feel
13 https://www.nngroup.com/articles/usability-metrics/

#### Página / Slide 20

20
comfortable during the session; We must clearly communicate the purpose of the
usability test, the tasks involved and what is expected of the participant and ask for their
informed consent. While conducting the test, the moderator must maintain neutrality ,
providing clear instructions to avoid influencing participants and maintaining objectivity
throughout the session. It may be a good option to encourage them to express their
thoughts and actions aloud while carrying out tasks to better understand their decision-
making process; however, as we mentioned previously, in addition to being able to
change natural behavior, sometimes what participants say may not be very useful. It is
good practice to debrief participants after each task to get immediate feedback or
resolve any issues. It is also important to ensure that sessions do not exceed the agreed
duration, respecting the participants' time.
The documentation to be prepared may involve, in addition to informed consent and a
list of tasks for participants, a guide for moderators. This last document must include
precise instructions on what to communicate to participants at the different stages of
the test (for example at reception), record during observation (for example types of
errors made), questions to as k during the interview, or questionnaires that must be
handed out to the participants. All of this documentation must be carefully prepared,
reviewed and tested before being used in a test with participants.
Final report
The final report must include a sum mary of the context and objectives, methodology,
results and recommendations. There are several report templates that can be easily
adapted. Context describes what was tested (e.g. a website or application), where and
when the test was performed, the equip ment used, what was done during the test
(including documentation), the test team and a brief description of the problems
encountered, as well as what worked well. The methodology used must be described in
such a way that it is possible to replicate the te st. We must describe the protocol used
in the testing sessions, the tasks that users performed and the usability measurements
collected. The report must also include the relevant characteristics of the participants
and tables summarizing the responses to t he questionnaires, never identifying the
participants, as well as an analysis of what the experimenters recorded through

#### Página / Slide 21

21
observation or interviews. Tasks that had the highest and lowest completion rates
should be identified, including a summary of effectiveness and efficiency measures such
as successful completion rates and times per task. We must also include summaries of
satisfaction results; Illustrative comments from participants may also be included. The
data collected must be made available in some fo rm and visualizations used to present
the most important aspects. The report should include as specific a description as
possible of the usability problems found, as well as recommendations for their solution.
Although most usability test reports focus on problems, it is also useful to report positive
results. What works well must be maintained or improved.
Carefully planning and executing all aspects of a test is the best way to obtain relevant,
representative results that improve the usability of the appl ication and the user
experience of future target users.
2.5 Controlled experiments
Controlled Experiments are a fundamental instrument of experimental science (for
example, in Physics, Chemistry, or Biology); are used extensively to test and validate
hypotheses formulated based on prior knowledge. They are also used in research in the
area of Visualization; in this case, involving participants. While usability testing is
generally used in a formative evaluation context, controlled experiments are primarily
used for summative usability evaluation. Although both are empirical evaluation
methods, with many aspects in common, there are significant differences between
controlled experiments and usability tests in terms of complexity, nature, objectives and
participants, as well as data collection and analysis. Usability tests focus on evaluat ing
how well participants can perform tasks with an application, with the aim of improving
it, involving a relatively small number of participants. On the other hand, controlled
experiments are more complex; are conducted under carefully controlled conditions by
manipulating independent variables, while keeping others constant, defining various
experimental conditions. Typically, they involve a much higher number of participants
(several dozen), the measurement of dependent variables and analysis of the dat a to
obtain statistical significance of the results. When planning a controlled experiment we

#### Página / Slide 22

22
can use different experimental designs, according to how participants use the different
experimental conditions: within groups, when all participants use all expe rimental
conditions, and between groups, when each participant uses only one experimental
condition. We can also use some combination of these designs. Despite these
differences, the aspects mentioned above remain relevant for usability tests, and in this
case, they must also be carefully planned based on the objectives, which will generally
be to test a set of hypotheses. We must meticulously define the independent variables
(those that we can control) and dependent variables (those that we measure), as we ll
as the secondary variables (that we cannot control, but can influence the result), the
tasks to be asked of the users, the experimental protocol, including the documentation
to support experimenters and participants during the experiment, as well as the final
report. Carrying out a pilot test becomes even more vital than in the case of usability
tests, as many more participants will be involved in a more complex process. The
analysis of the data obtained also becomes much more complex, requiring specific
knowledge of data analysis and statistics. It is especially important to have a specialist
in data analysis and statistics on the team who, in addition to analyzing the data, also
monitors the planning of the experiment to ensure that it will be possible to collect data
that can produce relevant results. There is an extensive bibliography on planning
experiments that can be consulted to delve deeper into the topic; the book by Douglas
Montgomery (2019) is a good reference.
Summary
We have briefly addressed the importance of evaluation in Visualization and described
the main usability evaluation methods that have been used, both in the development of
solutions and in a research context, in Visualization. These methods can involve
participants or not, and it is good practice to use methods of both types, as they can
provide different and complementary information. We describe in more detail two
methods whose use we strongly recommend in the process of developing a Visualization
solution: Heuristic Evaluation and Usability Testing. We also leave reading suggestions
to delve deeper into the topic, which is complex.

#### Página / Slide 23

23
Main bibliography
Carpendale, S. (2008). Evaluating Information Visualizations. In A. et al. Karren (Ed.),
Information Visualization, Human -centered issues and perspectives (pp. 19 –45).
Springer.
Fisher, D. and Meyer, M. (2018). Making data Visible, O’Reilly.
Gonçalves, D., Fonseca, M. J., Campos, P. (2017). Introdução ao Design de Interfaces, 3ª
ed., FCA.
Kirk, A. (2019). Data Visualisation A Handbook for Data Driven Design, 2ª ed., Sage.
Kirk, A. (2012). Data Visualization: A successful design process. Pack Publishing.
Larossi, G. (2011). O Poder da Concepção em Inquéritos por Questionário , Fundação
Calouste Gulbenkian.
Montgomery, D. (2019). Design and Analysis of Experiments, 10ª ed., Wiley.
Molich, R., and Nielsen, J. (1990). Improving a human -computer dialogue.
Communications of the ACM, 33, 3 (March), pp. 338-348.
Munzner, T. (2014). Visualization Analysis and Design. A K Peters/CRC Press.
Telea, A. (2015). Data Visualization, Principles and Practice (2nd ed.). Routledge.
Ward, M., G. Grinstein, D. Keim (2010). Interactive Data Visualization . A K Peters/CRC
Press.
Ware, C. (2013). Information Visualization, Perception to Design , 3nd ed., Morgan
Kaufmann.
Errey, N., Liang, J., Leong, T. W., & Zowghi, D. (2023). Evaluating narrative visualization:
a survey of practitioners. International Journal of Data Science and Analytics .
https://doi.org/10.1007/s41060-023-00394-9
Zuk, T., Schlesier, L., Neumann, P., Hancock, M. S., & Carpendale, S. (2006). Heuristics
for Information Visualization Evaluation. First Workshop on Beyond Time and Errors
Novel Evaluation Methods for Visualization BELIV’06, 1–6.


---

## Documento 9: Métodos de Avaliação: Heurísticas e Testes com Utilizadores (2026)

**Ficheiro Original:** `Evaluation in Visualization-2026.pdf`  
**Total de Páginas / Slides:** 46  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

Evaluation in Visualization
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática
Beatriz Sousa Santos, Universidade de Aveiro, 2026

#### Página / Slide 2

How can we produce a Visualization/ Visual data exploration app?
2
* There are principles (derived form human perception and cognition)
and many visualization techniques (we study some…)
* To obtain efficacy a Human-centered approach is fundamental,
involving:
* a correct definition of goal and user tasks
(the questions!)
* apply adequate methods and evaluate
in several iterations until the goals are satisfied …

#### Página / Slide 3

* Many methods can be used to evaluate a Visualization application
(some specifically developed, others adapted)
* Evaluation methods from other disciplines may and have been
adapted and used to evaluate Visualization applications, as
methods from:
* Human- Computer Interaction
* Image Processing
* S/W Engineering
3
How can we evaluate?

#### Página / Slide 4

* Applications to visually explore data are interactive and should be
usable
* Usability is, according to ISO 9241-11:
“the extent to which a product can be used by specified users to
achieve specified goals with effectiveness, efficiency and satisfaction
in a specified context of use”
* How to measure it??
* We can use methods used in Human-Computer Interaction
4

#### Página / Slide 5

Usability evaluation Methods
* Methods used in Human-Computer Interaction to evaluate usability may
be used to evaluate visualizations and visual data exploration applications
and some have been adapted
Heuristic Evaluation
* Analytical (without users) Cognitive Walkthrough
Model based methods
Review methods
...
Observation usability tests
* Empirical (involving users) Query
Controlled Experiments
...
5
We will focus on some

#### Página / Slide 6

6
P . Parsons, "Understanding Data Visualization Design Practice,"IEEE Transactions on
Visualization and Computer Graphics, vol. 28, n.1, 2022
https://ieeexplore.ieee.org/document/9555646
Methods used by twenty data visualization practitioners:
(including evaluation methods)

#### Página / Slide 7

Heuristic Evaluation (Nielsen and Molich 1990)
* A “discount usability engineering method” for quick, cheap, and
easy evaluation of a UI design
* Most popular usability inspection method; yet is subjective
* It is a systematic inspection of a design for usability
* Meant to find the usability problems in the design so that they can
be attended to as part of an iterative design process
* Involves a small set of analysts judging the UI against a list of
usability principles ("heuristics")
7

#### Página / Slide 8

How to perform HE
* Should be performed by several evaluators (one person will never
be able to find all the problems)
* Evaluators should work independently:
* First get a general idea of the UI
* Then perform a detailed inspection using a set of heuristics
* Listing usability problems (heuristics not followed and severity degree)
* Findings of all evaluators should be integrated in the same report
* The report should help the development teem to prioritize
problem fixing
8
Heuristic Evaluations: How to Conduct - NN/G

#### Página / Slide 9

* Nielsen proposed 10 general usability heuristics, yet there are other sets
(e.g., visualization, web, mobile applications for seniors or children…)
* More details on how to conduct a heuristic evaluation at:
Heuristic Evaluations: How to Conduct - NN/G
* And how to rate severity of the usability problems found:
Severity Ratings for Usability Problems: Article by Jakob Nielsen - NN/G
* The list of problems and severity
rates should help the development team
to priorityse problem fixing
9

#### Página / Slide 10

List of recognized usability principles (“the heuristics”)
1-Visibility of system status
2-Match between system and the real world
3-User control and freedom
4-Consistency and standards
5-Error prevention
6-Recognition rather than recall
7-Flexibility and efficiency of use
8-Aesthetic and minimalist design
9-Help users recognize, diagnose, and recover from errors
10-Help and documentation
10
10 Usability Heuristics for User Interface Design - NN/G

#### Página / Slide 11

Number of problems found by several evaluators
Example:
* Heuristic evaluation of a banking system:
* 19 evaluators
* 16 usability problems
black square - problem found
white square – not found
11
* Conclusion : in general 3 to 5 evaluators seems reasonable
* More evaluators find more problems but cost more …

#### Página / Slide 12

Specific Heuristics for Visualization
* Zuk’s Perceptual and Cognitive heuristics (Zuk et al., 2006)
* Forsell’s. heuristic set for evaluation in InfoVis (Forsell and Johanson,
2010)
* Shneiderman’s “Visual Information-Seeking Mantra”
* Freitas’s et al. Ergonomic Criteria for Hierarchical Information Visualization
Techniques (Freitas et al., 2009)
* Amar and Stasko’s Knowledge and task-based framework
* ...
12

#### Página / Slide 13

13
Zuk and Carpendale’s (2006) heuristics
1-Ensure visual variable has sufficient length
2-Don’t expect reading order from color
3-Color perception varies with size of colored item
4-Local contrast affects color & gray perception
5-Consider people with color blindness
6-Preattentive benefits increase with field of view
7-Quantitative assessment requires position or size variation
8-Preserve data to graphics dimensionality
9-Put the most data in the least space
10-Remove the extraneous (ink)
11-Consider Gestalt Laws
12-Provide multiple levels of detail
13-Integrate text whenever relevant

#### Página / Slide 14

Visual variables must have
sufficient length
14
Too small
Do not expect to easily
perceive order from color
Explaining some of the Specific Heuristics for Visualization

#### Página / Slide 15

15
Color perception
varies with size
of colored item
A set of colors with different hues but equal luminance (L* = 72).
In the squares, these colors are distinct and visually balanced
(www.colorbrewer.org).
They are harder to distinguish in smaller items
Stone, M., “In color perception, size matters”, IEEE Computer
Graphics & Applications. 32, 2, 2012, pp. 8-13
https://ieeexplore.ieee.org/document/6155162

#### Página / Slide 16

Consider people with color blindness
The most common form of color blindness is
deuteranopia (“daltonism”)
There are color blindness simulators
Deuteranopia
Tritanopia
Normal vision
Home - Colour Blind Awareness
Coblis — Color Blindness Simulator –
Colblindor

#### Página / Slide 17

The relative difficulty of assessing quantitative value as
a function of encoding mechanism, as established by
Cleveland and McGill (Spence, 2007)
Length
Position
Angle
Slope
Area
Volume
Colour
Density
Most accurate
Least accurate
Quantitative assessment
requires position or size
variation

#### Página / Slide 18

18
Gestalt Principles
Near stimuli are perceived as a group
Ambiguous stimuli tend to be resolved
Using the simplest explanation
Stimuli tend to be grouped as to minimize
variations or discontinuities
Regions delimited by symmetric tend
to be perceived as coherent figuresStimuli tend to be grouped
in complete figures
Similar stimuli tend to be grouped
(may override proximity)
What are the Gestalt Principles? | IxDF

#### Página / Slide 19

Forsell´s et al. (2010) heuristics
19
Uses heuristics from other sets:
B- Freitas et al.
C - Nielsen
D- Zuck and Carpendale
E- Bastien & Scapin

#### Página / Slide 20

* Select a Visualization application from:
* Spotfire demo gallery
* Tableau Public
* etc.
* Select a set of heuristics (e.g. Nielsen’s or Zuch’s)
* Explore and identify interesting characteristics or problems
* Perform an heuristic evaluation
* Prepare a short presentation with the most interesting results
Practice using heuristic evaluation:
(groups of three students)

#### Página / Slide 21

21Spotfire interactive demos

#### Página / Slide 22

22
Discover | Tableau Public

#### Página / Slide 23

Example: Portugal Launch
Portugal launch | Tableau Public
23

#### Página / Slide 24

24
A Portuguese public example:
monitoring the National Health Service (SNS)
Monitorização do SNS – SNS

#### Página / Slide 25

Usability tests
* “Engineering approach”
* Involve observation and query
* Main aspects:
* Participants
* Tasks
* Test facilities and systems
* Experimental design
* Usability measures
* Data analysis
* May have a complex logistics
25

#### Página / Slide 26

Observation
Has many variants from very simple
to very complex and expensive:
* Direct: observer takes notes
* Indirect: through audio/ video – more complex and time consuming
* Think Aloud: users are asked to explain what they are doing
* Logging: users activity is logged by the system
* Combinations of the previous, etc.
26

#### Página / Slide 27

Query
* Two main variants:
* Questionnaire
(reach more people; less flexible)
* Interview
* Should always be carefully prepared and tested
* Collected data should be carefully analyzed
27
How to Conduct User Interviews | IxDF
Useful Survey Questions for User Feedback Surveys | IxDF

#### Página / Slide 28

Well-known usability questionnaires
* System Usability Scale (SUS)
* Questionnaire for User Interface Satisfaction (QUIS)
* SUS provides a “quick and dirty”, reliable tool for measuring the usability
* It includes 10 questions with five response options
* QUIS is designed to assess a user's subjective satisfaction with the UI
* It is designed to be configured according to the needs of each UI analysis by
including only the sections that are of interest to the user
* Both questionnaires should be completed following use of the UI in question
28

#### Página / Slide 29

System Usability Scale (SUS)
* Provides a “quick and dirty”, reliable tool for measuring the usability
* It includes 10 questions with five response options
* It allows to evaluate a wide variety of products and services
(H/W, S/W, mobile devices, websites and applications)
* Has become an industry standard, with references in over 1300
publications
Benefits of using a SUS
* Is a very easy scale to administer to participants
* Can be used on small sample sizes with reliable results
* Is valid – it can differentiate between usable and unusable systems
29
Usability – Digital.gov

#### Página / Slide 30

SUS Questions
* I think that I would like to use this system frequently.
* I found the system unnecessarily complex.
* I thought the system was easy to use.
* I think that I would need the support of a technical person to be able to
use this system.
* I found the various functions in this system were well integrated.
* I thought there was too much inconsistency in this system.
* I would imagine that most people would learn to use this system very
quickly.
* I found the system very cumbersome to use.
* I felt very confident using the system.
* I needed to learn a lot of things before I could get going with this system.
30
Usability – Digital.gov

#### Página / Slide 31

Scoring SUS
31
Note that:
odd numbered questions represent positive aspects
and
even numbered questions negative aspects…

#### Página / Slide 32

Scoring SUS
32
SUS > 68 would be considered above average
* SUS provides a value in [0-100]
* To obtain the value:
* Add the scores of all questions:
* odd numbered questions - subtracting 1 from the score
* even numbered questions - subtracting their value from 5
* Multiply the sum by 2.5.

#### Página / Slide 33

Controlled experiments
* The “work horse of experimental science” ...
* Important issues to consider:
* Hypothesis
* Variables (input or independent; output or dependent)
* Secondary variables
* Experimental design
* Procedure
* Statistics
33
Biology sample

#### Página / Slide 34

Controlled experiments with humans
Some times referred to as A/B testing
* Define an hypothesis
* Define input (independent), output (dependent) and secondary variables
* Define conditions/treatments (according to the input variables)
* Define experimental design (within-groups/subjects; between groups/subjects)
* Select the participants
* Define the procedure and prepare all the documentation:
* informed consent
* list of tasks and perceived difficulty
* final questionnaire
* list of tasks for the observer to take notes
* Run a pilot test
* Take care of the logistics … and after the experiment analyze data 34
To the user
To the observer
A/B testing - Wikipedia

#### Página / Slide 35

Participants
35
Important issues in usability tests and controlled experiments:
* The total number of participants to be tested
(a valid statistical analysis implies a sufficient number of subjects)
* Segmentation of user groups tested, if more than one
* Key characteristics and capabilities of user group
(user profile: age, gender, computing experience, product experience, etc.)
* How to select participants
* Differences between the participant sample and the user population
(e.g. actual users might have training whereas test subjects were untrained)

#### Página / Slide 36

Tasks
36
* The task scenarios for testing (or experiments)
* Why these tasks were selected
(e.g. the most frequent tasks, the most troublesome tasks)
* The source of these tasks
(e.g. observation of users using similar products, product specifications)
* Any task data given to the participants
* Completion or performance criteria established for each task
(e.g. n. of clicks < N, time limit)

#### Página / Slide 37

Test Facilities and equipment
* The setting and type of space in which the evaluation will be done
(e.g. usability lab, cubicle office, meeting room, home office, home family
room, manufacturing floor, etc.)
* Any relevant features or circumstances that can affect the results
(e.g. video and audio recording equipment, one-way mirrors, or automatic
data collection equipment)
* Participant’s Computing Environment
(e.g. computer configuration, including model, OS version, required libraries
or settings, browser name and version; relevant plug-in, etc. )
* Display and input devices characteristics
* Any questionnaires to be used
37

#### Página / Slide 38

Experimental design: between vs within subjects/groups
38
More participants
Less learning effects
In some situations it is not possible to use a within subjects design
Less participants
Possibly more learning/fatigue effects
(treatments order need to be randomized)
Or

#### Página / Slide 39

Procedure
* Procedure/ protocol: the logical design of the test/experiment
* Participant general instructions and task instructions
* The independent variables and control variables
* The usability measures to be used:
* a) for effectiveness (completeness rate, errors, assists…)
* b) for efficiency (times)
* c) for satisfaction
39

#### Página / Slide 40

We know issues and methods, but how to use them?
A nested model for visualization design and validation:
40
Munzner, T.. A nested model for visualization design and validation. IEEE
Transactions on Visualization and Computer Graphics. 15, 6, 2009, pp. 921–8
* This model can be used :
* to analyze existing systems or papers,
or
* to guide the design process
* Provides explicit guidance on what evaluation methodology is appropriate
and identifies threats to validity at each level
Visualization Analysis & Design - Visualization Analysis and Design [Book]

#### Página / Slide 41

Four levels for visualization design and validation
41
* characterize the tasks and data in the vocabulary of the problem domain,
* abstract into operations and data types,
* design visual encoding and interaction techniques,
* create algorithms to execute these techniques with efficiency and efficacy
3 design levels

#### Página / Slide 42

In each of the four levels it is necessary to :
* 1- learn about the tasks and data of target users in some particular target
domain,
* 2- map problems and data from the vocabulary of the specific domain into a
more abstract description in the vocabulary of computer science (e.g. filter,
retrieve value, sort, find extrema, etc.)
* 3- design the visual encoding, presentation and interaction,
* 4- create an algorithm to carry out the visual encoding and interaction
designs automatically. The issues of algorithm design are not unique to
visualization .
42

#### Página / Slide 43

43
This split into levels is motivated by shared threats to validity at each one:
* Wrong problem: they don't do that;
* Wrong abstraction: you're showing them the wrong thing;
* Wrong encoding/interaction: the way you're showing the thing doesn't work;
* Wrong algorithm: your code is not adequate (e.g. too slow).

#### Página / Slide 44

44
* Output from a level above is input to the level below
* An upstream error inevitably cascades to all downstream levels:
* E.g. a poor choice in the abstraction stage will not create a
visualization system that solves the intended problem, even with
perfect visual encoding and algorithm design .

#### Página / Slide 45

* Evaluating Visualizations is challenging
* It will become more challenging as Visualization evolves to be more
interactive, collaborative, mobile, immersive, multi-sensorial, …
* It is fundamental to:
* evaluate solutions to specific cases
* develop new visualization methods / systems
* establish guidelines
* i.e. to make Visualization more useful, more usable, and more used
45

#### Página / Slide 46

Main Bibliography
* Carpendale, S. (2008). Evaluating Information Visualizations Challenges in
Evaluating Information Visualizations. In A. et al. Karren (Ed.), Information
Visualization , Human-centered issues and perspectives (pp. 19 – 45).
* Gama, S. Gonçalves, D., Sousa Santos, B., Moreira, J. (2025). Visualização de
Informação – Princípios e Técnicas para Compreensão e Comunicação de Dados,
FCA, 2025.
* Munzner, T. (2014). Visualization Analysis and Design, , A K Peters/CRC Press.
* Forsell, C., Johanson, J. (2010). An heuristic set for evaluation in information
visualization. In Proceedings of the International Conference on Advanced Visual
Interfaces AVI2010(pp. 199–206).
* Freitas, C. S., Pimenta, M. S., & Scapin, D. (2009). User-Centered Evaluation of
Information Visualization Techniques: Issues and Perspectives. In Anais do
Colóquio em Informática: Brasil / INRIA, Cooperações, Avanços e Desafios (pp.
2603–2606).
* Zuk, T., Schlesier, L., Neumann, P ., Hancock, M. S., & Carpendale, S. (2006).
Heuristics for Information Visualization Evaluation. In BELIV’06 (pp. 1–6).


---

## Documento 10: Guia Prático de Avaliação e Aplicação do Questionário SUS

**Ficheiro Original:** `Evaluation in Visualization practical assignment_2026.pdf`  
**Total de Páginas / Slides:** 19  

### Conteúdo Integral e Estruturado por Página:

#### Página / Slide 1

Evaluating a Visualization Application
with Heuristic evaluation
Universidade de Aveiro
Departamento de Electrónica,
Telecomunicações e Informática

#### Página / Slide 2

* Many methods can be used to evaluate a Visualization application
(some specifically developed, others adapted)
* Evaluation methods from other disciplines may and have been
adapted and used to evaluate Visualization applications, as
methods from:
* Human- Computer Interaction
* Image Processing
* S/W Engineering
2
How can we evaluate a Visualization Application?

#### Página / Slide 3

Usability evaluation Methods
* Methods used in Human-Computer Interaction to evaluate usability may
be used to evaluate visualizations and visual data exploration applications
and some have been adapted
Heuristic Evaluation
* Analytical (without users) Cognitive Walkthrough
Model based methods
Review methods
...
Observation usability tests
* Empirical (involving users) Query
Controlled Experiments
...
3
We will focus on HE

#### Página / Slide 4

Heuristic Evaluation (Nielsen and Molich 1990)
* A “discount usability engineering method” for quick, cheap, and
easy evaluation of a UI design
* Most popular usability inspection method; yet is subjective
* It is a systematic inspection of a design for usability
* Meant to find the usability problems in the design so that they can
be attended to as part of an iterative design process
* Involves a small set of analysts judging the UI against a list of
usability principles ("heuristics")
4

#### Página / Slide 5

How to perform HE
* Should be performed by several evaluators (one person will never
be able to find all the problems)
* Evaluators should work independently:
* First get a general idea of the UI
* Then perform a detailed inspection using a set of heuristics
* Listing potential issues (heuristics not followed and severity degree)
* Findings of all evaluators should be integrated in the same report
* The report should help the development teem to prioritize
problem fixing
5
Heuristic Evaluations: How to Conduct - NN/G

#### Página / Slide 6

* The following rating scale can be used to rate the severity of usability problems:
0 = I don't agree that this is a usability problem at all (to be used after discussion)
1 = Cosmetic only: need not be fixed unless extra time is available on project
2 = Minor issue: fixing this should be given low priority
3 = Major issue: important to fix, so should be given high priority
4 = Catastrophe: imperative to fix this before product can be released
* The severity of a usability problem is a combination of three factors:
* frequency with which the problem occurs: Is it common or rare?
* impact of the problem if it occurs: Will it be easy or difficult for the users to
overcome?
* persistence of the problem: Is it a one-time problem that users can overcome
once they know about it or will users repeatedly be bothered by it?
6Severity Ratings for Usability Problems: Article by Jakob Nielsen - NN/G

#### Página / Slide 7

* The list of potential issues and severity rates should help the development
team to priorityse problem fixing
* Nielsen proposed 10 general usability heuristics, yet there are other sets
(e.g., visualization, web, mobile applications for seniors or children…)
7

#### Página / Slide 8

List of recognized usability principles (“the heuristics”)
1-Visibility of system status
2-Match between system and the real world
3-User control and freedom
4-Consistency and standards
5-Error prevention
6-Recognition rather than recall
7-Flexibility and efficiency of use
8-Aesthetic and minimalist design
9-Help users recognize, diagnose, and recover from errors
10-Help and documentation
8
10 Usability Heuristics for User Interface Design - NN/G

#### Página / Slide 9

Specific Heuristics for Visualization
* Zuk’s Perceptual and Cognitive heuristics (Zuk et al., 2006)
* Forsell’s. heuristic set for evaluation in InfoVis (Forsell and Johanson,
2010)
* Shneiderman’s “Visual Information-Seeking Mantra”
* Freitas’s et al. Ergonomic Criteria for Hierarchical Information Visualization
Techniques (Freitas et al., 2009)
* Amar and Stasko’s Knowledge and task-based framework
* ...
9

#### Página / Slide 10

10
Zuk and Carpendale’s (2006) heuristics
1-Ensure visual variable has sufficient length
2-Don’t expect reading order from color
3-Color perception varies with size of colored item
4-Local contrast affects color & gray perception
5-Consider people with color blindness
6-Preattentive benefits increase with field of view
7-Quantitative assessment requires position or size variation
8-Preserve data to graphics dimensionality
9-Put the most data in the least space
10-Remove the extraneous (ink)
11-Consider Gestalt Laws
12-Provide multiple levels of detail
13-Integrate text whenever relevant

#### Página / Slide 11

Visual variables must have
sufficient length
11
Too small
Do not expect to easily
perceive order from color
Explaining some of the Specific Heuristics for Visualization

#### Página / Slide 12

12
Color perception
varies with size
of colored item
A set of colors with different hues but equal luminance (L* = 72).
In the squares, these colors are distinct and visually balanced
(www.colorbrewer.org).
They are harder to distinguish in smaller items
Stone, M., “In color perception, size matters”, IEEE Computer
Graphics & Applications. 32, 2, 2012, pp. 8-13
https://ieeexplore.ieee.org/document/6155162

#### Página / Slide 13

Consider people with color blindness
The most common form of color blindness is
deuteranopia (“daltonism”)
There are color blindness simulators
Deuteranopia
Tritanopia
Normal vision
Home - Colour Blind Awareness
Coblis — Color Blindness Simulator –
Colblindor

#### Página / Slide 14

The relative difficulty of assessing quantitative value as
a function of encoding mechanism, as established by
Cleveland and McGill (Spence, 2007)
Length
Position
Angle
Slope
Area
Volume
Colour
Density
Most accurate
Least accurate
Quantitative assessment
requires position or size
variation

#### Página / Slide 15

15
Gestalt Principles
Near stimuli are perceived as a group
Ambiguous stimuli tend to be resolved
Using the simplest explanation
Stimuli tend to be grouped as to minimize
variations or discontinuities
Regions delimited by symmetric tend
to be perceived as coherent figuresStimuli tend to be grouped
in complete figures
Similar stimuli tend to be grouped
(may override proximity)
What are the Gestalt Principles? | IxDF

#### Página / Slide 16

* Select an application to evaluate in Spotfire interactive demos
* Study Zuck’s Heuristics
* Perform the heuristic evaluation of the selected application
* Discuss with the group the found potential issues
* Make a 2 slides presentation with the most interesting potential
issues
Practice using heuristic evaluation and help understand heuristics:

#### Página / Slide 17

Suggested application:
distribution-logistics-inventory-dc - Spotfire® Analytics

#### Página / Slide 18

Suggested application:
Forecasting Energy Consumption and Generation - Spotfire® Analytics
Forecasting Energy Consumption and Generation - Spotfire® Analytics

#### Página / Slide 19

Main Bibliography
* Carpendale, S. (2008). Evaluating Information Visualizations Challenges in
Evaluating Information Visualizations. In A. et al. Karren (Ed.), Information
Visualization , Human-centered issues and perspectives (pp. 19 – 45).
* Gama, S. Gonçalves, D., Sousa Santos, B., Moreira, J. (2025). Visualização de
Informação – Princípios e Técnicas para Compreensão e Comunicação de Dados,
FCA, 2025.
* Munzner, T. (2014). Visualization Analysis and Design, , A K Peters/CRC Press.
* Forsell, C., Johanson, J. (2010). An heuristic set for evaluation in information
visualization. In Proceedings of the International Conference on Advanced Visual
Interfaces AVI2010(pp. 199–206).
* Freitas, C. S., Pimenta, M. S., & Scapin, D. (2009). User-Centered Evaluation of
Information Visualization Techniques: Issues and Perspectives. In Anais do
Colóquio em Informática: Brasil / INRIA, Cooperações, Avanços e Desafios (pp.
2603–2606).
* Zuk, T., Schlesier, L., Neumann, P ., Hancock, M. S., & Carpendale, S. (2006).
Heuristics for Information Visualization Evaluation. In BELIV’06 (pp. 1–6).
Visualization Analysis & Design - Visualization Analysis and Design [Book]


---
