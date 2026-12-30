# 이재호 세무법인 — 공식 소개 웹사이트

전문직 사업자(병·의원, 법조·전문자격사, 고소득 1인 법인, 자산가)를 위한 세무법인 정적 랜딩 페이지입니다.
빌드 도구 없이 **HTML / CSS / Vanilla JS**로만 구성되어 있으며 GitHub Pages에 바로 배포할 수 있습니다.

- 배포 주소(예정): `https://[사용자명].github.io/tax_account_free/`

---

## 1. 폴더 구조

```
tax_account_free/
├── index.html            # 메인 랜딩 페이지 (SEO · Open Graph · 전체 섹션)
├── css/
│   └── style.css         # 디자인 시스템(CSS 변수) + 반응형 스타일
├── js/
│   └── main.js           # 탭, 모달, 필터, 간편 진단, 폼 검사 등 인터랙션
├── assets/
│   └── images/           # 이미지 폴더 (profile.jpg 를 여기에 넣으세요)
├── .nojekyll             # GitHub Pages의 Jekyll 처리 방지용 빈 파일
├── .gitignore            # OS / 에디터 임시 파일 제외
└── README.md
```

> **경로 규칙:** GitHub Pages 프로젝트 사이트는 `/tax_account_free/` 하위 경로에서 제공되므로,
> 모든 리소스 경로는 `./css/...`, `./js/...`, `./assets/...` 와 같은 **상대 경로**로 작성되어 있습니다.
> `/assets/...` 같은 절대 경로를 새로 추가하지 마세요.

---

## 2. 로컬에서 미리보기

별도 설치 없이 브라우저에서 `index.html`을 열면 됩니다. 다만 아래 방법이 가장 정확합니다.

**방법 A — VS Code "Live Server" 확장 사용 (권장)**
1. VS Code에서 이 폴더를 엽니다.
2. 확장 "Live Server"를 설치합니다.
3. `index.html` 우클릭 → **Open with Live Server**

**방법 B — Python 간이 서버**
```bash
cd tax_account_free
python -m http.server 8080
```
브라우저에서 `http://localhost:8080` 으로 접속합니다.

**방법 C — Node.js 사용 시**
```bash
npx serve .
```

---

## 3. 프로필 사진 넣기

1. 대표 세무사 사진 파일을 **`assets/images/profile.jpg`** 이름으로 저장합니다.
2. 권장 사양: 세로형 상반신 사진, 최소 800×1000px 이상, JPG 기준 500KB 이하.
   - 밝은 화이트 스튜디오 배경 권장 (사이트 프레임 디자인과 어울리도록 설계됨)
3. 사진이 없거나 로드에 실패해도 레이아웃은 깨지지 않고 플레이스홀더(이름 표기)가 표시됩니다.

사진이 쓰이는 위치 (총 3곳, 모두 `object-fit: cover; object-position: top center;` 적용):

| 위치 | HTML 위치 | 설명 |
|---|---|---|
| ① 히어로 우측 | `index.html` 의 `.portrait-card--hero` | 메인 포트레이트 카드 |
| ② 대표 소개 좌측 | `index.html` 의 `#about` 내 `.profile-frame--34` | 3:4 액자 프레임 |
| ③ 상담 섹션 상단 | `index.html` 의 `.contact-intro` 내 `.avatar` | 원형 아바타 |

---

## 4. 정보 수정 위치 가이드

`index.html` 안에 `<!-- 수정 포인트 -->`, `<!-- 수정: ... -->` 주석으로 표시해 두었습니다. (에디터에서 `수정` 또는 `placeholder` 검색)

| 수정 내용 | 위치 |
|---|---|
| 사이트 제목 / 설명 / SEO 키워드 | `index.html` 상단 `<head>` (`<title>`, `<meta name="description">` …) |
| 배포 후 실제 주소 (canonical, og:url, og:image, JSON-LD) | `index.html` 에서 `YOUR-ID` 를 찾아 전부 교체 |
| 상단 메뉴 항목 | `index.html` 의 `.nav-desktop` 과 `.mobile-drawer` 목록 (두 곳 모두 수정) |
| 히어로 헤드카피 / CTA | `index.html` 의 `.hero__copy` |
| **KPI 실적 수치** | `index.html` 의 `.kpi-strip` (현재 `000` 은 placeholder) |
| 대표 인사말 / 철학 인용구 / 약력 | `index.html` 의 `#about` 섹션 (`.quote`, `.career`) |
| 업종별 탭 내용 | `index.html` 의 `#practice` 내 `.tabpanel` 블록 |
| 간편 진단 체크 항목 / 가중치 | `index.html` 의 `.checklist` (`data-score`, `data-label`) |
| 간편 진단 등급 구간 / 코멘트 | `js/main.js` 의 `DIAG_MAX`, `DIAG_LEVELS` |
| 성공 사례 카드 | `index.html` 의 `#cases` 내 `.case-card` (`data-category` = clinic / pro / corp / refund) |
| 칼럼 카드 / 칼럼 본문 | 카드: `.insight-card` · 본문: `<template id="tpl-article-N">` |
| FAQ 질문/답변 | `index.html` 의 `.faq-item` (`<details>`) |
| 상담 폼 전송 주소 | `js/main.js` 상단 `FORM_ENDPOINT` |
| 폼 추가 필드(API 키 등) | `js/main.js` 상단 `FORM_EXTRA_FIELDS` |
| 폼 업종 / 연매출 선택지 | `index.html` 의 `#consult-form` 내 `<select>` |
| **사업자 정보** (상호, 등록번호, 주소, 대표번호, 이메일) | `index.html` 의 `<footer>` 내 `.footer__info` |
| 색상 / 폰트 / 간격 | `css/style.css` 상단 `:root { ... }` 디자인 토큰 |

