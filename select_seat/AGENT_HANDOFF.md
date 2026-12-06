# 메가박스 좌석 UI A/B 인수인계 — 현재 구현 범위

## 사용자에게 설명할 내용

**현재 A/B 차이:** A는 원본의 움직이는 전체뷰 위치 틀을 유지합니다. B는 그 틀을 숨기고 빈칸·통로도 포함한 고정 4×4칸 구역색을 좌석판·전체뷰 양쪽에 표시합니다. 구역은 좌석 바탕·색 띠 및 전체뷰 점에도 표시되며, 앞뒤 명도 차이와 경계선도 강화했습니다. 아래의 공통 동작은 양쪽에 적용되지만 시각적 안내 방식은 다릅니다. 현재 관은 20개 구역이며 끝의 남은 행은 잘라 표시합니다. 이전 통로 우선 분할 설명은 최신 규칙으로 대체되었습니다.

메가박스 모바일 웹에서 추출한 210석 배치와 스타일을 바탕으로 A/B를 만들었습니다. 최신 요청의 보라색 쌍 선택, 단일 인원 선택, 전체뷰 마킹, 인원변경 하단 패널과 초기화 시스템창을 양쪽에 동일하게 반영했습니다. 원본 화면의 모든 예외 규칙까지 완전히 복제했다고 설명하면 안 됩니다.

## A/B 및 배포

- A는 기준, B는 향후 수정용. 이번 원본 동작 보완은 **A와 B 모두 동일 적용**하라는 명시적 요청이 있었습니다.
- 저장소: https://github.com/ndog-bcat/megabox_a-b
- Pages: main 브랜치의 /docs. A 주소는 https://ndog-bcat.github.io/megabox_a-b/select_seat/A/ , B는 /select_seat/B/ . 현재 배포 커밋 반영 여부는 응답으로 확인하세요.
- select_seat/의 A/, B/, A_big/, B_big/이 편집 기준입니다. docs/select_seat/는 배포용 사본이므로 직접 고치지 마세요.
- 각 버전은 index.html, interactions.js, app.js, app.css, mobile.css, minimap.css, original.css 7개 실행 파일. B/B_big은 zones.js, zones.css를 추가로 가집니다.
- 실제 로드되는 스크립트는 interactions.js?v=11(현재 기준, JS/CSS 수정 시 index.html의 ?v= 번호를 올리세요). app.js는 같은 내용의 호환 사본. 동시에 로드하지 마세요.
- 수정 후 저장소 루트에서 python select_seat/sync-site.py로 docs/select_seat/(A, B, A_big, B_big, index.html)에 동기화. 커밋/푸시는 사용자가 직접 합니다.
- build-big.py는 A/B와 big-reference/capture.json으로 A_big/B_big을 다시 만듭니다. 실행하면 A_big/B_big에 직접 한 수정은 덮어써집니다.

## 최신 동작

1. 초기 성인 2명. 남은 인원이 2명 이상이면 캡처의 nextord=N/P, 같은 행·그룹·순번 및 실제 인접 좌표로 연속 두 자리를 선택합니다. 통로를 넘거나 예약/비활성 좌석과 짝지어 선택하지 않습니다.
2. 인원이 1명이면 한 자리 선택. 3명 등 홀수 인원도 가능하며 마지막 1명은 단일 선택.
3. 선택된 쌍의 어느 좌석을 다시 누르면 해당 쌍을 취소. 따로 선택한 마지막 단일 좌석은 그 자리만 취소.
4. 정원만큼 선택한 뒤 다른 좌석을 누르면 기존 선택을 유지하고 native alert로 ‘좌석 선택이 완료되었습니다.’ 표시.
5. 선택 색은 원본 G12의 rgb(132, 71, 255). 캡처에 고정으로 남았던 G12의 on 클래스는 실행 시 제거하여 실제 선택에만 색 표시.
6. 전체뷰는 검은 배경·흰 좌석 점. 선택 좌석은 같은 보라색. 위치 사각형도 같은 보라색 테두리. 스크롤/선택 시 보이고 700ms 후 숨김.
7. 인원변경은 하단 패널. 성인·청소년·경로·우대 각각 −/+, 합계 최대 8명. ‘인원변경 완료 (총 N명)’ 표시. 0명은 회색 비활성.
8. 상단 새로고침과 인원 패널 초기화는 같은 native confirm: ‘선택한 좌석이 초기화됩니다. 좌석을 새로고침하시겠습니까?’ 취소 시 그대로 유지. 확인 시 좌석과 모든 인원 0으로 초기화. 추가 알림이나 인원 패널 자동 열기 없음. 현재 화면 유지.
9. 하단 관람 인원/좌석 번호/금액 갱신. 0명 또는 미완료면 결제하기 회색 비활성. 정원 선택 완료면 보라색 활성. 결제하기는 실제 결제 없이 안내만 표시.
10. 55px 헤더와 30px 좌석의 원본 크기는 유지. 100dvh, safe-area 및 실측 하단 높이로 좌석판 영역 조정. 넓은 화면은 최대 480px 폰 폭. 폰의 실제 주소창 높이에 따라 가용 영역 반영.

