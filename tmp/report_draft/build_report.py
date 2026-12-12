from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor


ROOT = Path(r"C:\workspace\oss\Oss_team")
OUT = ROOT / "output" / "report" / "OSS_TeamProject_Design2_박찬_배산_초안.docx"
IMG = Path(r"C:\Users\chan9\Pictures\Screenshots")

MAIN = IMG / "스크린샷 2026-11-30 155742.png"
CLUBS = IMG / "스크린샷 2026-11-30 155748.png"
LOGIN = IMG / "스크린샷 2026-11-30 155800.png"
BOOKING = IMG / "스크린샷 2026-11-30 155814.png"
CONFIRM = IMG / "스크린샷 2026-11-30 155827.png"
EVENT = IMG / "스크린샷 2026-11-30 155841.png"


def set_font(run, name="맑은 고딕", size=10, bold=False, color="000000"):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = RGBColor.from_string(color)


def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=90, start=100, bottom=90, end=100):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table, color="D9D9D9", size="6"):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = qn(f"w:{edge}")
        element = borders.find(tag)
        if element is None:
            element = OxmlElement(f"w:{edge}")
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:color"), color)


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def add_hyperlink(paragraph, text, url):
    part = paragraph.part
    rel_id = part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), rel_id)
    run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "1F4E79")
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    r_pr.append(color)
    r_pr.append(underline)
    r_fonts = OxmlElement("w:rFonts")
    r_fonts.set(qn("w:ascii"), "맑은 고딕")
    r_fonts.set(qn("w:eastAsia"), "맑은 고딕")
    r_pr.append(r_fonts)
    size = OxmlElement("w:sz")
    size.set(qn("w:val"), "18")
    r_pr.append(size)
    run.append(r_pr)
    t = OxmlElement("w:t")
    t.text = text
    run.append(t)
    hyperlink.append(run)
    paragraph._p.append(hyperlink)


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run()
    fld_char1 = OxmlElement("w:fldChar")
    fld_char1.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    fld_char2 = OxmlElement("w:fldChar")
    fld_char2.set(qn("w:fldCharType"), "end")
    run._r.extend([fld_char1, instr, fld_char2])
    set_font(run, size=8, color="666666")


def add_heading(doc, text, level=1):
    p = doc.add_paragraph(style=f"Heading {level}")
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    return p


def add_body(doc, text, bold_lead=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.line_spacing = 1.25
    if bold_lead and text.startswith(bold_lead):
        lead = p.add_run(bold_lead)
        set_font(lead, bold=True)
        body = p.add_run(text[len(bold_lead):])
        set_font(body)
    else:
        r = p.add_run(text)
        set_font(r)
    return p


def add_table(doc, headers, rows, widths=None, font_size=8.6):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table)
    set_repeat_table_header(table.rows[0])
    for i, header in enumerate(headers):
        cell = table.rows[0].cells[i]
        shade(cell, "343A40")
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        set_cell_margins(cell)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(header)
        set_font(r, size=font_size, bold=True, color="FFFFFF")
        if widths:
            cell.width = widths[i]
    for row_idx, row in enumerate(rows):
        cells = table.add_row().cells
        for i, value in enumerate(row):
            cell = cells[i]
            if row_idx % 2 == 1:
                shade(cell, "F5F5F5")
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            r = p.add_run(str(value))
            set_font(r, size=font_size)
            if widths:
                cell.width = widths[i]
    doc.add_paragraph().paragraph_format.space_after = Pt(1)
    return table


def add_caption(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(5)
    r = p.add_run(text)
    set_font(r, size=8, color="666666")


def add_picture(doc, path, width, caption=None, crop_top=None):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(3)
    run = p.add_run()
    inline = run.add_picture(str(path), width=width)
    if crop_top is not None:
        pic = inline._inline.graphic.graphicData.pic
        blip_fill = pic.blipFill
        src_rect = OxmlElement("a:srcRect")
        src_rect.set("t", str(int(crop_top * 100000)))
        blip_fill.insert(1, src_rect)
    if caption:
        add_caption(doc, caption)


def add_two_images(doc, left_path, right_path, captions, width=Inches(3.25)):
    table = doc.add_table(rows=1, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for idx, (path, caption) in enumerate(zip((left_path, right_path), captions)):
        cell = table.cell(0, idx)
        set_cell_margins(cell, 0, 40, 0, 40)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.add_run().add_picture(str(path), width=width)
        cp = cell.add_paragraph()
        cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cp.paragraph_format.space_after = Pt(0)
        r = cp.add_run(caption)
        set_font(r, size=8, color="666666")
    # remove visible borders
    set_table_borders(table, color="FFFFFF", size="0")
    return table


def add_code(doc, lines):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table, color="E0E0E0", size="6")
    cell = table.cell(0, 0)
    shade(cell, "F4F4F4")
    set_cell_margins(cell, top=110, start=130, bottom=110, end=130)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    for idx, line in enumerate(lines):
        if idx:
            p.add_run("\n")
        r = p.add_run(line)
        set_font(r, name="Consolas", size=8.2)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)


