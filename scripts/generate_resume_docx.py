import json
import re
import shutil
import sys
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from docx import Document
from docx.enum.text import WD_BREAK


def clean(value):
    return str(value or "").strip()


def lines(value):
    if isinstance(value, list):
        raw = value
    else:
        raw = re.split(r"[\r\n]+", clean(value))
    return [clean(item) for item in raw if clean(item)]


def split_row(value):
    return [clean(part) for part in re.split(r"\s*\|\s*|\s*｜\s*", clean(value)) if clean(part)]


def clear_cell(cell):
    for paragraph in cell.paragraphs:
        paragraph.clear()
    if not cell.paragraphs:
        cell.add_paragraph()


def set_cell_lines(cell, items):
    clear_cell(cell)
    paragraph = cell.paragraphs[0]
    for index, item in enumerate(lines(items)):
        if index:
            paragraph.add_run().add_break(WD_BREAK.LINE)
        paragraph.add_run(item)


def replace_or_append_paragraph(doc, startswith, text):
    target = None
    for paragraph in doc.paragraphs:
        if paragraph.text.strip().startswith(startswith):
            target = paragraph
            break
    if target is None:
        target = doc.add_paragraph()
    target.clear()
    target.add_run(text)


def update_name_contact(doc, data):
    name = clean(data.get("name"))
    contact = clean(data.get("contact"))
    visible_text = "\n".join(p.text for p in doc.paragraphs)
    if name and name not in visible_text:
        paragraph = doc.paragraphs[0] if doc.paragraphs else doc.add_paragraph()
        if not paragraph.text.strip():
            paragraph.add_run(name)
    if contact and contact not in visible_text:
        paragraph = doc.paragraphs[1] if len(doc.paragraphs) > 1 else doc.add_paragraph()
        if not paragraph.text.strip():
            paragraph.add_run(contact)


def update_summary_table(doc, data):
    if not doc.tables:
        return
    table = doc.tables[0]
    summary = clean(data.get("summary"))
    target = clean(data.get("target"))
    jd_fit = clean(data.get("jdFit"))
    items = []
    if target:
        items.append(f"求职目标：{target}")
    if summary:
        items.append(summary)
    if jd_fit and "采纳 JD 匹配建议后" not in jd_fit:
        items.append(jd_fit)
    if items and len(table.rows[0].cells) >= 3:
        set_cell_lines(table.rows[0].cells[2], items)


def update_education_table(doc, data):
    education = lines(data.get("education"))
    if not education or len(doc.tables) < 2:
        return
    table = doc.tables[1]
    while len(table.rows) < len(education):
        table.add_row()
    for row_index, item in enumerate(education):
        parts = split_row(item)
        if len(parts) == 1:
            parts = [parts[0], "", "", ""]
        for cell_index, cell in enumerate(table.rows[row_index].cells[:4]):
            set_cell_lines(cell, parts[cell_index] if cell_index < len(parts) else "")


def update_legacy_experience_tables(doc, data):
    if len(doc.tables) < 3:
        return
    internships = lines(data.get("internships"))
    projects = lines(data.get("projects"))
    jd_fit = clean(data.get("jdFit"))
    if jd_fit and "采纳 JD 匹配建议后" not in jd_fit:
        projects.append(f"JD 匹配补充：{jd_fit}")
    table = doc.tables[2]
    if internships and len(table.rows) >= 1:
        set_cell_lines(table.rows[0].cells[0], internships)
    if projects and len(table.rows) >= 2:
        set_cell_lines(table.rows[1].cells[0], projects)


def update_one_cell_table(doc, table_index, items):
    rows = lines(items)
    if not rows or len(doc.tables) <= table_index:
        return
    set_cell_lines(doc.tables[table_index].rows[0].cells[0], rows)


def update_honors_table(doc, data):
    honors = lines(data.get("honors"))
    if not honors or len(doc.tables) < 7:
        return
    table = doc.tables[6]
    while len(table.rows) < len(honors):
        table.add_row()
    for row_index, item in enumerate(honors):
        parts = split_row(item)
        if len(parts) == 1:
            match = re.match(r"^(\d{4}(?:[.\-]\d{2})?(?:\s*[-—]\s*\d{4})?)\s*(.*)$", parts[0])
            parts = [match.group(1), match.group(2)] if match else ["", parts[0]]
        for cell_index, cell in enumerate(table.rows[row_index].cells[:2]):
            set_cell_lines(cell, parts[cell_index] if cell_index < len(parts) else "")


def update_skills_paragraph(doc, data):
    skills = clean(data.get("skills"))
    if skills:
        replace_or_append_paragraph(doc, "技能", f"技能：{skills}")


def split_contact(contact):
    text = clean(contact)
    email_match = re.search(r"[\w.\-+]+@[\w.\-]+\.\w+", text)
    phone_match = re.search(r"(?:\+?\d[\d\-\s]{6,}\d)", text)
    return {
        "phone": phone_match.group(0).strip() if phone_match else text,
        "email": email_match.group(0).strip() if email_match else text,
    }


def first(items, fallback=""):
    values = lines(items)
    return values[0] if values else fallback


def compact_lines(items):
    return "\n".join(lines(items))