## 범위 밖 및 차이

- 인접 후보 회색 강조, 한 칸 공석 제한, 모든 상영관/특수 좌석 그룹 예외, 원본 핀치 확대 로직은 미구현/미검증.
- 장애인석은 일괄 비활성. 우대 인원 카운터는 있으나 자격 인증/해당 좌석 허용 흐름 없음.
- 예시 요금: 성인 15,000원(제공 캡처의 2명 30,000원에 맞춤), 청소년 12,000원, 경로/우대 7,000원. 실제 서버 요금표를 연동하지 않았습니다.
- 원본 API/좌석 선점/예매/로그인/결제/실시간 잔여좌석/다른 영화 선택 없음. 한 상영관 캡처 자료만 사용.
- 인원변경 패널은 캡처 구조를 기준으로 새로 작성. 광고 배너는 텍스트/그라데이션 대체물. 모든 화면의 픽셀 일치 검증 아님.
- 일부 원본 CSS 이미지·폰트가 외부 공개 URL을 참조하므로 완전 오프라인 앱은 아님.
- native alert/confirm 제목·테마는 브라우저가 정하므로 실제 배포 도메인이 표시됩니다. m.megabox.co.kr 제목을 사칭하지 않습니다.
- 전체뷰 위치 계산은 추출 원본의 스크롤/3을 사용하고 원본의 조건부 경계 갱신을 적용. 모든 화면 크기에서 원본 위치 산식 동일성 미검증.

## 확보 자료

- 소형관 원본 추출 자료(megabox-reference/, A/reference/, B/reference/)는 이 저장소에 포함되어 있지 않습니다. 대형관 자료는 big-reference/capture.json에 있습니다.
- 원본 인라인 JS는 참고 보관용이며 실행하지 않음. 외부 공통 JS 전체 본문 미수집.
- 배포에는 실행 파일만 포함. raw capture와 SDK를 공개할 필요 없음.

## 검증

- node --check A/interactions.js, B/interactions.js 통과.
- node check-seat-flow.cjs: A/B 210석, 쌍/단일/홀수 선택, 기존 선택 유지 경고, 확인/취소 초기화, 0명 비활성, 네 인원 카운터, 미니맵 마킹·스크롤 및 A/B 파일 동일성 통과. 모의 DOM 검사입니다.
- in-app browser 360×740 실제 렌더링 확인: G12 클릭→G11/G12 동시 선택, computed color rgb(132,71,255), 미니맵 2개 마킹, 다른 좌석 클릭 시 alert, 인원변경 패널 표시.
- 이전 실제 브라우저 검사에서 초기화 후 0명·버튼 비활성 확인. 최신 수정은 추가 인원 안내 alert와 자동 패널 열기를 제거했고 회귀 검사에서 확인.
- node check-adjacent.cjs(인접 쌍 규칙), node check-zones.cjs(B 4×4 구역), node check-big.cjs(대형관)도 함께 실행합니다.
- 실제 갤럭시 터치 및 최종 화면 비율은 사용자 기기 확인이 남아 있습니다. 전 상호작용 완전 복제라고 설명하지 마세요.

