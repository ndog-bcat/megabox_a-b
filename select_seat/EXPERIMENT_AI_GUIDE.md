# 좌석 선택 A/B 실험 구현 가이드 (AI 작업 지시용)

이 문서는 팀원이 AI 코딩 도구(Claude Code, Cursor, ChatGPT 등)에게 그대로 건네서 실험 기능을 구현하게 하기 위한 문서입니다.
AI는 이 문서를 먼저 읽고, 아래 "파일별 역할"에 적힌 파일만 열어 보면 됩니다.

- 저장소: https://github.com/ndog-bcat/megabox_a-b
- 배포 주소: https://ndog-bcat.github.io/megabox_a-b/select_seat/ (GitHub Pages)
- Vercel로도 배포할 수 있습니다. 설정 방법은 11장. AI는 이 부분을 사용자에게 순서대로 안내하세요.
- 기준일: 2026-12-09. 코드가 바뀌었으면 이 문서의 줄 단위 설명보다 실제 코드를 믿으세요.

---

## 1. 실험 요약

- **목적**: 왼쪽 위 전체 뷰(미니맵)의 보라색 슬라이더(A)를 4x4 격자 기준점(B)으로 바꾸면, 이용자가 관 안에서 원하는 위치를 더 빨리, 정확히 찾는지 확인합니다.
- **비교 화면**: `A`(소형관, 기존) · `B`(소형관, 격자) · `A_big`(대형관, 기존) · `B_big`(대형관, 격자)
- **과제마다 상영관을 바꿉니다.** 같은 관이 반복되면 배치를 외워서 갈수록 쉬워지기 때문입니다.

### 과제 (팀 확정본 기준)

| 과제 | 유형 | 상영관 | 인원 | 참가자에게 보여줄 문구 | 미리 예매된 좌석 | 정답 |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 위치 설명 | 소형관 (`A` 또는 `B`) | 2명 | 가운데 구역의 세로줄 중, 유일하게 나란히 비어 있는 두 자리를 찾아 선택하세요. | 9, 10번 세로줄을 F행만 빼고 모두 (아래 목록) | F9, F10 |
| T2 | 전체 뷰에 표시 | 대형관 (`A_big` 또는 `B_big`) | 미정 | 왼쪽 위 전체 뷰에 빨간색으로 표시된 좌석을 찾아 선택하세요. | 미정 (현재 페이지의 예매 현황 그대로 쓸지 결정 필요) | 빨간색으로 표시한 좌석 (미정) |

T1에서 예매 상태로 바꿀 좌석 (소형관에 9, 10번이 있는 좌석 중 F9, F10을 뺀 전부):
`A9 A10 B9 B10 C9 C10 D9 D10 E9 E10 G9 G10 H9 H10 I9 I10 J9 J10 K9 K10 L9 L10 M9`
(소형관은 M10이 없습니다. A9는 이미 예매 상태입니다.)

### 정답 확인 규칙

- 참가자가 좌석을 고르고 **결제하기**(`#complete`)를 누르면 정답을 확인합니다.
- 틀리면 "좌석이 틀렸습니다. 다시 선택해 주세요." 창을 띄우고 같은 과제 화면에 머뭅니다.
- 정답일 때만 다음 단계(과제 직후 설문 또는 다음 과제)로 넘어갑니다.

### 진행 순서

안내(참가자 ID, 녹화 안내) → 과제 화면 → 과제 직후 설문 2문항 → 다음 과제(상영관 바뀜) → 전체 설문 → 완료

---

## 2. 파일별 역할

페이지 파일은 `docs/select_seat/` 한 곳에만 있습니다. 여기를 직접 고치면 main에 푸시할 때 GitHub Pages(main 브랜치의 `/docs`)와 Vercel(루트 폴더 `docs`) 양쪽에 그대로 배포됩니다. 복사·빌드 단계는 없습니다.

### 저장소 전체

