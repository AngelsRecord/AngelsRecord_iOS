#!/usr/bin/env bash
# 원본 오디오를 R2 버킷에 업로드 (이미 올라간 같은 파일은 건너뜀)
# 사용법: ./scripts/upload.sh <오디오폴더> [버킷이름]
set -euo pipefail

SRC="${1:?오디오 원본 폴더를 지정하세요}"
BUCKET="${2:-podcast}"
REMOTE="${REMOTE:-r2}"   # rclone.conf의 리모트 이름

command -v rclone >/dev/null || { echo "rclone이 필요합니다 (brew install rclone)"; exit 1; }

rclone copy "$SRC" "$REMOTE:$BUCKET/episodes" \
  --include "*.{mp3,m4a,aac,wav,flac,ogg,opus,MP3,M4A,WAV}" \
  --s3-chunk-size 64M --s3-upload-concurrency 4 \
  --header-upload "Cache-Control: public, max-age=31536000, immutable" \
  --progress

echo "업로드 완료. 버킷 내용:"
rclone size "$REMOTE:$BUCKET"
