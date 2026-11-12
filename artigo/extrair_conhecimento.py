import os
import re
import sys
import pypdf

# Configurar encoding UTF-8
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

pdf_dir = "artigo"
output_md = os.path.join(pdf_dir, "CONHECIMENTOmd")
root_md = "CONHECIMENTO.md"

pdf_files = [
    ("Vega-Lite_A_Grammar_of_Interactive_Graphics.pdf", "Vega Lite"),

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