| 경로 | 역할 | 고쳐도 되나 |
| --- | --- | --- |
| `docs/index.html` | 사이트 맨 첫 페이지. `select_seat/`로 가는 링크 하나 | 거의 안 건드림 |
| `docs/.nojekyll` | GitHub Pages가 파일을 가공하지 않게 하는 빈 파일 | 지우지 말 것 |
| `docs/vercel.json` | Vercel 설정. `/select_seat/A`처럼 끝에 `/` 없이 들어와도 `/select_seat/A/`로 보내서 CSS·JS 상대 경로가 깨지지 않게 함 | 지우지 말 것 |
| `docs/select_seat/index.html` | 좌석 실험 첫 화면. A, B, A_big, B_big과 B_big 옵션 링크 | 실험 진행 페이지 링크를 여기에 추가 |
| `docs/select_seat/<버전>/` | 실제 좌석 선택 화면. 버전마다 폴더 하나 (아래 표) | 예 |
| `select_seat/check-*.cjs` | Node로 돌리는 동작 검사 스크립트 4개. `docs/select_seat/`를 읽음 | 기능을 바꾸면 같이 고침 |
| `select_seat/README.md` | 사람이 읽는 설명서. 버전별 차이, 공통 동작 규칙, 실제와 다른 점, 변경 이력, 지운 파일 복구 커밋 | 변경 이력 추가 |
| `select_seat/EXPERIMENT_AI_GUIDE.md` | 이 문서 | 예 |
| `README.md` | 저장소 소개 | 거의 안 건드림 |

### 버전 폴더 안 (`docs/select_seat/A/` 기준, B / A_big / B_big도 같은 구조)

| 파일 | 역할 | 비고 |
| --- | --- | --- |
| `index.html` | 화면 전체. **좌석 배치와 예매 현황이 전부 이 파일의 HTML 속성에 들어 있음** (3장) | 소형관 약 200KB, 대형관 약 320KB, 한 줄짜리 HTML |
| `interactions.js` | 실제로 실행되는 유일한 동작 코드. 좌석 선택, 2명 짝 선택, 취소, 인원 변경, 미니맵 표시, 결제하기 버튼 | 네 버전 모두 **바이트까지 같아야 함** (검사 스크립트가 확인) |
| `original.css` | 메가박스 모바일 페이지에서 그대로 가져온 CSS (약 1.4MB). 좌석·미니맵의 원래 모양 | 고치지 말 것. 안의 `../images/...` 경로는 쓰지 않는 부분이라 404가 나도 무방 |
| `minimap.css` | 전체 뷰(미니맵)와 보라색 위치 틀 모양. 예매 좌석 점은 회색 `rgb(164,164,164)` | |
| `app.css` | 실험용 상단 바, 하단 결제 영역, 인원 선택 창, 선택 좌석 보라색 | |
| `mobile.css` | 휴대폰 화면 크기 맞춤 | |
| `zones.js`, `zones.css` | **B, B_big만 있음.** 4x4 격자 구역색을 좌석과 미니맵에 칠함. 선택·스크롤 동작은 건드리지 않음 | B_big은 주소 옵션 `?cols=mid` 등 지원 |

각 `index.html`이 불러오는 순서: CSS(`original` → `minimap` → `app` → `mobile` → B만 `zones.css`), 그다음 `interactions.js`, B만 `zones.js`.
JS나 CSS를 고치면 `index.html`의 `?v=` 숫자를 올려 브라우저 캐시를 갱신하세요.

---

## 3. 좌석 정보와 예매 현황은 어디에 있나

### 메인 좌석 (`#seat_wrap` 안의 `button.seat-condition`)

좌석 하나가 버튼 하나입니다. 예 (소형관 F9):

```html
<button type="button" title="F9 (스탠다드/일반)" class="seat-condition standard common view"
  style="left:374px; top:238px; width:30px;"
  seatclasscd="GERN_CLS" seatuniqno="00601001" rownm="F" seatno="9" ...>
```