## 로컬 서버

프로젝트 루트에서 python -m http.server 8000 --bind 0.0.0.0 --directory docs 실행.
노트북 http://localhost:8000/ , 같은 Wi-Fi 폰은 실제 노트북 Wi-Fi IPv4:8000 접속.
USB reverse는 승인 거절되어 설정하지 않았습니다. Pages는 USB나 노트북 서버 없이 이용 가능합니다.

## ミニマップ / 미니맵 원본 이동 복원

- 최신 수정: 틀을 viewport 높이/3으로 늘리던 코드를 제거. 캡처 당시 원본의 62.4×57.6px를 유지.
- 원본 생성식: 내부 miniWidth = seatAreaWidth/5 + margin, 틀 width=miniWidth/2.5. 현재 내부는156×115.2px, 바깥171×130.2px. 현재 상영관은 틀 height=115.2/2=57.6px.
- 낮은 상영관의 원본 분기에는 tempHeight/2+10이라는 별도 식이 있음. 이 페이지는 현재 상영관 1개 캡처만 사용.
- 이동 x=scrollLeft/3,y=scrollTop/3. 각 축이 (바깥 미니맵 크기−틀 크기) 이하인 경우에만 위치 갱신. 초과하면 마지막 위치 유지. 별도 easing/transition/속도계수 없음.
- CSS width/height 값을 그대로 사용. border가 포함된 offsetWidth를 써서 경계를 달리 계산하지 않음. 숨김 상태의 clientWidth=0에도 영향받지 않음.
- 700ms 후 숨김 및 선택 좌석 보라색 마킹은 유지.
- 원본 참고: A/reference/minimap-source.js(저장소에 미포함). 화면 확대율에 맞춰 새로 설계한 정확한 viewport 축척 사각형이 아니라 원본 사이트 산식을 재현한 것.

최신 초기화 동작: confirm 확인 후 좌석/인원만 0으로 초기화. 안내 alert 없음. 메인 화면이면 메인 유지, 인원 패널 안이면 패널 유지. 취소는 전체 상태 보존.

## 인원변경 패널 비율 보정

원본 seatSelectPop CSS 수치 적용. Spoqa Han Sans Neo 및 자간 -0.5px 복원. 제목16px/24px 한 줄 ellipsis, 설명12px/18px, 행32px+행간12px, 인원 요약54px, 카운터 폭82px, 완료버튼54px/16px, 패널 모서리20px. 원본에 없는 닫기 X는 숨기고 브라우저 뒤로/ESC로 닫기 가능. 원본 액션색 rgb(102,14,216) 적용. 선택 좌석 및 미니맵은 요청한 rgb(132,71,255) 유지. 기본 폰 화면에서 패널 목표 높이 약420px(실제 safe-area·폰트 로딩에 따라 차이). 장식 광고는 여전히 대체물.

Zero-person seat click: native alert only; no automatic people sheet. Reset itself has only confirmation and clears state; no additional alert.

## Single remaining seat rule
When total people minus selected seats equals 1, all unselected odd seat numbers are disabled with #aaa fill and no white frame. Applies to initial one-person booking and the last seat of odd totals. Already selected seats remain enabled for cancellation. Cancelling a pair restores the rule based on remaining count. Permanent sold/accessible restrictions are preserved. Tested for total=1 and total=3, blocked click, pair cancellation and single cancellation.

## Decrease people with selected seats
Any minus click for a nonzero category while seats are selected uses the supplied native confirmation. Cancel preserves all state. Confirm clears selected seats, minimap marks, committed people and draft people to zero and keeps the same sheet open; apply/reset controls become disabled. No extra alert. Without any selected seat, minus reduces that category directly without confirmation. Regression covers three selected seats, cancel/confirm, and no-selection direct decrease.

## Collapsed footer proportions
Original 244px target height (safe area extra as needed): heading 78px, people/price row 54px, banner30px, gap20px, payment54px, bottom8px. Title16px/24px one line, subtitle12px/18px; source font and letter spacing retained. Radius20px. Selected-seat names remain aria-live but visually hidden so selection does not add an extra row or alter sheet height. Applies to both A/B. Decorative banner is still a replacement, not the original ad image.

