from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.platypus import Image, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "Krishna_Yadav_Professional_Profile.pdf"
PHOTO = ROOT / "image" / "profile-new.jpg"

INK = colors.HexColor("#14213d")
MUTED = colors.HexColor("#526079")
ACCENT = colors.HexColor("#e8752b")
LINE = colors.HexColor("#dce3ee")

styles = getSampleStyleSheet()
name_style = ParagraphStyle("Name", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=23, leading=26, textColor=INK)
role_style = ParagraphStyle("Role", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=8.5, leading=11, textColor=ACCENT, spaceBefore=2)
contact_style = ParagraphStyle("Contact", parent=styles["Normal"], fontName="Helvetica", fontSize=7.2, leading=10, alignment=TA_RIGHT, textColor=MUTED)
section_style = ParagraphStyle("Section", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=8.5, leading=10, textColor=ACCENT, spaceBefore=7, spaceAfter=4, borderBottomWidth=0.5, borderBottomColor=LINE, borderPadding=2)
body_style = ParagraphStyle("Body", parent=styles["Normal"], fontName="Helvetica", fontSize=7.55, leading=10.1, textColor=INK, spaceAfter=2)
muted_style = ParagraphStyle("Muted", parent=body_style, textColor=MUTED, fontSize=7.2, leading=9.2)
item_title_style = ParagraphStyle("ItemTitle", parent=body_style, fontName="Helvetica-Bold", fontSize=8, leading=9.5)
date_style = ParagraphStyle("Date", parent=body_style, fontSize=7, leading=9, textColor=MUTED, alignment=TA_RIGHT)
note_style = ParagraphStyle("Note", parent=body_style, fontSize=6.6, leading=8.2, textColor=MUTED, italic=True)
appendix_label_style = ParagraphStyle("AppendixLabel", parent=body_style, fontName="Helvetica-Bold", fontSize=8, leading=10, textColor=ACCENT, spaceAfter=3)
appendix_title_style = ParagraphStyle("AppendixTitle", parent=body_style, fontName="Helvetica-Bold", fontSize=17, leading=20, textColor=INK, spaceAfter=5)
appendix_caption_style = ParagraphStyle("AppendixCaption", parent=body_style, fontSize=8.2, leading=11, textColor=MUTED, spaceAfter=9)


def P(text, style=body_style):
    return Paragraph(text, style)


def section(title):
    return [P(title.upper(), section_style)]


def item(title, date, details, sub=None):
    blocks = [Table([[P(title, item_title_style), P(date, date_style)]], colWidths=[119 * mm, 55 * mm], style=TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0), ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0)]))]
    if sub:
        blocks.append(P(sub, muted_style))
    blocks.extend(P(f"• {detail}", body_style) for detail in details)
    blocks.append(Spacer(1, 2))
    return KeepTogether(blocks)


def fit_image(path, max_width=174 * mm, max_height=222 * mm):
    reader = ImageReader(str(path))
    width, height = reader.getSize()
    scale = min(max_width / width, max_height / height)
    return Image(str(path), width=width * scale, height=height * scale)


def appendix_page(title, caption, image_path):
    return [
        PageBreak(),
        P("CREDENTIALS &amp; VERIFICATION", appendix_label_style),
        P(title, appendix_title_style),
        P(caption, appendix_caption_style),
        fit_image(image_path),
    ]


def draw_footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.5)
    canvas.line(18 * mm, 9 * mm, 192 * mm, 9 * mm)
    canvas.setFont("Helvetica", 6.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, 5.5 * mm, "Krishna Yadav · Professional Profile")
    canvas.drawRightString(192 * mm, 5.5 * mm, f"Page {doc.page}")
    canvas.restoreState()