| 속성 | 뜻 |
| --- | --- |
| `rownm` + `seatno` | 좌석 이름 (`F` + `9` = F9). 과제 정답은 이 이름으로 비교 |
| `seatuniqno` | 좌석 고유번호. **메인 좌석과 미니맵 점을 잇는 열쇠** |
| `style`의 `left`, `top` | 좌석 위치(px). 좌석 간격은 가로·세로 34px. 거리 계산에 사용 |
| `class`의 `finish` | **예매된 좌석**. 회색, 번호 숨김, 누를 수 없음 |
| `seatclasscd="DISABLED_CLS"` | 장애인석 등 선택 불가 좌석 (대형관 O10, O11, O13, O14) |

- `interactions.js`는 **시작할 때 한 번만** `finish` 클래스나 `DISABLED_CLS`가 붙은 좌석을 "선택 불가"로 정합니다 (`permanentlyUnavailable`). 그래서 과제용 예매 좌석은 **`interactions.js`가 실행되기 전에** `finish` 클래스를 붙여야 합니다.
- `view`, `impossible`, `on`, `choice` 클래스는 원본에서 따라온 것이고 `interactions.js`가 시작할 때 지웁니다. 의미 없음.

### 미니맵 점 (`.seat-mini-view` 안의 `div.seat[seatuniqno]`)

```html
<div class="seat possible common" style="left:32.36px; top:32.36px; width:4px; height:4px;" seatuniqno="00100101" rownm="A" seatno="1">
```

- 예매된 좌석의 점은 `class="seat finish finsh"`. 메인 좌석을 예매 상태로 바꿀 때 점에도 `finish`를 붙여야 미니맵에서도 회색으로 보입니다.
- 선택된 좌석의 점에는 `interactions.js`가 `local-selected`를 붙입니다.
- T2의 빨간 표시는 정답 좌석의 점(같은 `seatuniqno`)에 클래스를 붙이고 CSS로 빨갛게 칠하면 됩니다.

### 현재 예매 현황

| 상영관 | 좌석 수 | 예매(`finish`) | 선택 불가(`DISABLED_CLS`) |
| --- | --- | --- | --- |
| 소형관 (`A`, `B`) | 210 | 2석: A8, A9 | 없음 |
| 대형관 (`A_big`, `B_big`) | 342 | 78석 (가운데 D~N행에 몰려 있음) | 4석: O10, O11, O13, O14 |

목록을 다시 뽑으려면 브라우저 콘솔에서:

```js
[...document.querySelectorAll('#seat_wrap button.finish')].map(b=>b.getAttribute('rownm')+b.getAttribute('seatno'))
```

---

## 4. 지금 화면이 하는 일 (`interactions.js`)

| 동작 | 어디서 | 기록에 쓸 지점 |
| --- | --- | --- |
| 좌석 클릭 | 각 좌석 버튼의 `click` | 선택/취소 판단 |
| **2명 짝 선택** | 남은 인원이 2명 이상이면 한 번 클릭에 옆자리까지 2석이 같이 선택됨 (`partner()`) | "틀린 좌석 클릭 수"는 **클릭 1번 = 1회**로 셀 것 (선택된 좌석 수가 아님) |
| 선택 취소 | 이미 선택된 좌석을 다시 누르면 같이 선택됐던 묶음 전체가 취소 | "선택 취소 수" |
| 인원 기본값 | 시작 시 성인 2명 (`counts=[2,0,0,0]`) | T1은 그대로 사용 가능 |
| 결제하기 활성화 | 선택 좌석 수 = 인원 수일 때만 `#complete`가 눌림 | 정답 확인 지점 |
| 결제하기 클릭 | 지금은 하단에 "과제용 화면입니다…" 문구만 표시 | 여기를 정답 확인으로 바꿈 |
| 미니맵 표시 | `#seat_wrap` 스크롤 때만 나타났다가 **0.7초 뒤 사라짐** | 미니맵은 누를 수 없음. 본 정도는 스크롤로 대신 측정 |
| 새로고침(↻), 인원 변경 | `#reset`, `#changePeople` | 대형관은 `#reset`이 숨겨져 있음 |

