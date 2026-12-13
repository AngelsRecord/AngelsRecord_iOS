# A'Cast Web

iOS 앱(A'Cast)을 옮긴 모바일 웹앱입니다. 오디오는 **Cloudflare R2**, 웹페이지는 **Cloudflare Pages**에 올려 무료로 운영합니다.

- React 19 + TypeScript + Vite, 외부 런타임 의존성 없음
- 원본 앱 화면 그대로: 그라데이션 헤더 · 최신 에피소드 버튼 · 에피소드 목록 · 미니 플레이어 · 전체 화면 플레이어(재생 목록, 배속 메뉴)
- 이어듣기(에피소드별 위치 저장), 다음 회차 자동 재생, 마지막 에피소드 복원
- 잠금화면 / 제어센터 / 이어폰 버튼 제어 (Media Session API), Safari에서 AirPlay
- 아래로 쓸어서 플레이어 닫기, 다크 모드, 홈 화면에 추가(PWA)
- PC(창 너비 1024px 이상): 왼쪽 쇼 정보 고정 + 오른쪽 에피소드 목록, 하단 재생 바(탐색·배속·볼륨·AirPlay), 오른쪽 재생 목록 패널.
  재생 바의 커버를 누르면 큰 플레이어가 카드로 열립니다.
- 단축키: `Space` 재생/정지 · `←` 15초 뒤로 · `→` 30초 앞으로 · `Esc` 닫기

```
web/
├─ public/
│  ├─ episodes.json        에피소드 목록 (scripts/make_episodes.py가 생성)
│  ├─ cover.jpg            앱 커버 아트
│  ├─ manifest.webmanifest / 아이콘
│  └─ _headers             Pages 캐시 설정
├─ scripts/
│  ├─ upload.sh            오디오 원본 → R2 업로드 (rclone, 재인코딩 없음)
│  ├─ make_episodes.py     업로드한 파일로 episodes.json 생성
│  └─ rclone.conf.example
└─ src/
   ├─ hooks/usePlayer.ts   AudioPlayerManager + PlayQueueManager 역할
   └─ components/          Home, MiniPlayer, FullPlayer, DesktopBar, QueuePanel, RateMenu, Slider, Marquee, Icons
```

## 로컬 실행

```bash
cd web
npm install
npm run dev        # http://localhost:5173
```

## 1. R2 준비 (Cloudflare 대시보드)

1. **R2 Object Storage → Create bucket** → 이름 `podcast`
   - R2를 처음 켤 때 결제수단 등록을 요구할 수 있어요. 저장 10GB 이하는 무료입니다.
2. 버킷 **Settings → Public Development URL (r2.dev) → Allow** → `https://pub-xxxx.r2.dev` 메모
   (도메인이 있으면 Custom Domain을 붙이는 게 더 좋아요)
3. **Manage API tokens → Create API token** → 권한 *Object Read & Write*, 대상 `podcast` 버킷
4. `scripts/rclone.conf.example`을 `~/.config/rclone/rclone.conf`에 붙이고 값 채우기
   → `rclone lsd r2:`에 `podcast`가 보이면 준비 완료

## 2. 오디오 업로드 + 목록 만들기

```bash
brew install rclone ffmpeg     # ffprobe로 길이를 읽습니다

cd web
./scripts/upload.sh ~/Desktop/acast-raw podcast
npm run episodes -- ~/Desktop/acast-raw https://pub-xxxx.r2.dev/episodes
```

`public/episodes.json`을 열어서 각 에피소드의 `title` / `description` / `date`(YYYY-MM-DD)를 채워 주세요.
예전 앱은 이 정보를 Firestore에서 받아왔기 때문에 파일에는 들어 있지 않아요.
날짜가 전부 채워지면 날짜순으로, 아니면 파일 이름 순서대로 회차가 정렬됩니다.
스크립트를 다시 돌려도 직접 고친 내용은 유지돼요.

## 3. Cloudflare Pages 배포

**Workers & Pages → Create → Pages → Connect to Git** → 이 레포 선택

| 항목 | 값 |
| --- | --- |
| Production branch | `develop` (또는 머지할 브랜치) |
| Root directory | `web` |
| Build command | `npm run build` |
| Build output directory | `dist` |

이후 `episodes.json`을 고쳐서 push하면 자동으로 다시 배포됩니다.
Git 연결 없이 올리려면 `npm run build && npx wrangler pages deploy dist --project-name acast`.

## 비용

에피소드 원본 합계 약 5~6GB → R2 무료 저장 10GB 이내, 다운로드(egress)는 R2에서 항상 무료라 청취자가 늘어도 0원입니다.
