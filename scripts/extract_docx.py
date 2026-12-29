#!/usr/bin/env python3
"""
Extract Principles-of-Cybersecurity-Agentic-AI-2026-Revised-Edition.docx
into structured chapters JSON (src/data/book.json) + figures + cover image.
"""
import html, json, math, os, re, shutil, zipfile, xml.etree.ElementTree as ET
from PIL import Image

REPO = "/home/antigravity/edghafari/cybersecurity-agentic-ai-reader"
DOCX = "/home/antigravity/Principles-of-Cybersecurity-Agentic-AI-2026-Revised-Edition.docx"
FIG_DIR = f"{REPO}/src/assets/figures"
DATA_OUT = f"{REPO}/src/data/book.json"

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
W = f"{{{W_NS}}}"

PARTS = [
    {"id": "part1", "num": "I",   "title": "Foundations",                          "chapters": [1, 2, 3, 4, 5]},
    {"id": "part2", "num": "II",  "title": "Cryptography and Trust",               "chapters": [6, 7, 8]},
    {"id": "part3", "num": "III", "title": "Identity and Infrastructure",          "chapters": [9, 10, 11, 12, 13, 14, 15]},
    {"id": "part4", "num": "IV",  "title": "Threats, Applications and Testing",    "chapters": [16, 17, 18, 19]},
    {"id": "part5", "num": "V",   "title": "Securing AI and Agentic Systems",      "chapters": [20, 21]},
    {"id": "part6", "num": "VI",  "title": "Detection, Response and Resilience",   "chapters": [22, 23, 24, 25, 26]},
    {"id": "part7", "num": "VII", "title": "Risk, Law, Privacy and AI Assurance",  "chapters": [27, 28, 29, 30]},
]

def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60]

def runs_to_html(p):
    out = []
    for r in p.findall(f"{W}r"):
        rPr = r.find(f"{W}rPr")
        is_bold = rPr is not None and rPr.find(f"{W}b") is not None
        is_ital = rPr is not None and rPr.find(f"{W}i") is not None
        is_code = False
        if rPr is not None:
            rStyle = rPr.find(f"{W}rStyle")
            if rStyle is not None and "Code" in rStyle.attrib.get(f"{W}val", ""):
                is_code = True
        parts = []
        for child in r:
            tag = child.tag.split("}")[-1]
            if tag == "t" and child.text:
                parts.append(html.escape(child.text))
            elif tag == "br":
                parts.append("<br>")
            elif tag == "tab":
                parts.append("    ")
        txt = "".join(parts)
        if not txt:
            continue
        if is_code:
            txt = f"<code>{txt}</code>"
        else:
            if is_bold:
                txt = f"<strong>{txt}</strong>"
            if is_ital:
                txt = f"<em>{txt}</em>"
        out.append(txt)
    res = "".join(out).strip()
    # Convert literal newlines in code/policy blocks to <br>
    if "\n" in res:
        res = res.replace("\n", "<br>")
    return res

def plain_text(p):
    return "".join(t.text for t in p.iter(f"{W}t") if t.text).strip()

os.makedirs(FIG_DIR, exist_ok=True)

with zipfile.ZipFile(DOCX, "r") as z:
    rels_root = ET.fromstring(z.read("word/_rels/document.xml.rels"))
    rels = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels_root}

    # Copy all media files
    for rid, target in rels.items():
        if not target.startswith("media/"):
            continue
        raw = z.read(f"word/{target}")
        if "cover_option_3" in target:
            tmp_cov = f"{REPO}/src/assets/cover_raw.png"
            with open(tmp_cov, "wb") as f:
                f.write(raw)
            with Image.open(tmp_cov) as im:
                im = im.convert("RGB")
                im.thumbnail((1200, 1800), Image.Resampling.LANCZOS)
                im.save(f"{REPO}/src/assets/cover.jpg", "JPEG", quality=90, optimize=True, progressive=True)
            os.remove(tmp_cov)
        else:
            fname = os.path.basename(target)
            with open(os.path.join(FIG_DIR, fname), "wb") as f:
                f.write(raw)

    doc_root = ET.fromstring(z.read("word/document.xml"))
    body = doc_root.find(f"{W}body")

chapters = []
current = None
pending_img = None

def start_section(slug, chap_num, label, title, is_appendix=False, part_id=None):
    global current
    if current is not None:
        chapters.append(current)
    current = {
        "slug": slug,
        "chapNum": chap_num,
        "label": label,
        "title": title,
        "isAppendix": is_appendix,
        "partId": part_id,
        "sections": [],
        "blocks": [],
        "wordCount": 0,
        "figureCount": 0,
    }

def part_for_chapter(n):
    for pt in PARTS:
        if n in pt["chapters"]:
            return pt["id"]
    return None

