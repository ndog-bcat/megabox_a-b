# 좌석 선택 UI — select_seat

이 폴더에는 좌석 선택 과제의 문서와 검사 스크립트만 있습니다. 페이지 파일은 저장소 루트의 `docs/select_seat/`(A, B, A_big, B_big, index.html) 한 곳에만 있고, 그 파일을 직접 고칩니다. 빌드·캡처 도구와 원본 캡처(build-big.py, capture-big.cjs, big-reference/, sync-site.py)는 2026-12-08에 지웠습니다. 필요하면 커밋 `9fe9a2b`에서 되살릴 수 있습니다(예: `git checkout 9fe9a2b -- select_seat/big-reference`). figma/는 커밋 `2b59002`에 있습니다.

- [A 기준 버전](https://ndog-bcat.github.io/megabox_a-b/select_seat/A/)
- [B 수정용 버전](https://ndog-bcat.github.io/megabox_a-b/select_seat/B/)
- [구현 범위·인수인계](AGENT_HANDOFF.md)
- [A/B 실험 구현 가이드 (AI 작업 지시용)](EXPERIMENT_AI_GUIDE.md)

수정할 파일은 docs/select_seat/의 A/, B/, A_big/, B_big/입니다. JS/CSS를 고치면 각 index.html의 `?v=` 번호를 올려 캐시를 갱신하세요.

이 폴더 또는 저장소 루트에서 `node select_seat/check-seat-flow.cjs`, `node check-adjacent.cjs`, `node check-zones.cjs`, `node check-big.cjs`로 동작 검사합니다.

저장소 루트에서 `python -m http.server 8000 --directory docs` 실행 후 `/select_seat/`로 접속할 수 있습니다.
### 큰 관 버전

- `A_big/`: 큰 관 원본 배치 및 움직이는 전체뷰 위치 틀
- `B_big/`: 같은 큰 관에 B의 4×4칸 구역색 적용

듄: 파트 3 · 상암월드컵경기장 DOLBY VISION+ATMOS · 12.18(금) 13:40. USB로 연결한 원본의 좌석 342개와 출입구 3개, 예약된 좌석 및 전체뷰 치수를 반영했습니다. 전체뷰 218.6×150.6px, 위치 틀 81.44×67.8px입니다. 기존 A/B는 유지합니다. 이미지와 폰트는 원본 외부 주소를 사용합니다. 금액과 인원변경은 기존 과제용 시뮬레이션이며 실제 예매에 연결되지 않습니다.

#### 2026-12-06 회의 피드백 반영 (대형관만)

- A_big/B_big: 앱에 없는 우측 상단 새로고침 버튼 숨김, 예매 좌석의 듄 이벤트 이미지 제거(소형관과 같은 회색)
- B_big: 미니맵 구역 격자선 제거, 좌석 번호 회색 하나로 통일, 통로는 색 없이 원래 배경
- B_big 주소 옵션으로 비교: `?cols=all`(기본 바둑판) / `?cols=mid`(가운데 1열, 앞뒤 한 색) / `?cols=mid3`(정중앙 좌석 세로 3줄, `?cols=lines1`~`lines9`로 줄 수 조절) / `?cols=3-5`, `?cols=2,4`(구역 열 직접 지정, 1부터). `&label=999`로 좌석 번호 회색 조절(# 없이 hex, 기본 999).
- B_big/zones.js, zones.css는 이제 B와 다른 대형관 전용 파일입니다.

로컬 검사: `node select_seat/check-big.cjs` (검사 스크립트는 docs/select_seat/를 읽습니다). 커밋·push·배포 확인은 사용자가 직접 진행합니다.

