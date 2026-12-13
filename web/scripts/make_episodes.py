#!/usr/bin/env python3
"""오디오 폴더(원본 그대로)를 읽어 site/episodes.json 생성.

사용법:
  python3 scripts/make_episodes.py ./raw https://pub-xxxx.r2.dev/episodes

- 결과는 web/public/episodes.json 에 저장됩니다.
- 이미 episodes.json이 있으면 직접 고친 title / description / date는 유지하고
  새 파일만 추가합니다. 그러니 제목·설명은 JSON에서 손으로 고쳐도 됩니다.
- 길이(duration)와 크기는 ffprobe로 읽습니다.
"""
import json
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

OUT_JSON = Path(__file__).resolve().parent.parent / "public" / "episodes.json"
DEFAULT_SHOW = {
    "title": "전지적 씨팝 시점: 전팝시",
    "author": "엔젤스",
    "description": "친구랑 수다 떠는 듯 편안하게, 때론 진지하게.\n에이캐스트의 모든 에피소드를 여기서 들을 수 있어요.",
    "cover": "/cover.jpg",
}
AUDIO_EXT = {".mp3", ".m4a", ".aac", ".wav", ".flac", ".ogg", ".opus"}


def probe(path: Path) -> tuple[float, str | None]:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration:format_tags=title",
         "-of", "json", str(path)],
        capture_output=True, text=True, check=True,
    )
    fmt = json.loads(r.stdout).get("format", {})
    return float(fmt.get("duration", 0)), (fmt.get("tags") or {}).get("title")


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    folder, base = Path(sys.argv[1]), sys.argv[2].rstrip("/")

    old = {}
    show = dict(DEFAULT_SHOW)
    if OUT_JSON.exists():
        prev_data = json.loads(OUT_JSON.read_text(encoding="utf-8"))
        for k in DEFAULT_SHOW:
            show[k] = prev_data.get(k, show[k])
        for ep in prev_data.get("episodes", []):
            old[ep["file"]] = ep

    episodes = []
    for mp3 in sorted(p for p in folder.iterdir() if p.suffix.lower() in AUDIO_EXT):
        dur, tag_title = probe(mp3)
        prev = old.get(mp3.name, {})
        episodes.append({
            "file": mp3.name,
            "title": prev.get("title") or tag_title or mp3.stem,
            "description": prev.get("description", ""),
            "date": prev.get("date", ""),
            "duration": round(dur),
            "bytes": mp3.stat().st_size,
            "url": f"{base}/{quote(mp3.name)}",
        })

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(
        json.dumps({**show, "episodes": episodes}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    total = sum(e["bytes"] for e in episodes) / 1e9
    print(f"{len(episodes)}개 에피소드, 총 {total:.2f} GB → {OUT_JSON}")
    if total > 10:
        print("※ R2 무료 저장공간 10GB를 넘습니다. 넘는 분량은 GB당 월 $0.015가 청구돼요.")


if __name__ == "__main__":
    main()
