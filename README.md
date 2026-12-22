# IFSTORY GEO — 지구·기후·지정학 논문 아카이브

**Live:** https://ifstorystudio-geo.github.io  
**Repo:** https://github.com/ifstorystudio-geo/ifstorystudio-geo.github.io

Nature·Science 논문과 데이터로 읽는 지구·기후·지정학 아카이브. 쇼츠 에피소드가 나올 때마다
같은 번호의 논문 정리 글을 `posts/`에 추가하고, 유튜브 고정 댓글에는 해당 글의 URL을 건다.

- 호스팅: GitHub Pages (main 브랜치 루트 `/`, 정적 HTML · `.nojekyll` 사용)
- 빌드 도구 없음: 순수 HTML/CSS/JS. 파일을 커밋·푸시하면 1~2분 안에 배포된다.

## 폴더 구조

```
index.html                  홈 (소개 · EP.01 카드 · 주제 영역 · 아카이브 목록)
posts/
  ep01-amazon.html          EP.01 〈만약 아마존 강이 사라진다면?〉 정식 글 (2026-12-22 공개)
  _template.html            새 에피소드 글 템플릿 (아래 사용법 참고)
data/
  posts.json                아카이브 목록 데이터 (홈의 '논문 아카이브' 격자와 필터를 렌더링)
assets/
  css/style.css             전체 스타일 (라이트/다크 테마)
  js/app.js                 테마 토글 + posts.json 렌더링
  img/
    favicon.svg
    cover-ep01-amazon.svg   EP.01 커버 (프리뷰 카드 · 글 상단)
    og-default.png          홈 소셜 미리보기 이미지 (1200×630)
    og-ep01.png             EP.01 소셜 미리보기 이미지 (1200×630)
404.html                    없는 주소 안내 페이지
robots.txt · sitemap.xml
.nojekyll                  Jekyll 처리 비활성화 (밑줄로 시작하는 파일도 그대로 서빙)
```

## 새 에피소드(글) 추가하는 법

### 1. 글 페이지 만들기
`posts/_template.html`을 복사해 `posts/ep02-영문-슬러그.html`로 저장하고
`{{...}}` 자리표시자를 모두 바꾼다. (예: `posts/ep02-wetland-tipping.html`)

- 에셋 경로는 글 위치 기준 상대경로: `../assets/css/style.css`, `../assets/img/...`
- 커버 이미지는 `assets/img/`에 넣고(가능하면 가로 1200×630 이상, 16:9) `{{COVER}}`에
  `assets/img/cover-ep02-....svg` 또는 `.png` 형태로 적는다.
- 원문 인용이 없으면 `.quote-card` figure는 통째로 지운다.
- 글 끝 `cite-links`에 논문 원문·DOI와 유튜브 쇼츠 URL을 넣는다.

### 2. 홈 목록에 등록하기
`data/posts.json`의 `"posts"` 배열 **맨 위**에 항목을 추가한다.

```json
{
  "id": "ep02-wetland-tipping",
  "episode": "EP.02",
  "title": "글 제목",
  "summary": "한두 문장 요약 (목록 카드에 표시)",
  "category": "자연지리",
  "tags": ["습지", "맹그로브", "해수면"],
  "date": "2026-12-24",
  "status": "published",
  "url": "posts/ep02-wetland-tipping.html",
  "youtube": "https://youtube.com/shorts/...",
  "cover": "assets/img/cover-ep02-wetland.svg"
}
```

- `category`는 주제 영역 중 하나를 쓴다: `자연지리`, `온실가스 · 넷제로`, `지정학`, `논문 팩트 아카이브`
  (필터 버튼은 카테고리가 3개 이상 모이면 홈에 자동으로 나타난다.)
- `date`는 `YYYY-MM-DD`. 최신 날짜가 위로 정렬된다.
- `cover`는 홈 기준 상대경로 (`assets/img/...`). 비워 두면 썸네일 없이 카드만 표시된다.
- `youtube`는 지금 UI에 쓰지 않지만 기록용으로 남겨 둔다.

### 3. EP.01 공개 전환 (2026-12-22 완료)
EP.01 쇼츠가 공개되면:

1. `posts/ep01-amazon.html`의 "공개 예정 프리뷰" `notice` 박스와 `COMING SOON` 칩을
   정식 글 내용으로 교체한다. (`sitemap.xml`의 `lastmod`도 갱신)
2. `data/posts.json`의 `"posts"` 배열에 EP.01 항목을 추가한다.
3. `index.html`의 프리뷰 카드(`#featured` 섹션의 `.feature-card`)를 내리고,
   `#archive-empty` 빈 상태 안내는 JS가 자동으로 숨긴다(또는 마크업에서 제거).
4. `index.html`의 "곧 올라올 첫 편" 섹션 제목을 다음 편 미리보기로 바꾼다.

### 4. 배포 확인
```bash
git -C ifstorystudio-geo.github.io add -A
git -C ifstorystudio-geo.github.io commit -m "post: EP.02 ..."
git -C ifstorystudio-geo.github.io push
# 1~2분 뒤
gh api repos/ifstorystudio-geo/ifstorystudio-geo.github.io/pages --jq '.status'
curl -s -o /dev/null -w "%{http_code}\n" https://ifstorystudio-geo.github.io/posts/ep02-wetland-tipping.html
```

## 유튜브 고정 댓글에 꽂는 링크 형식

```
https://ifstorystudio-geo.github.io/posts/ep01-amazon.html
```

홈 링크만 필요하면 `https://ifstorystudio-geo.github.io/` .

## 로컬에서 미리 보기

```bash
cd ifstorystudio-geo.github.io
python3 -m http.server 8000
# http://localhost:8000
```

`file://`로 열면 `data/posts.json` 요청이 막힐 수 있으므로 로컬 서버로 확인한다.

## 테마 · 디자인 메모

- 라이트/다크: `prefers-color-scheme` 자동 + 우측 상단 토글(선택값은 `localStorage["ifstorygeo-theme"]`).
- 폰트: Pretendard(본문, jsDelivr), Noto Serif KR(제목, Google Fonts). 로드 실패 시 시스템 폰트로 폴백.
- 색상 변수는 `assets/css/style.css` 맨 위 `:root`에 모여 있다.
