from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Image,
    KeepTogether,
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(r"C:\workspace\oss\Oss_team")
IMG = Path(r"C:\Users\chan9\Pictures\Screenshots")
OUT = ROOT / "output" / "pdf" / "OSS_TeamProject_Design2_박찬_배산_초안.pdf"

MAIN = IMG / "스크린샷 2026-11-30 155742.png"
CLUBS = IMG / "스크린샷 2026-11-30 155748.png"
LOGIN = IMG / "스크린샷 2026-11-30 155800.png"
BOOKING = IMG / "스크린샷 2026-11-30 155814.png"
EVENT = IMG / "스크린샷 2026-11-30 155841.png"
NO_EVENTS = IMG / "스크린샷 2026-11-30 155753.png"
CHAT = IMG / "스크린샷 2026-11-30 155833.png"
MAP = IMG / "스크린샷 2026-11-30 155837.png"
QR_TEST = ROOT / "tmp" / "report_draft" / "qr_test.png"

pdfmetrics.registerFont(TTFont("Malgun", r"C:\Windows\Fonts\malgun.ttf"))
pdfmetrics.registerFont(TTFont("MalgunBold", r"C:\Windows\Fonts\malgunbd.ttf"))

PAGE_W, PAGE_H = letter
BLACK = colors.HexColor("#151515")
DARK = colors.HexColor("#343A40")
MID = colors.HexColor("#666666")
LIGHT = colors.HexColor("#F4F4F2")
LINE = colors.HexColor("#D9D9D9")
BLUE = colors.HexColor("#1F4E79")

styles = getSampleStyleSheet()
title = ParagraphStyle("TitleKR", fontName="MalgunBold", fontSize=24, leading=30, textColor=BLACK, spaceAfter=8)
subtitle = ParagraphStyle("SubtitleKR", fontName="MalgunBold", fontSize=13, leading=18, textColor=MID, spaceAfter=22)
h1 = ParagraphStyle("H1KR", fontName="MalgunBold", fontSize=16, leading=21, textColor=BLACK, spaceBefore=2, spaceAfter=8, keepWithNext=True)
h2 = ParagraphStyle("H2KR", fontName="MalgunBold", fontSize=11, leading=15, textColor=BLACK, spaceBefore=5, spaceAfter=5, keepWithNext=True)
body = ParagraphStyle("BodyKR", fontName="Malgun", fontSize=9, leading=14, textColor=BLACK, spaceAfter=6)
small = ParagraphStyle("SmallKR", fontName="Malgun", fontSize=7.6, leading=11, textColor=MID, spaceAfter=4)
caption = ParagraphStyle("CaptionKR", fontName="Malgun", fontSize=7.3, leading=10, textColor=MID, alignment=TA_CENTER, spaceBefore=3, spaceAfter=5)
code_style = ParagraphStyle("Code", fontName="Courier", fontSize=7.2, leading=10, textColor=BLACK, backColor=LIGHT, borderPadding=7, spaceBefore=3, spaceAfter=5)


def P(text, style=body):
    return Paragraph(text, style)


def img(path, width):
    image = Image(str(path))
    ratio = image.imageHeight / image.imageWidth
    image.drawWidth = width
    image.drawHeight = width * ratio
    return image


def info_table(rows, widths=(1.4 * inch, 5.35 * inch), font_size=8.2):
    data = [[P("항목", ParagraphStyle("TH1", parent=small, fontName="MalgunBold", textColor=colors.white, alignment=TA_CENTER)),
             P("내용", ParagraphStyle("TH2", parent=small, fontName="MalgunBold", textColor=colors.white, alignment=TA_CENTER))]]
    for a, b in rows:
        data.append([P(a, ParagraphStyle("TA", parent=small, fontName="MalgunBold", textColor=BLACK)), P(b, small)])
    table = Table(data, colWidths=list(widths), repeatRows=1, hAlign="CENTER")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), DARK),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.45, LINE),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("BACKGROUND", (0, 2), (-1, -1), LIGHT),
    ]))
    return table


def grid_table(headers, rows, widths, font=7.6):
    th_style = ParagraphStyle("GTH", fontName="MalgunBold", fontSize=font, leading=10, textColor=colors.white, alignment=TA_CENTER)
    td_style = ParagraphStyle("GTD", fontName="Malgun", fontSize=font, leading=10.5, textColor=BLACK)
    data = [[P(h, th_style) for h in headers]] + [[P(str(v), td_style) for v in row] for row in rows]
    table = Table(data, colWidths=widths, repeatRows=1, hAlign="CENTER")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), DARK),
        ("GRID", (0, 0), (-1, -1), 0.45, LINE),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN", (0, 0), (-1, 0), "CENTER"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    for row in range(2, len(data), 2):
        table.setStyle(TableStyle([("BACKGROUND", (0, row), (-1, row), LIGHT)]))
    return table