### 디자인 토큰 (css/style.css 의 :root)

| 용도 | 변수 | 값 |
|---|---|---|
| Primary | `--navy-900`, `--navy-700` | `#0E1B2E`, `#1A2E4C` |
| Accent | `--gold-600`, `--gold-300` | `#B8965A`, `#D4B883` |
| Surface | `--ivory`, `--white` | `#F8F7F4`, `#FFFFFF` |
| Text | `--charcoal`, `--slate` | `#1E2430`, `#5A6475` |
| 헤드라인 폰트 | `--font-serif` | Noto Serif KR |
| 본문 폰트 | `--font-sans` | Pretendard |

---

## 5. 상담 폼 연동 (Formspree / Web3Forms)

현재 폼은 프론트엔드 검사와 완료 모달까지만 동작합니다. 실제 접수 메일을 받으려면 아래 중 하나를 설정하세요.

**Formspree**
1. <https://formspree.io> 가입 → 새 Form 생성 → 주소(`https://formspree.io/f/xxxxxxxx`) 복사
2. `js/main.js` 에서 `FORM_ENDPOINT = 'https://formspree.io/f/xxxxxxxx';` 로 설정

**Web3Forms**
1. <https://web3forms.com> 에서 Access Key 발급 (수신 메일 주소 입력)
2. `js/main.js` 에서
   - `FORM_ENDPOINT = 'https://api.web3forms.com/submit';`
   - `FORM_EXTRA_FIELDS` 의 `access_key` 주석을 풀고 발급받은 키 입력

> 폼 전송 주소가 비어 있으면 **로컬에서만** 완료 화면이 뜨고, 배포 환경에서는 "대표번호로 연락 부탁드립니다" 안내가 표시됩니다.
> 개인정보가 전송되는 서비스이므로 해당 서비스의 개인정보 처리 조건을 확인하고, 사이트의 개인정보 처리방침과 일치하는지 검토하세요.

---

## 6. GitHub Pages 배포 방법

### 6-1. 저장소 만들기 & 푸시

```bash
cd tax_account_free
git init -b main
git add .
git commit -m "Initial commit: 이재호 세무법인 landing page"
git remote add origin https://github.com/[사용자명]/tax_account_free.git
git push -u origin main
```

### 6-2. GitHub Pages 켜기

1. GitHub 저장소 → **Settings** → **Pages**
2. **Build and deployment** → Source: **Deploy from a branch**
3. Branch: **main** / Folder: **/ (root)** → **Save**
4. 1~2분 후 `https://[사용자명].github.io/tax_account_free/` 에서 확인

### 6-3. 배포 후 점검

- [ ] `YOUR-ID` 문자열을 실제 사용자명으로 모두 교체했는지 (canonical, og:*, JSON-LD)
- [ ] 프로필 사진이 3곳에 정상 표시되는지
- [ ] 상담 폼 전송 주소 설정 및 테스트 접수
- [ ] 사업자 정보 / KPI / 약력 등 `000`, `○` placeholder 모두 교체
- [ ] 사례·칼럼 문구가 실제 사실과 맞는지 검토 (현재 사례는 가상의 예시)
- [ ] 모바일(375px) / 태블릿(768px) / PC(1440px)에서 가로 스크롤이 없는지

---

## 7. 주의 사항

- 본 사이트의 칼럼·사례 문구는 **일반적인 정보 제공 목적의 예시**입니다. 실제 의뢰인 사례를 게시하려면 본인 동의와 비식별 처리가 필요합니다.
- 세율, 공제, 신고 기한 등 세법 수치는 개정될 수 있으므로 게시 전 최신 기준을 확인하세요.
- 프로필 사진과 대표 인사말·약력은 실제 본인 정보로 교체해 주세요.