def page_break(doc):
    doc.add_page_break()


doc = Document()
section = doc.sections[0]
section.page_width = Inches(8.5)
section.page_height = Inches(11)
section.top_margin = Inches(0.65)
section.bottom_margin = Inches(0.62)
section.left_margin = Inches(0.72)
section.right_margin = Inches(0.72)

styles = doc.styles
normal = styles["Normal"]
normal.font.name = "맑은 고딕"
normal._element.rPr.rFonts.set(qn("w:eastAsia"), "맑은 고딕")
normal.font.size = Pt(10)
normal.paragraph_format.space_after = Pt(5)

for style_name, size, before, after in (("Title", 25, 0, 8), ("Heading 1", 17, 8, 8), ("Heading 2", 12, 6, 4)):
    style = styles[style_name]
    style.font.name = "맑은 고딕"
    style._element.rPr.rFonts.set(qn("w:eastAsia"), "맑은 고딕")
    style.font.size = Pt(size)
    style.font.bold = True
    style.font.color.rgb = RGBColor(0, 0, 0)
    style.paragraph_format.space_before = Pt(before)
    style.paragraph_format.space_after = Pt(after)

# Word 기본 Title 스타일의 파란 밑줄을 제거한다.
title_ppr = styles["Title"]._element.get_or_add_pPr()
title_border = title_ppr.find(qn("w:pBdr"))
if title_border is not None:
    title_ppr.remove(title_border)

for sec in doc.sections:
    # 왼쪽 하단 문구 없이 오른쪽 페이지 번호만 표시한다.
    footer_p = sec.footer.paragraphs[0]
    footer_p.text = ""
    add_page_number(footer_p)

# Page 1
p = doc.add_paragraph(style="Title")
p.alignment = WD_ALIGN_PARAGRAPH.LEFT
r = p.add_run("Team Project Design Report II")
set_font(r, size=25, bold=True)
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(22)
r = p.add_run("MVP Design and Basic Implementation")
set_font(r, size=14, bold=True, color="555555")

p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(30)
r = p.add_run("공연 동아리 소개 및 티켓 예약 웹서비스")
set_font(r, size=16, bold=True)

add_heading(doc, "1 Team Information", 1)
add_table(
    doc,
    ["항목", "내용"],
    [
        ["팀명", "미정"],
        ["팀원", "박찬 22300330 / 배산 22300344"],
        ["선정 프로젝트", "Event Ticket Booking System"],
        ["프로젝트 목표", "교내 공연 동아리 소개와 티켓 예약 기능 제공"],
        ["13주차 구현", "티켓 수량·총금액 계산, 공개 메인, 예약 로그인, 동아리 소개"],
    ],
    widths=[Inches(1.55), Inches(5.35)],
    font_size=9.2,
)

add_heading(doc, "Project Links", 2)
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(5)
r = p.add_run("GitHub  ")
set_font(r, bold=True)
add_hyperlink(p, "https://github.com/orgranizationoss/teamproject", "https://github.com/orgranizationoss/teamproject")
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(5)
r = p.add_run("Vercel  ")
set_font(r, bold=True)
add_hyperlink(p, "https://teamproject-tau-rust.vercel.app/", "https://teamproject-tau-rust.vercel.app/")
add_body(doc, "현재 Vercel 주소는 PR 반영 전 배포본이다. 최신 구현은 feature/chan 브랜치에 반영하였다.")

# Page 2
page_break(doc)
add_heading(doc, "2 Project Review and Source Analysis", 1)
add_body(doc, "이 프로젝트는 행사 예약과 QR 티켓 기능이 있어 공연 동아리 서비스로 바꾸기 쉬웠다. 기존 구조는 유지하고 공연 소개, 수량 선택, 금액 계산, 로그인 흐름을 추가하였다.")