def patch_textbox_placeholders(docx_path, data):
    contact = split_contact(data.get("contact"))
    summary = clean(data.get("summary"))
    jd_fit = clean(data.get("jdFit"))
    evaluation = summary
    if jd_fit and "采纳 JD 匹配建议后" not in jd_fit and jd_fit not in evaluation:
        evaluation = f"{summary}\n{jd_fit}" if summary else jd_fit

    education_parts = split_row(first(data.get("education"), ""))
    internship_parts = split_row(first(data.get("internships"), ""))
    campus_parts = split_row(first(data.get("campus") or data.get("studentWork") or data.get("projects"), ""))
    skills_text = clean(data.get("skills"))
    hobbies_text = compact_lines(data.get("hobbies"))

    school = clean(data.get("school")).replace("毕业院校：", "")
    if not school and education_parts:
        school = education_parts[0]

    replacements = {
        "夸小克": clean(data.get("name")) or "夸小克",
        "出生年月：20XX.XX": clean(data.get("birth")) or "出生年月：20XX.XX",
        "毕业院校：XX大学": clean(data.get("school")) or "毕业院校：XX大学",
        "居住地：浙江杭州": clean(data.get("location")) or "居住地：浙江杭州",
        "电话：：130xxxxxxxx": f"电话：{contact['phone']}",
        "电话：130xxxxxxxx": f"电话：{contact['phone']}",
        "邮箱：xxxxxxx@xxx.com": f"邮箱：{contact['email']}",
        "邮箱：xxxxxxxx@xxx.com": f"邮箱：{contact['email']}",
        "求职意向：XXXX/随时入职": f"求职意向：{clean(data.get('target')) or '目标岗位'} / {clean(data.get('status')) or '随时入职'}",
        "求职意向：XXXX": f"求职意向：{clean(data.get('target')) or '目标岗位'}",
        "求职状态：随时入职time": clean(data.get("status")) or "求职状态：随时入职",
        "XX大学": school or "XX大学",
        "XX中学": school or "XX中学",
        "市场营销": education_parts[1] if len(education_parts) > 1 else clean(data.get("target")) or "目标方向",
        "高三学生": education_parts[1] if len(education_parts) > 1 else "学生",
        "主修课程：市场营销学、消费者行为学、市场调研、品牌管理": education_parts[3] if len(education_parts) > 3 else "主修课程：请补充与目标方向相关课程",
        "主修课程：数学、物理、化学、英语、计算机科学": education_parts[3] if len(education_parts) > 3 else "主修课程：请补充与目标方向相关课程",
        "市场营销专员": internship_parts[1] if len(internship_parts) > 1 else "实践岗位",
        "XX技术有限公司": internship_parts[0] if internship_parts else "实践单位",
        "志愿者": internship_parts[1] if len(internship_parts) > 1 else "志愿者",
        "XX科技馆": internship_parts[0] if internship_parts else "实践单位",
        "会长": campus_parts[1] if len(campus_parts) > 1 else "负责人",
        "部长": campus_parts[1] if len(campus_parts) > 1 else "部长",
        "XX大学市场营销协会": campus_parts[0] if campus_parts else "校园组织",
        "XX中学科学俱乐部": campus_parts[0] if campus_parts else "校园组织",
        "我具备良好的团队合作精神和领导能力，能够带领团队达成业务目标。在工作中，我注重细节，追求卓越，并始终保持对行业最新动态的关注。": evaluation,
        "在校期间，主修广告创意、品牌管理、消费者行为学等课程，多次参与校内外广告设计比赛，获得“最佳创意奖”。具有新媒体运营经验，专业的文案能力，熟悉各大平台的后台操作，熟悉使用Office等办公软件。本人具备专业的素养，踏实开朗，对新媒体抱有浓厚的兴趣与喜爱。": evaluation,
        "熟练掌握SEO/SEM、社交媒体营销、内容营销等数字营销手段。": skills_text or "请补充核心技能。",
        "阅读: 特别喜欢科幻类小说，经常参加读书会分享心得。": hobbies_text or "阅读：请补充兴趣爱好。",
    }

    tmp_dir = Path(tempfile.mkdtemp(prefix="docx-textbox-"))
    tmp_path = tmp_dir / "patched.docx"
    with ZipFile(docx_path, "r") as zin, ZipFile(tmp_path, "w", ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            content = zin.read(item.filename)
            if item.filename.startswith("word/") and item.filename.endswith(".xml"):
                text = content.decode("utf-8")
                for old, new in replacements.items():
                    if old and new:
                        text = text.replace(old, new)
                content = text.encode("utf-8")
            zout.writestr(item, content)
    shutil.copyfile(tmp_path, docx_path)


def main():
    if len(sys.argv) != 4:
        raise SystemExit("usage: generate_resume_docx.py template.docx data.json output.docx")

    template_path = Path(sys.argv[1])
    data_path = Path(sys.argv[2])
    output_path = Path(sys.argv[3])

    data = json.loads(data_path.read_text(encoding="utf-8"))
    doc = Document(str(template_path))

    update_name_contact(doc, data)
    update_summary_table(doc, data)
    update_education_table(doc, data)
    update_legacy_experience_tables(doc, data)
    update_one_cell_table(doc, 3, data.get("papers"))
    update_one_cell_table(doc, 4, data.get("studentWork"))
    update_honors_table(doc, data)
    update_skills_paragraph(doc, data)

    doc.save(str(output_path))
    patch_textbox_placeholders(output_path, data)


if __name__ == "__main__":
    main()
