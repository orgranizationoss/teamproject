# Campus Stage

한동대학교 공연 동아리와 관객을 위한 공연 홍보 및 예매 시연 사이트입니다. 동아리는 포스터와 좌석을 등록하고 관객은 공연을 찾아 모의 결제 후 모바일 티켓을 확인합니다.

[서비스 열기](https://teamproject-tau-rust.vercel.app/) · [팀 저장소](https://github.com/orgranizationoss/teamproject) · [시연 방법](docs/mock-demo.md)

## 주요 기능

- **관객** — 로그인 없이 동아리 소개와 공개 공연을 확인합니다. 동아리 및 예정·지난 공연 필터를 제공합니다.
- **공연 담당자** — 포스터를 올리고 판매 기간, 가격, 지정석 배치 또는 자유석 수량을 설정합니다. 임시저장, 공개·비공개, 마감, 홍보 문구 생성 및 판매 내역 확인이 가능합니다.
- **예매** — 데모 로그인 후 좌석 또는 수량을 정하고 결제 성공·실패·취소를 시연합니다. 결제 직전에 좌석과 가격을 다시 확인하고 예매를 취소하면 좌석을 반환합니다.
- **내 티켓** — QR 코드와 예약 당시의 장소를 확인합니다. 유효한 티켓에서 ‘공연 장소 지도 보기’를 펼치면 Google 지도 검색과 길찾기를 이용할 수 있습니다.

## 실행 및 확인

Node.js 22.12 이상과 npm을 권장합니다.

```sh
git clone https://github.com/orgranizationoss/teamproject.git
cd teamproject
npm ci
npm run dev
```

터미널에 표시된 로컬 주소로 접속합니다. 처음에는 등록된 공연이 없습니다. 같은 브라우저에서 담당자 화면으로 이동해 포스터와 공연 정보를 입력하고 현재 시각을 포함하는 예매 기간을 설정한 뒤 공개하세요. 데모 로그인에는 예시 이메일과 임의의 비밀번호를 사용하세요.

| 명령 | 용도 |
| --- | --- |
| `npm test` | 예매, 인증 상태, 지도 링크 등 단위 테스트 |
| `npm run lint` | ESLint 검사 |
| `npm run build` | 배포용 dist 생성 |
| `npm run preview` | 빌드 결과 로컬 확인 |

## 기술과 데이터 처리

- React 19, React Router 7, Vite 8로 화면과 경로를 구성했습니다. [Tailwind CSS 4 적용 내역](docs/css-framework.md)과 자체 CSS로 화면 폭에 따라 배치를 바꿉니다.
- 공연, 포스터, 주문은 IndexedDB에 저장합니다. 같은 사이트의 같은 브라우저 프로필에서만 공유하며 사이트 데이터를 지우면 사라집니다. 데모 로그인 상태는 localStorage에 저장합니다.
- [QR Server API](https://goqr.me/api/doc/create-qr-code/)에 시연용 식별자와 크기를 보내 QR 이미지를 받습니다. 실패 시 react-qr-code로 직접 그립니다. Google 지도에는 공연 장소 검색어를 전달합니다.
- 별도 서버나 API 키가 필요 없습니다. 실제 계정 인증, 담당자 권한 검사, 기기 간 좌석 잠금, 결제·정산은 지원하지 않습니다. 데모 계정별로 주문이 분리되지 않으므로 실제 개인정보나 결제 정보를 입력하지 마세요.

## 오픈소스와 역할

[Event Ticket Booking System](https://github.com/leelamotakatla-08/event-ticket-booking-system)의 행사 조회, 예약과 QR 확인 흐름을 바탕으로 교내 동아리 탐색, 담당자 직접 등록, 좌석별 예매, 모의 결제와 취소 기능을 추가했습니다. 원본의 [MIT 라이선스와 저작권 고지](LICENSE)를 유지합니다.

| 팀원 | 담당 |
| --- | --- |
| 박찬 | 원본 분석, 화면과 기능 구현, API 연동, 테스트 및 배포 확인 |
| 배산 | 초기 후보 EventFlow Calendar 조사. 개발 및 코드 협업 기여 없음 |
