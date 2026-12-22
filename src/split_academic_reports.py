"""Generate individual lab reports from original combined DOCX documents.
Keeps original paragraphs, tables, equations and figures; excludes other lab sections.
Run with python-docx installed. This does not change the original reports.
"""
from pathlib import Path
from docx import Document
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH

ROOT = Path(__file__).resolve().parents[1]
DESIGN = ROOT / 'delivery/academic/design/project-report.docx'
STANDARD = ROOT / 'modules/07-standards/variant-3.docx'

def split(src, dest, first, last, expected, heading=None, references=False):
    doc = Document(src)
    paragraphs = doc.paragraphs
    assert expected in paragraphs[first].text, (src, first, paragraphs[first].text)
    body = doc.element.body
    items = list(body)
    start, stop = items.index(paragraphs[first]._p), items.index(paragraphs[last]._p)
    keep = set(items[start:stop])
    ref_items = items[items.index(paragraphs[159]._p):items.index(paragraphs[172]._p)] if references else []
    keep.update(ref_items)
    for item in items:
        if item.tag != qn('w:sectPr') and item not in keep:
            body.remove(item)
    # Trim boundary page breaks but retain all internal layout, figures and tables.
    def empty_break(e):
        return e.tag == qn('w:p') and not e.xpath('.//w:t|.//w:drawing|.//w:object|.//m:oMath') and bool(e.xpath('.//w:br[@w:type="page"]'))
    while len(body) > 1 and empty_break(body[0]): body.remove(body[0])
    while len(body) > 1 and empty_break(body[-2]): body.remove(body[-2])
    if references:
        # Put shared bibliography after the selected lab, even when its source precedes it.
        for item in ref_items:
            body.remove(item)
            body.insert(len(body)-1,item)
        for p in doc.paragraphs:
            if p.text == '2.9 Источники':
                p.paragraph_format.page_break_before = True
                p.runs[0].text = 'Источники'
                for run in p.runs[1:]: run.text = ''
                break
    if heading:
        title = doc.paragraphs[0].insert_paragraph_before(heading, style='Heading 1')
        title.paragraph_format.page_break_before = False
        title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    else:
        doc.paragraphs[0].paragraph_format.page_break_before = False
        meta = doc.paragraphs[1].insert_paragraph_before('Ливенко Владислав Витальевич, ВОЗПИ-31. Преподаватель Каныгин Г. И.')
        meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    # Ensure unused media from other sections are not retained within the report.
    used = {value for element in body.iter() for key,value in element.attrib.items() if key.startswith('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}')}
    for rid, rel in list(doc.part.rels.items()):
        if rel.reltype in {RT.IMAGE, RT.HYPERLINK, RT.OLE_OBJECT, RT.PACKAGE} and rid not in used:
            del doc.part.rels[rid]
    doc.core_properties.title = heading or doc.paragraphs[0].text
    dest.parent.mkdir(parents=True, exist_ok=True)
    doc.save(dest)
    # Round-trip and ensure the extracted section exists.
    check = Document(dest)
    assert expected in '\n'.join(p.text for p in check.paragraphs)

def main():
    for num, first,last,expected,title,refs in [
        (1,27,64,'Обзор предметной области','Предметная область и сравнительный анализ',True),
        (2,65,80,'Организационно-функциональная','Организационная структура и подсистемы',True),
        (3,81,172,'Техническое задание','Техническое задание',False),
        (4,174,202,'Функциональная модель IDEF0','Функциональная модель IDEF0',True),
        (5,203,233,'Функциональная модель IDEF3','Функциональная модель IDEF3 и Swim Lane',True),
    ]:
        split(DESIGN,ROOT/f'delivery/academic/design/design-lr{num}.docx',first,last,expected,f'Лабораторная работа № {num}. {title}',refs)
    for num,first,last in [('1.1',240,247),('1.2',259,265),('1.3',310,320),('1.4',630,665),('2.1',777,795),('2.2',849,857),('2.3',926,939),('3',953,959)]:
        split(STANDARD,ROOT/f'delivery/academic/std/std-lr{num}.docx',first,last,f'Выполнение лабораторной работы {num}')
if __name__ == '__main__': main()