def figure_table(items, widths):
    image_row = []
    caption_row = []
    for (path, label), width in zip(items, widths):
        image_row.append(img(path, width))
        caption_row.append(P(label, caption))
    table = Table([image_row, caption_row], colWidths=widths, hAlign="CENTER")
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("LEFTPADDING", (0, 0), (-1, -1), 3),
        ("RIGHTPADDING", (0, 0), (-1, -1), 3),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    return table


def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.5)
    canvas.line(0.72 * inch, 0.49 * inch, PAGE_W - 0.72 * inch, 0.49 * inch)
    canvas.setFont("Malgun", 7.3)
    canvas.setFillColor(MID)
    canvas.drawString(0.72 * inch, 0.31 * inch, "Open Source Studio 2026-2  Team Project II")
    canvas.drawRightString(PAGE_W - 0.72 * inch, 0.31 * inch, str(doc.page))
    canvas.restoreState()


OUT.parent.mkdir(parents=True, exist_ok=True)
doc = SimpleDocTemplate(
    str(OUT),
    pagesize=letter,
    leftMargin=0.72 * inch,
    rightMargin=0.72 * inch,
    topMargin=0.62 * inch,
    bottomMargin=0.62 * inch,
    title="Team Project Design Report II",
    author="박찬 배산",
)

story = []

# Page 1
story += [P("Team Project Design Report II", title), P("MVP Design and Basic Implementation", subtitle)]
story += [P("공연 동아리 소개 및 티켓 예약 웹서비스", ParagraphStyle("Project", parent=h1, fontSize=15, leading=20, spaceAfter=20))]
story += [P("1 Team Information", h1)]
story += [info_table([
    ("팀명", "미정"),
    ("팀원", "박찬 22300330 / 배산 22300344"),
    ("선정 프로젝트", "Event Ticket Booking System"),
    ("프로젝트 목표", "교내 공연 동아리 소개와 티켓 예약 기능 제공"),
    ("13주차 구현", "티켓 수량·총금액 계산, 공개 메인, 예약 로그인, 동아리 소개"),
])]
story += [Spacer(1, 10), P("Project Links", h2)]
story += [P('<b>GitHub</b>  <link href="https://github.com/orgranizationoss/teamproject" color="#1F4E79">https://github.com/orgranizationoss/teamproject</link>', body)]
story += [P('<b>Vercel</b>  <link href="https://teamproject-tau-rust.vercel.app/" color="#1F4E79">https://teamproject-tau-rust.vercel.app/</link>', body)]
story += [P("현재 Vercel 주소는 PR 반영 전 배포본이다. 최신 구현은 feature/chan 브랜치에 반영하였다.", body)]
story += [Spacer(1, 16), P("보고서 범위", h2), P("선정한 오픈소스의 구조를 확인하고, 기본 예약 기능을 공연 동아리 서비스에 맞게 개선하였다. 13주차에는 기본 기능 구현, QR API 테스트, GitHub 브랜치 작업과 최초 배포를 진행하였다.", body)]

# Page 2
story += [PageBreak(), P("2 Project Review and Source Analysis", h1)]
story += [P("이 프로젝트는 행사 예약과 QR 티켓 기능이 있어 공연 동아리 서비스로 바꾸기 쉬웠다. 기존 구조는 유지하고 공연 소개, 수량 선택, 금액 계산, 로그인 흐름을 추가하였다.", body)]
story += [P("2.1 주요 컴포넌트", h2)]
story += [grid_table(
    ["컴포넌트", "역할", "React 사용"],
    [
        ["App", "공연 정보와 예약 결과를 관리하고 페이지에 전달", "useState, Props"],
        ["BookingForm", "신청자 정보, 수량, 인증번호를 입력받아 예약 처리", "useState, Event"],
        ["TicketQuantitySelector", "수량 증가·감소와 최대 수량 제한", "Props, onClick"],
        ["BookingPriceSummary", "티켓 단가와 수량으로 총금액 표시", "Props"],
        ["TicketQR", "예약 정보를 QR Server API 주소로 변환", "Props, URL 생성"],
        ["RequireAuth", "비로그인 사용자의 예약 페이지 접근 제한", "Context, Router"],
    ],
    [1.45 * inch, 3.35 * inch, 1.95 * inch],
)]
story += [Spacer(1, 8), P("2.2 예약 데이터 흐름", h2)]
story += [grid_table(
    ["사용자 동작", "처리", "결과"],
    [
        ["티켓 수량 선택", "quantity State 변경", "수량 화면 갱신"],
        ["BookingPriceSummary", "단가 × 수량 계산", "총금액 표시"],
        ["예약 확정", "handleBooking 실행", "예약 정보 저장"],
        ["완료 페이지 이동", "bookingSummary 전달", "예약 정보와 QR 표시"],
    ],
    [1.8 * inch, 2.35 * inch, 2.6 * inch],
)]
story += [Spacer(1, 7), P("기존 프로젝트의 핵심 예약 흐름은 유지하였다. 추가 기능은 실제 클릭과 입력에 따라 State가 바뀌고 화면이 다시 표시되도록 구현하였다.", body)]

