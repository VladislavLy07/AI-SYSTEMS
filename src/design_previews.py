"""Generate HTML report previews for design labs 1–3 from their individual DOCX files."""
import base64
from html import escape
from pathlib import Path
from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph

P=Path(__file__).resolve().parents[1]
def image_html(doc, p):
    output=[]
    for blip in p._p.xpath('.//a:blip'):
        rid=blip.get(qn('r:embed'))
        if not rid: continue
        part=doc.part.related_parts[rid]
        if not part.content_type.startswith('image/'): continue
        encoded=base64.b64encode(part.blob).decode()
        output.append(f'<img loading="lazy" alt="Рисунок из исходного отчёта" src="data:{part.content_type};base64,{encoded}">')
    return ''.join(output)

def render(doc):
    chunks=[]
    for block in doc.element.body:
        if block.tag==qn('w:p'):
            p=Paragraph(block,doc)
            s=p.text.strip()
            style=p.style.name
            image=image_html(doc,p)
            if s:
                if style.startswith('Heading'):
                    level=min(5,max(2,int(style[-1])+1))
                    chunks.append(f'<h{level}>{escape(s)}</h{level}>')
                else:
                    chunks.append(f'<p>{escape(s).replace(chr(10),"<br>")}</p>')
            if image: chunks.append('<figure>'+image+'</figure>')
        elif block.tag==qn('w:tbl'):
            t=Table(block,doc)
            chunks.append('<div class="table-wrap"><table><tbody>')
            for i,row in enumerate(t.rows):
                tag='th' if i==0 else 'td'
                chunks.append('<tr>'+''.join(f'<{tag}>{escape(c.text).replace(chr(10),"<br>")}</{tag}>' for c in row.cells)+'</tr>')
            chunks.append('</tbody></table></div>')
    return '<article class="design-preview">'+''.join(chunks)+'</article>'

def main():
    directory=P/'delivery/academic/design'
    for lab in range(1,4):
        source=directory/f'design-lr{lab}.docx'
        dest=directory/f'design-lr{lab}.html'
        body=render(Document(source))
        dest.write_text(f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Проектирование ИС — ЛР № {lab}</title><style>body{{max-width:1000px;margin:32px auto;padding:0 20px;font:16px/1.6 system-ui,sans-serif;color:#142d40}}figure{{margin:20px auto}}img{{display:block;max-width:100%;height:auto;margin:auto}}table{{border-collapse:collapse;width:100%}}td,th{{border:1px solid #bac8d1;padding:8px;text-align:left}}th{{background:#e8eef2}}.table-wrap{{overflow-x:auto}}</style></head><body>{body}</body></html>''',encoding='utf-8')
        print(dest.name,len(body))
if __name__=='__main__':main()