- 예매 좌석은 `disabled` 버튼이라 **`click` 이벤트가 아예 발생하지 않습니다.** 예매 좌석·빈 공간을 누른 횟수는 `#seat_wrap`에 `pointerdown`을 캡처 단계로 걸어서 세야 합니다.
  - **구현 후 실제 휴대폰에서 꼭 확인하세요.** 브라우저에 따라 `disabled` 버튼 위에서는 `pointerdown`도 오지 않을 수 있습니다. 그러면 `#seat_wrap`의 `pointerdown`/`touchstart` 좌표(`clientX`, `clientY`)를 좌석 버튼 위치와 비교해 어느 좌석을 눌렀는지 판단하세요.
- 휴대폰에서 손가락으로 끄는 동작(드래그)은 `#seat_wrap`의 스크롤로 나타납니다. 드래그 길이 = 스크롤 이동 거리입니다.

---

## 5. 구현할 것

### 원칙

1. **`interactions.js`는 되도록 고치지 않습니다.** 실험 기능은 새 파일 `docs/select_seat/experiment.js`(네 버전 공용) 하나에 넣고, 각 `index.html`에서 **`interactions.js`보다 먼저** 불러옵니다.
   - 먼저 불러와야 과제용 `finish` 클래스가 `interactions.js`의 선택 불가 판단에 반영됩니다.
   - 실행 시점에 `#seat_wrap`, `#complete` 등은 이미 있습니다 (스크립트가 body 끝에 있음).
   - 꼭 `interactions.js`를 고쳐야 하면 네 버전 파일을 똑같이 고치세요.
2. 주소 뒤 값(쿼리)으로 과제를 켭니다. 값이 없으면 지금과 똑같이 동작해야 합니다 (기존 링크·검사 유지).
   - `?pid=<참가자ID>&task=T1&cond=A` 형태. `cond`는 폴더 이름에서 알 수 있으므로 생략 가능.
3. 과제 설정은 `experiment.js` 맨 위 상수 하나에 모읍니다. 나중에 T3를 넣거나 좌석을 바꿀 때 여기만 고치게.

```js
const TASKS = {
  T1: { hall: 'small', people: 2,
        prompt: '가운데 구역의 세로줄 중, 유일하게 나란히 비어 있는 두 자리를 찾아 선택하세요.',
        occupied: ['A9','A10','B9','B10','C9','C10','D9','D10','E9','E10','G9','G10','H9','H10','I9','I10','J9','J10','K9','K10','L9','L10','M9'],
        answer: ['F9','F10'] },
  T2: { hall: 'large', people: null /* TODO */, prompt: '왼쪽 위 전체 뷰에 빨간색으로 표시된 좌석을 찾아 선택하세요.',
        occupied: [] /* TODO: 현재 예매 현황 유지 여부 */, answer: [] /* TODO */, markOnMinimap: true }
};
```

### 과제 화면에서 할 일

1. **과제 준비**: `occupied` 좌석 버튼과 같은 `seatuniqno`의 미니맵 점에 `finish` 클래스를 붙입니다. T2면 정답 점에 빨간 표시 클래스를 붙입니다.
2. **안내 창**: 과제 문구와 "시작" 버튼이 있는 창을 띄웁니다. **시작을 누른 순간이 과제 시작 시각**입니다.
3. **기록**: 아래 이벤트를 모아 둡니다 (6장).
4. **결제하기**: `#complete`에 클릭 리스너를 붙여, 선택된 좌석 이름 집합(`aria-pressed="true"`인 버튼)이 `answer`와 같은지 봅니다.
   - 다르면: 오답 제출 기록, "좌석이 틀렸습니다. 다시 선택해 주세요." 창, 같은 화면 유지.
   - 같으면: 요약 지표를 계산해 전송, 다음 단계로 이동.
