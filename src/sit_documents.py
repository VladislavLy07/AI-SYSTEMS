"""Extract editable sections and selected sources from the existing SIT submission."""
from pathlib import Path
from xml.dom import minidom
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import re

ROOT = Path(__file__).resolve().parents[1]
DELIVERY = ROOT / 'delivery/server'
OUTPUT = DELIVERY / 'works'
WORD = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'


def text(element):
    return ''.join(child.data for part in element.getElementsByTagNameNS(WORD, 't')
                   for child in part.childNodes if child.nodeType == child.TEXT_NODE).strip()


def extract():
    OUTPUT.mkdir(exist_ok=True)
    with ZipFile(DELIVERY / 'AI_SYSTEMS_SIT.docx') as source:
        original = source.read('word/document.xml')
        document = minidom.parseString(original)
        body = document.getElementsByTagNameNS(WORD, 'body')[0]
        elements = [node for node in body.childNodes if node.nodeType == node.ELEMENT_NODE]
        starts = [(i, match.group(1)) for i, element in enumerate(elements)
                  if (match := re.match(r'^(?:ЛР|Материал) (\d+)\. ', text(element)))]
        end = next(i for i, element in enumerate(elements) if text(element) == 'Проверка серверов и запуск')
        if [number for _, number in starts] != ['1', '2', '3', '4', '5', '6', '8', '9', '10']:
            raise ValueError('Не найдены разделы исходного отчёта СИТ')
        for (start, number), (stop, _) in zip(starts, starts[1:] + [(end, '')]):
            section = minidom.parseString(original)
            section_body = section.getElementsByTagNameNS(WORD, 'body')[0]
            kept = 0
            for node in list(section_body.childNodes):
                if node.nodeType != node.ELEMENT_NODE:
                    continue
                if not start <= kept < stop and node.localName != 'sectPr':
                    section_body.removeChild(node)
                kept += 1
            rel_path = 'word/_rels/document.xml.rels'
            rels = minidom.parseString(source.read(rel_path))
            relationship_namespace = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
            used_ids = {
                attr.value for node in section_body.getElementsByTagName('*')
                for attr in node.attributes.values() if attr.namespaceURI == relationship_namespace
            }
            media_to_remove = set()
            for relationship in list(rels.getElementsByTagName('Relationship')):
                target = relationship.getAttribute('Target')
                if target.startswith('media/') and relationship.getAttribute('Id') not in used_ids:
                    media_to_remove.add('word/' + target)
                    relationship.parentNode.removeChild(relationship)
            section_files = {
                'word/document.xml': section.toxml(encoding='UTF-8'),
                rel_path: rels.toxml(encoding='UTF-8'),
            }
            with ZipFile(OUTPUT / f'sit-{number}.docx', 'w') as result:
                for name in source.namelist():
                    if name in media_to_remove:
                        continue
                    info = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
                    info.compress_type = ZIP_DEFLATED
                    result.writestr(info, section_files[name] if name in section_files else source.read(name))
    with ZipFile(DELIVERY / 'AI_SYSTEMS_SIT.zip') as source:
        for name in ('lab8.cjs', 'cpp/lab10.cpp', 'results.txt', 'http.txt'):
            (OUTPUT / Path(name).name).write_bytes(source.read(name))


if __name__ == '__main__':
    extract()