add_heading(doc, "2.1 주요 컴포넌트", 2)
add_table(
    doc,
    ["컴포넌트", "역할", "React 사용"],
    [
        ["App", "공연 정보와 예약 결과를 관리하고 페이지에 전달", "useState, Props"],
        ["BookingForm", "신청자 정보, 수량, 인증번호를 입력받아 예약 처리", "useState, Event"],
        ["TicketQuantitySelector", "수량 증가·감소와 최대 수량 제한", "Props, onClick"],
        ["BookingPriceSummary", "티켓 단가와 수량으로 총금액 표시", "Props"],
        ["TicketQR", "예약 정보를 QR Server API 주소로 변환", "Props, URL 생성"],
        ["RequireAuth", "비로그인 사용자의 예약 페이지 접근 제한", "Context, Router"],
    ],
    widths=[Inches(1.55), Inches(3.25), Inches(2.1)],
)

add_heading(doc, "2.2 예약 데이터 흐름", 2)
flow = [
    ["티켓 수량 선택", "→", "quantity State 변경"],
    ["BookingPriceSummary", "→", "단가 × 수량 계산"],
    ["예약 확정", "→", "handleBooking 실행"],
    ["예약 정보 저장", "→", "Confirmation과 QR 표시"],
]
add_table(doc, ["사용자 동작", "", "처리 결과"], flow, widths=[Inches(2.75), Inches(0.45), Inches(3.7)], font_size=9)
add_body(doc, "기존 프로젝트의 핵심 예약 흐름은 유지하였다. 추가 기능은 실제 클릭과 입력에 따라 State가 바뀌고 화면이 다시 표시되도록 구현하였다.")

# Page 3
page_break(doc)
add_heading(doc, "3 MVP Design", 1)
add_table(
    doc,
    ["구분", "기능", "13주차 결과", "완료 기준"],
    [
        ["F1", "예약 및 QR 티켓", "기존 기능 유지·동작 확인", "예약 완료 후 QR 표시"],
        ["F2", "QR Server API", "실제 요청과 응답 형식 확인", "예약 데이터로 QR 생성"],
        ["F3-1", "수량 및 총금액", "기본 구현 완료", "수량 변경 시 금액 즉시 반영"],
        ["F3-2", "공개 메인과 예약 로그인", "기본 구현 완료", "예약 서비스만 로그인 요구"],
    ],
    widths=[Inches(0.65), Inches(1.75), Inches(2.35), Inches(2.15)],
)

add_heading(doc, "3.1 기능 구현 기준", 2)
add_body(doc, "F1은 원본의 예약과 QR 기능을 유지한다. F3-1은 사용자가 수량 버튼을 누르면 quantity 값과 총금액이 함께 바뀌도록 하였다. 최대 수량은 남은 티켓 수를 넘지 않도록 제한하였다.")
add_body(doc, "F3-2는 첫 화면에서 로그인을 요구하지 않는다. 동아리와 공연 정보는 공개하고, 예약 버튼을 누른 경우에만 로그인 화면으로 이동한다.")

add_heading(doc, "3.2 13주차부터 15주차 계획", 2)
add_table(
    doc,
    ["주차", "목표", "주요 작업", "완료 기준"],
    [
        ["13주차", "기본 구현", "F1 확인, F3 기본 기능, API 테스트, 최초 배포", "예약·금액·QR 동작"],
        ["14주차", "기능 확장", "멘토 피드백 반영, QR 오류 처리, 공연 데이터 구조 개선", "F2·F3 기능 완성"],
        ["15주차", "통합 검증", "반응형 테스트, 오류 수정, 최종 배포", "전체 흐름 정상 동작"],
    ],
    widths=[Inches(0.8), Inches(1.1), Inches(3.55), Inches(1.55)],
)

add_heading(doc, "3.3 핵심 화면 구성", 2)
add_two_images(doc, MAIN, CLUBS, ["그림 1 공개 메인 화면", "그림 2 공연 동아리 목록"], width=Inches(3.15))

# Page 4
page_break(doc)
add_heading(doc, "4 Basic Implementation", 1)
add_heading(doc, "4.1 티켓 수량과 총금액", 2)
add_body(doc, "예약 화면에서 -와 + 버튼으로 티켓 수량을 바꿀 수 있다. 선택 수량이 바뀌면 티켓 단가와 총금액도 바로 계산된다. 남은 티켓보다 많은 수량은 선택할 수 없다.")
add_two_images(doc, BOOKING, EVENT, ["그림 3 티켓 수량 및 예상 결제 금액", "그림 4 기능 시연용 공연 정보"], width=Inches(3.0))