# Page 3
story += [PageBreak(), P("3 MVP Design", h1)]
story += [grid_table(
    ["구분", "기능", "13주차 결과", "완료 기준"],
    [
        ["F1", "예약 및 QR 티켓", "기존 기능 유지·동작 확인", "예약 완료 후 QR 표시"],
        ["F2", "QR Server API", "실제 요청과 응답 형식 확인", "예약 데이터로 QR 생성"],
        ["F3-1", "수량 및 총금액", "기본 구현 완료", "수량 변경 시 금액 즉시 반영"],
        ["F3-2", "공개 메인과 예약 로그인", "기본 구현 완료", "예약 서비스만 로그인 요구"],
    ],
    [0.55 * inch, 1.65 * inch, 2.35 * inch, 2.2 * inch],
)]
story += [Spacer(1, 8), P("3.1 기능 구현 기준", h2)]
story += [P("F1은 원본의 예약과 QR 기능을 유지한다. F3-1은 수량 버튼을 누르면 quantity 값과 총금액이 함께 바뀌도록 하였다. 최대 수량은 남은 티켓 수를 넘지 않도록 제한하였다.", body)]
story += [P("F3-2는 첫 화면에서 로그인을 요구하지 않는다. 동아리와 공연 정보는 공개하고, 예약 버튼을 누른 경우에만 로그인 화면으로 이동한다.", body)]
story += [P("3.2 13주차부터 15주차 계획", h2)]
story += [grid_table(
    ["주차", "목표", "주요 작업", "완료 기준"],
    [
        ["13주차", "기본 구현", "F1 확인, F3 기본 기능, API 테스트, 최초 배포", "예약·금액·QR 동작"],
        ["14주차", "기능 확장", "멘토 피드백, QR 오류 처리, 공연 데이터 구조 개선", "F2·F3 기능 완성"],
        ["15주차", "통합 검증", "반응형 테스트, 오류 수정, 최종 배포", "전체 흐름 정상 동작"],
    ],
    [0.7 * inch, 1.0 * inch, 3.45 * inch, 1.6 * inch],
)]
story += [Spacer(1, 9), P("3.3 핵심 화면", h2)]
story += [figure_table([(MAIN, "그림 1 공개 메인 화면"), (CLUBS, "그림 2 공연 동아리 목록")], [3.3 * inch, 3.3 * inch])]
story += [figure_table([(NO_EVENTS, "그림 3 실제 공연 정보가 없는 경우의 안내 화면")], [5.7 * inch])]

# Page 4
story += [PageBreak(), P("4 Basic Implementation", h1)]
story += [P("4.1 티켓 수량과 총금액", h2)]
story += [P("예약 화면에서 -와 + 버튼으로 티켓 수량을 바꿀 수 있다. 수량이 바뀌면 티켓 단가와 총금액도 바로 계산된다. 남은 티켓보다 많은 수량은 선택할 수 없다.", body)]
story += [figure_table([(BOOKING, "그림 4 티켓 수량과 금액"), (EVENT, "그림 5 기능 시연용 공연 정보")], [3.1 * inch, 3.1 * inch])]
story += [Spacer(1, 5), P("4.2 핵심 코드", h2)]
story += [Preformatted(
    "const [quantity, setQuantity] = useState(1);\n"
    "const totalAmount = calculateTotal(event.ticketPrice, quantity);\n"
    "onQuantityChange={setQuantity}",
    code_style,
)]
story += [P("4.3 구현 결과", h2)]
story += [P("예약자는 이름, 이메일, 소속과 티켓 수량을 입력한다. 인증번호 확인 후 예약을 확정하면 App의 handleBooking이 예약 정보를 저장하고 완료 페이지로 이동한다. 완료 화면에서는 예약 정보와 QR 티켓을 확인할 수 있다.", body)]
story += [P("확인한 항목: 수량 증가·감소, 잔여 수량 제한, 총금액 계산, 입력값 검사, 인증번호 비교, 예약 완료 화면과 QR 표시.", body)]

