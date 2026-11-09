import os
import re
import sys
import pypdf

# Configurar encoding UTF-8
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

pdf_dir = "conhecimento"
output_md = os.path.join(pdf_dir, "CONHECIMENTO_COMPLETO.md")
root_md = "CONHECIMENTO_COMPLETO.md"

pdf_files = [
    ("Visualization Assignment 26-27 (2).pdf", "Enunciado e Requisitos do Trabalho Prático (2026/2027)"),
    ("Mockup_Bustabit_EN (1).pdf", "Mockup Inicial do Projeto Bustabit & Perguntas Centrais"),
    ("Data_Basic concepts.pdf", "Conceitos Básicos de Dados e Tipos de Variáveis"),
    ("Introduction-to-Data-Vis-InfoVis-2026.pdf", "Introdução à Visualização de Informação (InfoVis) e Modelos de Referência"),
    ("Developing a Visualzation application.pdf", "Desenvolvimento de Aplicações de Visualização e Tarefas de Interação"),
    ("Representation-2026.pdf", "Técnicas de Representação Visual (Marcas, Canais e Cor)"),
    ("Issues-in-InfoVis-Data and Design-2026.pdf", "Desafios de Design, Integridade Gráfica e Escalas"),
    ("Evaluation in Visualization.pdf", "Avaliação em Visualização de Informação (Conceitos Gerais)"),
    ("Evaluation in Visualization-2026.pdf", "Métodos de Avaliação: Heurísticas e Testes com Utilizadores (2026)"),
    ("Evaluation in Visualization practical assignment_2026.pdf", "Guia Prático de Avaliação e Aplicação do Questionário SUS")
]

def clean_text(text):
    if not text:
        return ""
    # Normalizar quebras de linha
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    # Remover múltiplos espaços horizontais
    text = re.sub(r'[ \t]+', ' ', text)
    # Remover quebras de linha excessivas
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()

print("Iniciando a extração de conhecimento dos PDFs...")

md_sections = []

# Cabeçalho Principal
header = """# Base de Conhecimento Completa · Visualização de Informação (InfoVis 2026/2027)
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
"""

md_sections.append(header)

for doc_idx, (fname, title) in enumerate(pdf_files, 1):
    fpath = os.path.join(pdf_dir, fname)
    if not os.path.exists(fpath):
        print(f"Aviso: {fname} não encontrado.")
        continue

    print(f"Processando [{doc_idx}/10] {fname}...")
    reader = pypdf.PdfReader(fpath)
    num_pages = len(reader.pages)

    doc_md = [f"## Documento {doc_idx}: {title}\n"]
    doc_md.append(f"**Ficheiro Original:** `{fname}`  ")
    doc_md.append(f"**Total de Páginas / Slides:** {num_pages}  \n")
    doc_md.append("### Conteúdo Integral e Estruturado por Página:\n")

    for page_idx, page in enumerate(reader.pages, 1):
        raw_text = page.extract_text() or ""
        cleaned = clean_text(raw_text)
        
        doc_md.append(f"#### Página / Slide {page_idx}\n")
        if cleaned:
            # Formatar títulos ou listas no texto extraído
            formatted_lines = []
            for line in cleaned.split('\n'):
                line_s = line.strip()
                if not line_s:
                    continue
                # Se parecer um bullet ou item de lista
                if line_s.startswith(('•', '-', '*', '–')):
                    formatted_lines.append(f"* {line_s.lstrip('•-*– ')}")
                elif re.match(r'^\d+[\.\)]\s+', line_s):
                    formatted_lines.append(f"{line_s}")
                else:
                    formatted_lines.append(line_s)
            doc_md.append("\n".join(formatted_lines) + "\n")
        else:
            doc_md.append("*(Página exclusivamente visual ou com elementos gráficos sem texto extraível)*\n")

    doc_md.append("\n---\n")
    md_sections.append("\n".join(doc_md))

full_content = "\n".join(md_sections)

# Gravar no destino dentro de conhecimento
with open(output_md, "w", encoding="utf-8") as f:
    f.write(full_content)
print(f"Ficheiro gravado com sucesso em: {output_md} ({len(full_content)} caracteres)")

# Gravar também na raiz para conveniência
with open(root_md, "w", encoding="utf-8") as f:
    f.write(full_content)
print(f"Ficheiro copiado para a raiz: {root_md}")