add_code(
    doc,
    [
        "const [quantity, setQuantity] = useState(1);",
        "const totalAmount = calculateTotal(event.ticketPrice, quantity);",
        "onQuantityChange={setQuantity}",
    ],
)

add_heading(doc, "4.2 구현 결과", 2)
add_body(doc, "예약을 확정하면 입력한 이름, 이메일, 소속, 수량과 금액을 예약 결과로 저장한다. 완료 화면에는 예약 정보와 QR 티켓을 표시한다. 실제 공연 정보는 아직 등록하지 않고 기능 확인용 예시 공연만 사용하였다.")

# Page 5
page_break(doc)
add_heading(doc, "5 UI UX Improvement and Deployment", 1)
add_body(doc, "기존의 강한 네온 색상을 줄이고 검정, 아이보리, 낮은 채도의 녹색을 사용하였다. 공연 포스터처럼 큰 제목과 넓은 여백을 사용하고, 모바일 화면에서도 내용을 읽을 수 있도록 반응형 CSS를 적용하였다.")

add_two_images(doc, LOGIN, MAIN, ["그림 5 필요한 시점에 표시되는 로그인", "그림 6 메인 화면"], width=Inches(3.05))

add_heading(doc, "5.1 GitHub 협업", 2)
add_table(
    doc,
    ["항목", "현재 내용"],
    [
        ["팀 저장소", "github.com/orgranizationoss/teamproject"],
        ["작업 브랜치", "feature/chan"],
        ["주요 커밋", "4a72d0f - 공개 메인, 예약 인증, 동아리 소개, 예약 기능"],
        ["Pull Request", "생성 및 팀원 검토 후 병합 필요"],
    ],
    widths=[Inches(1.45), Inches(5.45)],
)

add_heading(doc, "5.2 Vercel 배포", 2)
add_body(doc, "배포 주소는 https://teamproject-tau-rust.vercel.app/ 이다. 현재 배포본은 PR 반영 전이므로, 병합 후 최신 화면이 자동 배포되는지 다시 확인해야 한다.")

# Page 6
page_break(doc)
add_heading(doc, "6 Open API Selection and Testing", 1)
add_table(
    doc,
    ["항목", "내용"],
    [
        ["API", "goQR.me QR Server API"],
        ["공식 문서", "https://goqr.me/api/doc/create-qr-code/"],
        ["Endpoint", "https://api.qrserver.com/v1/create-qr-code/"],
        ["Method", "GET"],
        ["Parameter", "size: 이미지 크기 / data: QR에 넣을 예약 정보"],
        ["인증", "API Key 없음"],
        ["테스트 결과", "HTTP 200 OK / Content-Type: image/png"],
        ["활용", "예약 정보를 URL 인코딩하여 디지털 티켓 QR 생성"],
    ],
    widths=[Inches(1.4), Inches(5.5)],
    font_size=8.7,
)
add_body(doc, "테스트 요청은 size=180x180, data=Campus Stage Test로 수행하였다. 응답은 JSON이 아니라 PNG 이미지였다. 14주차에는 이미지 로딩 실패 안내와 QR 데이터 구성을 보완할 계획이다.")

add_heading(doc, "7 Mentor Discussion and Development Plan", 1)
add_body(doc, "선배 멘토 면담은 2026년 12월 2일 수요일 오전 9시에 진행할 예정이다. 프로젝트 범위, QR API 활용, 기능 구현 가능성, 14~15주차 계획을 설명하고 피드백을 기록한다. 면담 결과는 진행 후 추가한다.")

add_heading(doc, "8 Team Contribution and AI Usage", 1)
add_table(
    doc,
    ["구분", "내용"],
    [
        ["박찬", "프로젝트 분석, 예약 수량·금액 기능, 메인·로그인·동아리 UI, 오류 수정, GitHub 작업"],
        ["배산", "2차 과제 담당 작업과 PR 내역 확인 후 추가"],
        ["AI 활용", "코드 구조 설명, UI 수정 지원, 인증 오류 분석, 문서 초안 구성"],
        ["직접 확인", "실행 화면 확인, Git 명령 수행, 브랜치 Push, 보고서 내용 검토 및 수정"],
    ],
    widths=[Inches(1.25), Inches(5.65)],
    font_size=8.7,
)

OUT.parent.mkdir(parents=True, exist_ok=True)
doc.save(OUT)
print(OUT)