def build():
    doc = SimpleDocTemplate(str(OUTPUT), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=14 * mm, bottomMargin=13 * mm, title="Krishna Yadav — Professional Profile & Credentials", author="Krishna Yadav")
    story = []

    contact = "<link href='tel:+918420098691'>+91 84200 98691</link><br/><link href='mailto:krishna933042@gmail.com'>krishna933042@gmail.com</link><br/>linkedin.com/in/krishna-yadav-222079360<br/>github.com/shadowbreeze-glitch"
    left = [P("Krishna Yadav", name_style), P("COMPUTER SCIENCE STUDENT · AI/ML &amp; DATA SCIENCE", role_style)]
    right = [P(contact, contact_style)]
    if PHOTO.exists():
        photo = Image(str(PHOTO), width=23 * mm, height=27 * mm)
        header = Table([[left, right, photo]], colWidths=[89 * mm, 62 * mm, 23 * mm])
    else:
        header = Table([[left, right]], colWidths=[112 * mm, 62 * mm])
    header.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'TOP'), ('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0), ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0), ('LINEBELOW', (0, 0), (-1, -1), 1.4, INK)]))
    story.append(header)
    story.append(Spacer(1, 6))

    story.extend(section("Profile"))
    story.append(P("Computer Science undergraduate specialising in Artificial Intelligence, Machine Learning and Data Science, with hands-on interest in Generative AI, Agentic AI, prompt engineering and context engineering. Building practical digital products and combining technical learning with leadership and communication experience."))

    story.extend(section("Experience"))
    story.append(item("Social Media Manager · Shri Agency", "May 2026 – Present", ["Manage social media activities and support the agency’s digital presence through content coordination and audience-focused communication.", "Coordinate day-to-day social media tasks while developing practical skills in content planning and online engagement."]))
    story.append(item("Campus Ambassador · TRYST’27, IIT Delhi", "Dec 2026 – 31 Jan 2027 · Ongoing", ["Selected for the remote Campus Ambassador programme for Tryst 2027, IIT Delhi’s annual science, technology and management festival.", "Ranked <b>#79</b>, placing in the top 80 among 1,000+ campus ambassadors; Gurugram district rank <b>#2</b>.", "Achievement recorded <b>as of 26 December 2026</b>; ranking may be updated as the programme continues."]))
    story.append(item("Campus Ambassador · Techkriti’27, IIT Kanpur", "Nov 2026 – Jan 2027 · Ongoing", ["Ranked <b>#45</b> among 2,500+ campus ambassadors and recognised as a <b>Bronze Ambassador</b>.", "Achievement recorded <b>as of 26 December 2026</b>; ranking may be updated as the programme continues."]))

    story.extend(section("Projects"))
    story.append(item("JARVIS — Context-Aware AI Assistant", "Personal project · Ongoing", ["Designed an AI assistant concept using Generative AI and Agentic AI principles. Applies prompt engineering and context engineering to support context-aware responses, structured task handling and consistent user interactions."], "Focus: Generative AI · Agentic AI · Prompt Engineering · Context Engineering"))
    story.append(item("Career Radar", "AI platform concept", ["Explored an AI-powered platform concept for discovering, organising and acting on career opportunities."]))
    story.append(item("RailBlock-AI", "Smart operations concept", ["Developed a concept for AI-assisted railway block planning and maintenance scheduling."]))

    left_col = []
    left_col.extend(section("Education"))
    left_col.append(item("B.Tech CSE — AI/ML &amp; Data Science", "Ongoing", ["Minor certification from IIT Patna — title/details to be added"], "Sushant University, in collaboration with Intellipaat School of Technology"))
    left_col.append(item("Intermediate of Science", "2024 – 2026", ["English: 81/100"], "MPS Inter College · Bihar Board (BSEB)"))
    left_col.append(item("Class 10", "2023 – 2024", ["Mathematics: 87/100 · English: 79/100"], "HNY High School · Bihar Board (BSEB)"))

    right_col = []
    right_col.extend(section("Certifications"))
    right_col.extend([P("• Generative AI Mastermind — Outskill"), P("• 2-Day Bootcamp — Intellipaat"), P("• Generative AI Workshop — Be10x"), P("• Campus Ambassador Programme — Techkriti’27, IIT Kanpur")])
    right_col.extend(section("Skills"))
    right_col.append(P("HTML · CSS · JavaScript · Python · Git &amp; GitHub · Generative AI · Agentic AI · Prompt Engineering · Context Engineering · Social Media Management"))
    right_col.extend(section("Languages"))
    right_col.append(P("English · Hindi · Maithili · Bhojpuri · Bengali (basic)"))
    story.extend(left_col)
    story.extend(right_col)
    story.append(Spacer(1, 4))
    story.append(P("Professional profile last updated: 26 December 2026. Ongoing programme ranks are time-stamped and should be refreshed when new rankings are available.", note_style))

    cred = ROOT / "credentials"
    story.extend(appendix_page("TRYST’27 · CAMPUS AMBASSADOR PROFILE", "Profile dashboard showing Krishna Yadav’s Tryst’27 ranking, points and Gurugram district rank as recorded on 26 December 2026.", cred / "Tryst_Profile_Dashboard.png"))
    story.extend(appendix_page("TECHKRITI’27 · CAMPUS AMBASSADOR CERTIFICATE", "Certificate of participation in the Techkriti’27 Campus Ambassador Programme, IIT Kanpur.", cred / "Techkriti_CA_Certificate.png"))
    story.extend(appendix_page("TECHKRITI’27 · AMBASSADOR DASHBOARD", "Profile dashboard showing the Techkriti’27 Campus Ambassador badge, Bronze recognition and rank as recorded on 26 December 2026.", cred / "Techkriti_Profile_Dashboard.png"))
    story.extend(appendix_page("TRYST 2027 · IIT DELHI OFFER LETTER", "Official offer letter for the remote Tryst 2027 Campus Ambassador programme. The original PDF is preserved in the project’s credentials folder.", cred / "Tryst_Offer_Letter.png"))
    doc.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)


if __name__ == "__main__":
    build()