## Repository organization
All seat source files now live under select_seat/. Run node check-seat-flow.cjs from that folder. Run python select_seat/sync-site.py from the repository root to publish only this experiment to docs/select_seat/. Root docs/index.html is the multi-project hub. Public seat links use /megabox_a-b/select_seat/A/ and /select_seat/B/. Legacy /A/ and /B/ redirect to the new locations. Root GitHub Pages source remains main /docs. Other project folders may be added alongside select_seat/.

## B fixed zone experiment (zone partition superseded by "Latest B grid change" below)
A remains unchanged. B adds only zones.css/zones.js. Its moving rectangle is hidden. Seat position, size, selection rules and minimap show/hide timing are shared with A. Zones split at persistent physical aisle gaps (coordinate gap > 1.5 times seat pitch), then balance groups around 4 columns/rows instead of forcing exactly 16 seats or a thin leftover zone. Current layout: 5 column groups by 4 row groups, 20 zones. Muted cyan, blue, olive, orange and rose hues vary in lightness by row. Exact same zone membership/color maps to mini seats by seatuniqno, with independently measured coordinates; no moving viewport synchronization. Zone overlays are behind seats/dots, pointer-events:none, aria-hidden, and do not add controls. Original selected purple and disabled gray remain untouched.

## B seat-level zone color reinforcement
Available seats now have a muted zone-colored fill and a 4px matching top strip. Strip does not cover seat labels or borders. Selected purple seats suppress the tint/strip, and reserved/disabled states keep gray and no strip. Miniature available dots use the exact same accent token as the main seat strip. A MutationObserver mirrors main-seat availability (including odd-seat blocking for a single remaining person) onto mini dots. No input or selection behavior is added. Background zones remain as secondary cues. A unchanged.

## Minimap transparency and deployment verification preference
Both A/B use original background rgba(0,0,0,.9); do not set opacity on the whole minimap because dots, selection marks and guide must stay opaque. B zone colors remain. User requests code checks and GitHub push only, then hands off live Pages propagation verification to the user; do not wait/poll or browser-check public deployment unless asked again.

## Latest B grid change (supersedes aisle-based partition)
User confirmed regular 4x4 physical cells, including aisle/empty cells, instead of 16x16. All zones use four coordinate pitches; final row clips to the actual last row. Current map has 20 columns by 13 rows including gaps => 5x4 zones. Empty zones remain for stable grid boundaries. Main and mini zone rectangles share one coordinate system transformed via matching seat centers, not seat bounding boxes. Row lightness spread increased and horizontal boundaries reinforced to make front/back grouping visible. A unchanged.

## Latest B: two-state checkerboard
Regular 4x4 physical-cell boundaries remain. (row+column)%2 alternates colored and nearly colorless zones in both axes. Colored tiles retain the column hue, muted seat fill and bright top strip; quiet tiles use original #4c4c4c seat fill, no strip, almost transparent neutral background and neutral #ddd mini dots. The color tile strip exactly matches its miniature dot color. No front/back brightness ramp remains. Selected purple and unavailable gray take precedence. A unchanged. Deploy propagation check is delegated to user.

## B zone label color
zonePalette in B/zones.js now has label in each branch. Colored=oklch(0.95 0.025 hue), quiet=oklch(0.80 0.015 hue). First value changes brightness, second changes chroma. Applied only to enabled, unselected .num elements by B/zones.css, so selection purple/white and unavailable gray/white remain. Existing user-edited palette values preserved.

## Latest shared adjacent-seat selection
Pair from the leftmost seat of each contiguous available block, not numeric odd/even parity. A block starting even pairs even/odd; a block starting odd pairs odd/even. Sold/selected seats and physical aisles split blocks; the temporary last-person disabled mask does not. At an unpaired right edge, try the left physical neighbor (same row, one 34px pitch). Never jump an aisle or unavailable/selected seat. If neither neighbor is free, select only the clicked seat and let the user continue filling remaining people. Rightmost odd can pair left with even. Single-remaining odd-number mask exempts isolated seats so a lone odd seat remains selectable. Selecting/cancelling a batch preserves independent previous batches. check-adjacent.cjs covers these cases for both A/B. No B palette changes.