5. 과제 중에는 `#reset`, `#changePeople`을 숨기거나 막을지 팀과 정하세요 (TODO). 인원을 바꾸면 과제가 성립하지 않습니다.

### T2 미니맵 표시 시점 (팀 결정 필요)

미니맵은 스크롤할 때만 보입니다. 빨간 표시를 보여 주려면 둘 중 하나를 정해야 합니다.
- 과제 시작 후 몇 초 동안 미니맵을 띄워 두기
- 과제 동안 계속 띄워 두기 (예: `body.task-mode .seat-mini-view.display-none{display:block!important}`)

### 진행 페이지

`docs/select_seat/test/index.html` 같은 진행 페이지 하나를 만듭니다.
- 참가자 ID 입력 (또는 `?pid=` 사용), 녹화 안내
- A/B 배정 (TODO: 한 사람이 한 버전만 / 두 버전 모두 + 순서 교차)
- 과제 순서대로 해당 버전 페이지로 이동시키고, 과제가 끝나면 설문으로 보냄
- 설문은 구글 폼 링크에 참가자 ID를 미리 채워 넘기는 방식이 가장 간단합니다 (폼의 "미리 채워진 링크" 기능).

---

## 6. 측정 지표와 계산법

| 지표 | 단위 | 정의 | 계산 |
| --- | --- | --- | --- |
| 과제 완료 시간 | 초 | 과제 시작부터 정답 좌석으로 결제하기를 누를 때까지 | 정답 제출 시각 − 시작 시각 |
| 오답 제출 수 | 회 | 틀린 좌석으로 결제하기를 누른 횟수 | 결제하기 클릭 중 오답 |
| 틀린 좌석 클릭 수 | 회 | 정답이 아닌 빈 좌석을 누른 횟수 | 좌석 `click` 중 대상 좌석이 `answer`에 없고, 선택하는 클릭인 경우 |
| 첫 제출 정답 여부 | 0/1 | 처음 결제하기를 눌렀을 때 바로 맞았는지 | |
| 첫 제출까지 시간 | 초 | 맞든 틀리든 처음 결제하기를 누를 때까지 | |
| 첫 좌석 선택까지 시간 | 초 | 과제 시작부터 첫 좌석을 누를 때까지 | |
| 오답과 정답의 거리 | 칸 | 틀린 좌석이 정답에서 몇 칸 떨어졌는지 | 오답 좌석마다 가장 가까운 정답 좌석까지 `sqrt(dx²+dy²)/34` (`left`, `top` 기준), 제출마다 평균 |
| 반응 없는 곳 클릭 수 | 회 | 예매된 좌석, 빈 공간을 누른 횟수 | `#seat_wrap`의 `pointerdown`(캡처) 중 대상이 선택 가능한 좌석 버튼이 아닌 경우 |
| 선택 취소 수 | 회 | 골랐다가 취소한 횟수 | 이미 선택된 좌석을 누른 클릭 |
| 전체 클릭 수 | 회 | 과제 중 전체 터치 수 | 문서 전체의 `pointerdown` |
| 스크롤 거리 | px | 좌석 화면을 움직인 거리의 합 | `#seat_wrap`의 `scroll`마다 `|Δ scrollLeft| + |Δ scrollTop|` 누적 |
| 스크롤 방향 전환 수 | 회 | 좌우·상하로 왔다 갔다 한 횟수 | 축별로 Δ의 부호가 바뀐 횟수 |

- 선택인지 취소인지는 클릭 **직전**의 `aria-pressed` 값으로 판단합니다 (`"true"`면 취소).
- 시간은 `performance.now()`로 재고 밀리초로 저장합니다.
- 세션 녹화(Microsoft Clarity)로 참가자가 전체 뷰를 실제로 봤는지 따로 확인합니다.

