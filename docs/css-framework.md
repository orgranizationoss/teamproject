# Tailwind CSS 적용

Campus Stage의 CSS Framework는 Tailwind CSS 4입니다.
Vite 플러그인으로 개발 서버와 배포 빌드에서 CSS를 생성합니다.

## 적용한 화면

| 화면 | 적용 내용 |
| --- | --- |
| 메인 / 공연 목록 | 공연 카드가 모바일 1열, 태블릿 2열, PC 3열로 표시됩니다. |
| 공연 상세 | 모바일은 세로 배치, 넓은 화면은 포스터와 정보를 나란히 배치합니다. |
| 공연 등록 / 수정 | 정보 입력과 포스터 영역의 반응형 배치, 날짜와 좌석 행·열 입력칸의 배치에 사용합니다. |
| 예매 | 좌석·예매자 입력과 주문 요약의 반응형 배치에 사용합니다. |
| 내 티켓 | 포스터, 주문 정보, QR을 화면 크기에 맞춰 배치합니다. |
| 등록 / 관리 / 예매 공통 | 입력창 크기와 여백, 버튼 정렬·높이, 폼 간격에 사용합니다. |

## 코드 위치

- `vite.config.js`: `@tailwindcss/vite` 플러그인 등록
- `src/tailwind.css`: 테마와 유틸리티 로드
- `src/main.jsx`: Tailwind 스타일 연결
- `src/mock/Pages.jsx`: `tw:grid`, `tw:grid-cols-1`, 반응형 클래스 사용
- `src/mock/mock.css`: `@reference`와 `@apply`로 공통 폼·버튼 스타일 적용

기존 색상, 글꼴, 포스터와 좌석의 세부 디자인은 유지합니다.
기존 CSS 클래스와 겹치지 않도록 Tailwind 클래스에 `tw:` 접두사를 사용합니다.
전체 기본 스타일을 바꾸는 Preflight는 불러오지 않습니다.
기존 반응형 기준에 맞춰 601px부터 태블릿 배치, 981px부터 PC 배치를 적용합니다.

## 실행

```sh
npm install
npm run dev
```

배포용 빌드는 `npm run build`입니다. CDN이나 별도 API 키는 필요하지 않습니다.

공식 문서: [Vite 설치](https://tailwindcss.com/docs/installation/using-vite),
[Preflight 설정](https://tailwindcss.com/docs/preflight#disabling-preflight)