Cancellation uses the exact batch created by the original click. With five selected people, cancelling a two-seat batch removes only those two; cancelling an isolated single removes only that single. Tests cover both variants, both members of even-start pairs, odd-start pairs, and five-person independent batch cancellation.

## Large hall variants (USB original captured 2026-12-03)
A_big and B_big are independent folders; original A/B remain unchanged. Source: the user's connected Android Chrome Megabox seat tab. Display metadata: 듄: 파트 3; 상암월드컵경기장 DOLBY VISION+ATMOS; 12.18(금) 13:40. 342 seat buttons and matching miniature dots, A–O rows, 78 captured sold seats, 4 accessible seats, and 3 original exit icons/positions. Main area 1002×608px. Preserve original seat IDs, coordinates, aisles, reservation appearance and source advertisement artwork. CSS/image/font links use original external hosts, so images require network access.

Original large minimap is 218.6×150.6px, inner area 203.6×135.6px, viewport guide 81.44×67.8px. These differ from the small hall; do not overwrite with the small hall constants. Existing interaction code reads the captured inline sizes. A_big shows the original moving guide and B_big hides it. B_big reuses the user's current B palette and 4×4 physical-cell checkerboard, yielding 28 zones. No zoom controls or additional functions added. Selection/reset/payment simulation and bottom-sheet proportions remain the established A/B behavior; initial people stay 2 for consistency (source screenshot was adult5), and prices remain examples. Actual booking/payment is not connected. People sheet retains the existing four categories rather than claiming to reproduce every original hall-specific fare option.

`big-reference/capture.json` is a sanitized read-only reference: no original scripts/hidden inputs/event handlers, only layout/CSS and original minimap algorithm excerpts. `build-big.py` generates the large variants from this capture and current A/B files; `check-big.cjs` checks original coordinates/metadata, 342 dots, independent five-person cancellation, reset and large minimap dimensions. `sync-site.py` also copies A_big/B_big to docs/select_seat/. Run checks from select_seat; do not run git commit/push or verify deployed Pages for the user. User explicitly handles commit/push/deployment checks themselves.

## Team feedback 2026-12-06 (large hall only)
Applied to A_big/B_big only; small A/B unchanged.
- Web-only top-right refresh (#reset) is hidden with visibility:hidden (interactions.js still binds it, so the element stays). The app being tested has no such button. People-sheet reset unchanged.
- Dune event `--seat-bg` artwork removed from all seat buttons. Sold seats now render exactly like the small hall (captured `button[disabled]` gray rgb(204,204,204), number hidden). Selected seats were always the same purple in both halls.
- B_big minimap: zone rectangles keep their fill but have no border. Seat view keeps borders.
- B_big seat numbers: every enabled, unselected seat uses one gray, `--zone-label-gray` (default #999). Selected white and disabled states untouched.
- B_big aisles: zone fills are drawn per aisle-separated segment (gap > 1.5 pitch), so aisle cells keep the original background. Large hall aisles are at x=238 and x=714; 28 zones become 32 rectangles.
- URL options (B_big only): `?cols=all` default checkerboard; `mid` = middle zone column (4th of 7), `mid3` = the three seat lines nearest the hall center (x=442/476/510) as one strip, `linesN` = N center seat lines, or explicit 1-based `3-5` / `2,4`. In column mode the chosen columns are one colored tone front to back (user chose no row alternation); other columns render with the original seat look and plain mini dots. `?label=hex` overrides the number gray.
- B_big/zones.js and zones.css now diverge from B; build-big.py no longer overwrites them and also strips `--seat-bg` and hides #reset. check-big.cjs covers all of the above.
- Python is not installed on the user's PC (only the Store alias); sync was done with a file copy. Item 7 (Figma) was not pursued; URL options replace it for live comparison.
- Follow-up same day: user corrected `mid3` to mean three seat lines (줄), not three 4-seat zone blocks. Center = midpoint of min/max seat x, not the zone grid's 4th column (that column starts at x=476 and is not centered).
