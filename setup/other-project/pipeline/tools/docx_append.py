"""Append sections to the day's YouTube-channel notes docx.

Usage:  python docx_append.py <spec.json>
spec = {"file": "d:/Youtube channel/yt-channel-2026-12-06.docx",
        "blocks": [["h1","Title"],["h2","Sub"],["p","Text"],["b",["item","item"]],
                   ["table",["Col A","Col B"],[["a1","b1"],["a2","b2"]]]]}
Never overwrites existing content. Creates the file (with title) if missing.
Exit 3 if the file is open in Word (locked).
"""
import copy, json, os, sys
from docx import Document

def style_by_id(doc, sid, fallback):
    for s in doc.styles:
        if s.style_id == sid:
            return s
    return fallback

def main(spec_path):
    spec = json.load(open(spec_path, encoding="utf-8"))
    path = spec["file"]
    new = not os.path.exists(path)
    doc = Document() if new else Document(path)
    if new:
        doc.add_heading(spec.get("title", "YouTube Channel Notes"), 0)
    h1 = style_by_id(doc, "Heading1", "Heading 1")
    h2 = style_by_id(doc, "Heading2", "Heading 2")
    bullet_src = next((p for p in doc.paragraphs if p._p.pPr is not None and p._p.pPr.numPr is not None), None)
    table_src = doc.tables[-1] if doc.tables else None

    for blk in spec["blocks"]:
        kind = blk[0]
        if kind == "h1":
            doc.add_paragraph(blk[1], style=h1)
        elif kind == "h2":
            doc.add_paragraph(blk[1], style=h2)
        elif kind == "p":
            doc.add_paragraph(blk[1])
        elif kind == "b":
            for item in blk[1]:
                if bullet_src is not None:
                    p = doc.add_paragraph(item, style=bullet_src.style)
                    p._p.get_or_add_pPr().append(copy.deepcopy(bullet_src._p.pPr.numPr))
                else:
                    doc.add_paragraph(item, style="List Bullet")
        elif kind == "table":
            head, rows = blk[1], blk[2]
            t = doc.add_table(rows=1 + len(rows), cols=len(head))
            if table_src is not None and table_src.style is not None:
                t.style = table_src.style
            else:
                t.style = "Table Grid"
            for i, h in enumerate(head):
                cell = t.rows[0].cells[i]
                cell.text = h
                for r in cell.paragraphs[0].runs:
                    r.bold = True
            for ri, row in enumerate(rows, 1):
                for ci, val in enumerate(row):
                    t.rows[ri].cells[ci].text = val
        else:
            raise ValueError(f"unknown block {kind}")
    try:
        doc.save(path)
    except PermissionError:
        print("LOCKED: close the file in Word and retry")
        sys.exit(3)
    d = Document(path)
    heads = [p.text for p in d.paragraphs if p.style.style_id in ("Heading1",) or p.style.name == "Heading 1"]
    print(f"saved {path} size={os.path.getsize(path)} last_h1={heads[-1] if heads else None}")

if __name__ == "__main__":
    main(sys.argv[1])