# Page 5
story += [PageBreak(), P("5 UI UX Improvement and Deployment", h1)]
story += [P("기존의 강한 네온 색상을 줄이고 검정, 아이보리, 낮은 채도의 녹색을 사용하였다. 공연 포스터처럼 큰 제목과 넓은 여백을 사용하고, 모바일 화면에서도 내용을 읽을 수 있도록 반응형 CSS를 적용하였다.", body)]
story += [figure_table([(LOGIN, "그림 6 필요한 시점에 표시되는 로그인"), (MAIN, "그림 7 메인 화면")], [3.15 * inch, 3.15 * inch])]
story += [Spacer(1, 6), P("5.1 GitHub 협업", h2)]
story += [info_table([
    ("팀 저장소", "github.com/orgranizationoss/teamproject"),
    ("작업 브랜치", "feature/chan"),
    ("주요 커밋", "4a72d0f - 공개 메인, 예약 인증, 동아리 소개, 예약 기능"),
    ("Pull Request", "생성 및 팀원 검토 후 병합 필요"),
])]
story += [Spacer(1, 7), P("5.2 Vercel 배포", h2)]
story += [P("배포 주소는 https://teamproject-tau-rust.vercel.app/ 이다. 현재 배포본은 PR 반영 전이므로, 병합 후 최신 화면이 자동 배포되는지 다시 확인해야 한다.", body)]
story += [figure_table([(CHAT, "그림 8 공연 안내 도우미"), (MAP, "그림 9 캠퍼스 안내")], [2.75 * inch, 2.75 * inch])]

# Page 6
story += [PageBreak(), P("6 Open API Selection and Testing", h1)]
api_table = info_table([
    ("API", "goQR.me QR Server API"),
    ("공식 문서", "https://goqr.me/api/doc/create-qr-code/"),
    ("Endpoint", "https://api.qrserver.com/v1/create-qr-code/"),
    ("Method", "GET"),
    ("Parameter", "size: 이미지 크기 / data: QR에 넣을 예약 정보"),
    ("인증", "API Key 없음"),
    ("테스트 결과", "HTTP 200 OK / Content-Type: image/png"),
    ("활용", "예약 정보를 URL 인코딩하여 디지털 티켓 QR 생성"),
], widths=(1.25 * inch, 4.15 * inch), font_size=7.8)
qr = img(QR_TEST, 1.15 * inch)
api_layout = Table([[api_table, qr]], colWidths=[5.45 * inch, 1.25 * inch], hAlign="CENTER")
api_layout.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 2), ("RIGHTPADDING", (0, 0), (-1, -1), 2)]))
story += [api_layout]
story += [P("테스트 요청은 size=180x180, data=Campus Stage Test로 수행하였다. 응답은 JSON이 아니라 PNG 이미지였다. 14주차에는 이미지 로딩 실패 안내와 QR 데이터 구성을 보완할 계획이다.", body)]
story += [P("7 Mentor Discussion and Development Plan", h1)]
story += [P("선배 멘토 면담은 2026년 12월 2일 수요일 오전 9시에 진행할 예정이다. 프로젝트 범위, QR API 활용, 기능 구현 가능성, 14~15주차 계획을 설명하고 피드백을 기록한다. 면담 결과는 진행 후 추가한다.", body)]
story += [P("8 Team Contribution and AI Usage", h1)]
story += [info_table([
    ("박찬", "프로젝트 분석, 예약 수량·금액 기능, 메인·로그인·동아리 UI, 오류 수정, GitHub 작업"),
    ("배산", "2차 과제 담당 작업과 PR 내역 확인 후 추가"),
    ("AI 활용", "코드 구조 설명, UI 수정 지원, 인증 오류 분석, 문서 초안 구성"),
    ("직접 확인", "실행 화면 확인, Git 명령 수행, 브랜치 Push, 보고서 내용 검토 및 수정"),
], widths=(1.1 * inch, 5.65 * inch), font_size=7.8)]

doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
