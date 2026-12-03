# 좌석 선택 UI — select_seat

이 폴더가 좌석 선택 과제의 소스입니다. 다른 과제는 저장소 루트에 별도 폴더로 추가할 수 있습니다.

- [A 기준 버전](https://ndog-bcat.github.io/megabox_a-b/select_seat/A/)
- [B 수정용 버전](https://ndog-bcat.github.io/megabox_a-b/select_seat/B/)
- [구현 범위·인수인계](AGENT_HANDOFF.md)

수정할 파일은 A/, B/입니다. `python sync-site.py`를 실행하면 배포 파일이 저장소 루트의 docs/select_seat/에 반영됩니다. 다른 프로젝트의 배포 폴더는 건드리지 않습니다.

이 폴더에서 `node check-seat-flow.cjs`로 동작 검사합니다. 오래된 check-ui.cjs는 사용하지 않습니다.

저장소 루트에서 `python -m http.server 8000 --directory docs` 실행 후 `/select_seat/`로 접속할 수 있습니다.