for elem in body:
    tag = elem.tag.split("}")[-1]
    if tag == "p":
        pStyle_el = elem.find(f".//{W}pStyle")
        style = pStyle_el.attrib.get(f"{W}val", "") if pStyle_el is not None else ""
        txt = plain_text(elem)

        # Check for Heading1 -> starts new chapter/section page
        if style in ("Heading1", "Heading 1", "1"):
            if txt.startswith("About this book"):
                start_section("about", 0, "Front", "About This Book", is_appendix=True)
                continue
            m_ch = re.match(r"^Chapter\s+(\d+)\.\s*(.+)$", txt)
            if m_ch:
                num = int(m_ch.group(1))
                ctitle = m_ch.group(2).strip()
                start_section(f"ch{num:02d}", num, f"Ch. {num}", ctitle, is_appendix=False, part_id=part_for_chapter(num))
                continue
            m_app = re.match(r"^Appendix\s+([A-Z])\.\s*(.+)$", txt)
            if m_app:
                letter = m_app.group(1)
                atitle = m_app.group(2).strip()
                start_section(f"appendix-{letter.lower()}", 100 + ord(letter), f"App. {letter}", f"Appendix {letter}: {atitle}", is_appendix=True)
                continue
            if txt == "References":
                start_section("references", 200, "Refs", "References", is_appendix=True)
                continue

        if current is None:
            continue

        # Check for embedded image
        blips = elem.findall(f".//{{{A_NS}}}blip")
        if blips:
            embed = blips[0].attrib.get(f"{{{R_NS}}}embed")
            target = rels.get(embed, "")
            if target.startswith("media/") and "cover_option_3" not in target:
                pending_img = os.path.basename(target)
            continue

        if not txt:
            continue

        # ImageCaption right after image
        if style == "ImageCaption" or (pending_img and txt.startswith("Figure ")):
            if pending_img:
                current["blocks"].append({
                    "type": "figure",
                    "src": pending_img,
                    "caption": txt,
                })
                current["figureCount"] += 1
                pending_img = None
                continue

        # Flush orphan image if caption was missing
        if pending_img:
            current["blocks"].append({"type": "figure", "src": pending_img, "caption": ""})
            current["figureCount"] += 1
            pending_img = None

        if style in ("Heading2", "Heading 2", "2"):
            sid = slugify(txt)
            current["sections"].append({"id": sid, "title": txt, "level": 2})
            current["blocks"].append({"type": "h2", "id": sid, "text": txt})
        elif style in ("Heading3", "Heading 3", "3"):
            sid = slugify(txt)
            current["sections"].append({"id": sid, "title": txt, "level": 3})
            current["blocks"].append({"type": "h3", "id": sid, "text": txt})
        else:
            rhtml = runs_to_html(elem)
            if not rhtml:
                continue
            # Detect code / policy pseudocode blocks
            is_pre = txt.startswith("decide(call, session):")
            current["blocks"].append({
                "type": "code" if is_pre else "p",
                "html": html.escape(txt) if is_pre else rhtml,
                "text": txt,
            })
            current["wordCount"] += len(txt.split())

    elif tag == "tbl" and current is not None:
        if pending_img:
            current["blocks"].append({"type": "figure", "src": pending_img, "caption": ""})
            current["figureCount"] += 1
            pending_img = None
        rows = []
        for tr in elem.findall(f".//{W}tr"):
            cells = []
            for tc in tr.findall(f".//{W}tc"):
                cp = [runs_to_html(p) for p in tc.findall(f"{W}p") if plain_text(p)]
                cells.append("<br>".join(cp))
            if any(cells):
                rows.append(cells)
        if rows:
            current["blocks"].append({"type": "table", "rows": rows})
            current["wordCount"] += sum(len(re.sub(r"<[^>]+>", "", c).split()) for row in rows for c in row)

if current is not None:
    chapters.append(current)

for ch in chapters:
    ch["readingMinutes"] = max(2, math.ceil(ch["wordCount"] / 230))

book = {
    "title": "Principles of Cybersecurity in the Age of Agentic AI",
    "subtitle": "Foundations, Current Practice, and the Security of Autonomous Systems & AI Agents",
    "author": "Dr. Edward H. Ghafari",
    "edition": "Revised Edition · December 2026",
    "parts": PARTS,
    "chapters": chapters,
}

with open(DATA_OUT, "w") as f:
    json.dump(book, f, indent=2)

total_words = sum(c["wordCount"] for c in chapters)
total_figs = sum(c["figureCount"] for c in chapters)
print(f"Extracted {len(chapters)} pages (About + 30 Chapters + 4 Appendices + References)")
print(f"Total words: {total_words:,} | Total figures: {total_figs}")
