# Campus Stage Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 공개 메인 화면, 데모 인증으로 보호되는 예약 경로, 차분한 공연 아카이브 UI와 공연 동아리 소개를 구현한다.

**Architecture:** `AuthContext`가 데모 로그인 상태를 제공하고 `RequireAuth`가 예약 관련 라우트를 보호한다. 동아리 정보는 별도 데이터 모듈로 분리하며, 기존 페이지 구조를 유지한 채 공통 CSS를 재정비한다.

**Tech Stack:** React 19, React Router 7, CSS, Node test runner

**Spec:** `docs/superpowers/specs/2026-11-30-campus-stage-redesign-design.md`

## Global Constraints

- 실제 공연 정보와 확인되지 않은 SNS 계정을 추가하지 않는다.
- 서버 인증으로 오해되지 않도록 데모 인증임을 로그인 화면에 표시한다.
- 기존 예약 수량, 총액, 입력 검증과 QR 동작을 보존한다.
- Git 커밋을 만들지 않는다.

## Review Focus

- 비로그인 사용자가 `/booking`에 직접 접근하면 로그인으로 이동해야 한다.
- 로그인 성공 후 원래 요청한 보호 경로로 돌아가야 한다.
- 로그아웃 후 보호 경로에 접근할 수 없어야 한다.
- 실제 공연이 없는 메인 화면이 가짜 일정이나 가격을 노출하지 않아야 한다.
- 360px 화면에서 내비게이션과 주요 CTA가 잘리지 않아야 한다.

---

### Task 1: 데모 인증 및 보호 경로

**Files:**
- Create: `src/auth/AuthContext.jsx`
- Create: `src/auth/RequireAuth.jsx`
- Create: `src/auth/authStorage.js`
- Test: `src/auth/authStorage.test.js`
- Modify: `src/App.jsx`
- Modify: `src/pages/Login.jsx`
- Modify: `src/components/Navbar.jsx`

**Interfaces:**
- Produces: `AuthProvider`, `useAuth()`, `RequireAuth`, `readAuth()`, `writeAuth(value)`, `clearAuth()`

- [ ] 인증 저장 유틸리티 테스트를 먼저 작성하고 실패를 확인한다.
- [ ] 인증 저장 유틸리티와 컨텍스트를 구현한다.
- [ ] `/login`과 보호된 `/booking`, `/confirmation` 라우트를 구성한다.
- [ ] 로그인 복귀 경로와 로그아웃 동작을 연결한다.
- [ ] `npm test`로 인증 저장과 기존 예약 계산 테스트를 확인한다.

### Task 2: 공개 메인 화면과 동아리 데이터

**Files:**
- Create: `src/data/clubs.js`
- Create: `src/components/ClubDirectory.jsx`
- Modify: `src/pages/Home.jsx`

**Interfaces:**
- Consumes: `clubs` 배열 `{ id, name, englishName, category, description, officialUrl, youtubeUrl? }`
- Produces: 공개 히어로, 서비스 설명, 동아리 목록, 공연 빈 상태

- [ ] 공식 페이지에 확인된 동아리 정보만 데이터 모듈에 작성한다.
- [ ] 동아리 목록 컴포넌트를 구현한다.
- [ ] 메인 화면을 공개 랜딩 화면으로 재구성한다.
- [ ] 실제 공연 정보가 포함되지 않았는지 검색으로 확인한다.

### Task 3: 차분한 반응형 디자인 시스템

**Files:**
- Modify: `src/index.css`
- Modify: `src/App.css`
- Modify: `src/components/EventDetails.jsx`
- Modify: `src/components/BookingForm.jsx`
- Modify: `src/pages/Confirmation.jsx`

**Interfaces:**
- Consumes: 기존 페이지 클래스와 예약 컴포넌트
- Produces: 차콜·아이보리·세이지 토큰과 360px/768px/데스크톱 반응형 레이아웃

- [ ] 기존 네온과 중복 전역 스타일을 디자인 토큰 기반으로 교체한다.
- [ ] 카드, 폼, 내비게이션, 예약 요약과 빈 상태를 동일한 스타일로 정리한다.
- [ ] 키보드 포커스, 버튼 비활성 상태와 충분한 대비를 제공한다.
- [ ] `npm run build`와 `npm run lint`를 실행한다.

### Task 4: 완료 전 검토

**Files:**
- Review: all changed UI and auth files

- [ ] `impeccable detect --json --changed`를 한 번 실행한다.
- [ ] `git diff --check`로 공백 오류를 확인한다.
- [ ] 변경 파일과 남은 사용자 검증 항목을 정리한다.
- [ ] 커밋이 생성되지 않았는지 확인한다.