### 기록 형식

이벤트 한 줄:

```json
{"pid":"p07","cond":"B","task":"T1","event":"seat_click","t_ms":5321,"seat":"F8","detail":"select"}
```

`event` 종류: `task_start`, `seat_click`, `dead_click`, `seat_cancel`, `scroll`(묶어서), `submit_wrong`, `submit_correct`

과제 요약 한 줄(정답 제출 때 한 번):

```json
{"pid":"p07","cond":"B","task":"T1","task_time_ms":41230,"wrong_submits":1,"wrong_seat_clicks":3,"first_submit_correct":0,
 "first_submit_ms":28800,"first_seat_ms":9120,"wrong_distance_cells":2.0,"dead_clicks":4,"cancels":2,"clicks":31,
 "scroll_px":2380,"scroll_turns":6,"ua":"<navigator.userAgent>","ts":"<ISO 시각>"}
```

---

## 7. 구글 시트로 보내기

1. 구글 시트를 만들고 탭 이름을 `events`, `summary`로 둡니다.
2. 확장 프로그램 → Apps Script에 아래를 넣고, **웹 앱으로 배포**(실행: 나, 액세스: 모든 사용자). 나온 URL을 `experiment.js`의 상수에 넣습니다. 배포는 시트 주인이 직접 해야 합니다.

```js
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActive().getSheetByName(data.kind === 'summary' ? 'summary' : 'events');
  const rows = data.rows || [data.row];
  if (sheet.getLastRow() === 0) sheet.appendRow(Object.keys(rows[0]));
  const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  rows.forEach(r => sheet.appendRow(head.map(k => r[k] ?? '')));
  return ContentService.createTextOutput('ok');
}
```

3. 페이지에서 보낼 때는 CORS 문제를 피하려고 `text/plain`으로 보냅니다.

```js
fetch(SHEET_URL, {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain'},
  body: JSON.stringify({kind:'summary', row: summary})});
// 페이지를 떠날 때 남은 이벤트: navigator.sendBeacon(SHEET_URL, JSON.stringify({kind:'events', rows: buffer}))
```

- 이벤트는 매 클릭마다 보내지 말고 모아 두었다가 과제 끝(정답 제출)이나 페이지 이탈 때 한 번에 보냅니다.
- 설문(구글 폼) 응답 시트와는 참가자 ID로 합칩니다.

## 8. Microsoft Clarity (세션 녹화)

- clarity.microsoft.com에서 프로젝트를 만들고 받은 스크립트를 각 버전 `index.html`의 `<head>`에 넣습니다 (프로젝트 ID는 팀에게 받을 것).
- 참가자·조건·과제를 태그로 남깁니다: `clarity('set','pid',pid); clarity('set','cond',cond); clarity('set','task',task);`
- 참가자에게 녹화 사실을 미리 알립니다.

---

## 9. 끝났는지 확인하는 법

1. 검사 스크립트가 모두 통과해야 합니다 (저장소 루트에서):
   ```
   node select_seat/check-seat-flow.cjs
   node select_seat/check-adjacent.cjs
   node select_seat/check-zones.cjs
   node select_seat/check-big.cjs
   ```
   이 스크립트는 네 버전의 `interactions.js`, `app.css`, `mobile.css` 등이 서로 같은지도 봅니다.
2. 로컬 실행: 저장소 루트에서 `python -m http.server 8000 --directory docs` 후 `http://localhost:8000/select_seat/` 접속. 휴대폰 크기(개발자 도구 모바일 보기)로 확인.
3. 직접 해 볼 것:
   - 쿼리 없이 열면 지금과 똑같이 동작한다.
   - `A/?task=T1&pid=test`: 9, 10번 세로줄이 F행만 빼고 회색이고, 미니맵에서도 회색이다.
   - F8을 고르고 결제하기 → "좌석이 틀렸습니다" 창, 화면 유지, 오답 제출 1.
   - F9를 누르면 F10까지 같이 선택되고, 결제하기 → 다음 단계로 이동, 시트 `summary` 탭에 한 줄이 추가된다.
4. 고친 JS/CSS의 `?v=` 숫자를 올렸는지 확인합니다.

## 10. 아직 정해지지 않은 것 (구현 전에 팀에 물어볼 것)

- 참가자 배정: A나 B 하나만 / 둘 다 (전체 설문의 "어느 화면이 더 편했나요?" 문항이 여기에 달림)
- T2의 인원, 정답 좌석, 예매 현황
- T2에서 미니맵을 언제, 얼마나 띄워 둘지
- 과제 중 새로고침·인원 변경 버튼을 막을지
- 설문을 구글 폼으로 할지 사이트 안에 넣을지
- 구글 시트 웹 앱 URL, Clarity 프로젝트 ID

---

## 11. Vercel 배포 (사용자에게 안내할 내용)

Vercel 화면에서 누르는 작업은 AI가 대신할 수 없습니다. 아래 순서를 사용자에게 그대로 안내하세요.

### 처음 한 번 설정

1. https://vercel.com 에 들어가 **Continue with GitHub**으로 가입합니다.
   - 이 저장소(`ndog-bcat/megabox_a-b`)에 접근 권한이 있는 GitHub 계정이어야 합니다. 권한이 없으면 저장소 주인이 직접 연결하거나, 주인에게 협업자로 추가해 달라고 합니다.
2. 대시보드에서 **Add New… → Project**를 누릅니다.
3. **Import Git Repository**에서 `megabox_a-b` 옆의 **Import**를 누릅니다. 목록에 없으면 **Adjust GitHub App Permissions**에서 이 저장소 접근을 허용합니다.
4. **Configure Project** 화면에서:
   - **Framework Preset**: `Other`
   - **Root Directory**: **Edit**을 눌러 `docs` 선택 (가장 중요. 이걸 안 하면 페이지가 안 보임)
   - **Build and Output Settings**: 건드리지 않음 (빌드 명령 없음)
   - **Environment Variables**: 없음
5. **Deploy**를 누릅니다. 1분 안에 끝나고 `https://<프로젝트이름>.vercel.app` 주소가 나옵니다.
6. 실험 첫 화면은 `https://<프로젝트이름>.vercel.app/select_seat/` 입니다.

### 그다음부터

- main 브랜치에 푸시하면 Vercel이 자동으로 다시 배포합니다. 따로 누를 것은 없습니다.
- 다른 브랜치에 푸시하면 **미리보기 주소**가 따로 생깁니다. 참가자에게는 main(Production) 주소만 주세요.
- 주소 이름은 **Settings → Domains**에서 바꿀 수 있습니다. `.dev` 같은 자기 도메인은 따로 사야 합니다.

### 배포 후 확인

- `/select_seat/A` (끝에 `/` 없이) 로 들어가도 `/select_seat/A/`로 바뀌고 좌석 화면이 정상으로 보이는지. 깨지면 `docs/vercel.json`이 배포됐는지, Root Directory가 `docs`인지 확인합니다.
- 휴대폰에서 좌석 선택, 미니맵, 결제하기가 GitHub Pages 주소와 똑같이 동작하는지.

### 기록·녹화와의 관계

- 구글 시트(7장)는 주소와 상관없이 그대로 동작합니다. Apps Script 웹 앱 URL만 `experiment.js`에 넣으면 됩니다.
- Clarity(8장)도 그대로 동작합니다. Clarity 프로젝트의 사이트 주소는 Vercel 주소로 등록하면 됩니다.
- Vercel 무료(Hobby) 요금제로 충분합니다. 서버 기능(`api/` 폴더)을 따로 쓸 필요는 없습니다. 쓰려면 별도 데이터베이스가 필요해서 구글 시트보다 번거롭습니다.
