#!/usr/bin/env bash
# Run from the repo root with the unfixed extension directory as the argument.
# LAB_TARGET=2 FIXTURES=math12,math9 selects lab 2 and allows math9 as a fallback.
set -uo pipefail
adhoc_path=$(realpath "$(dirname "$0")")
run_path=$(realpath "$adhoc_path/..")
[[ -z "${LAB_TARGET:-}" ]] || run_path="$run_path/lab-$LAB_TARGET"
mkdir -p "$run_path"
lab_bin=~/.local/share/chatgpt-lab/bin
lab_owner=rail-slide-160-721843-${LAB_TARGET:-auto}
live_ext=~/snap/chromium/common/butter-rail-slide-721843-${LAB_TARGET:-auto}
[[ -d "${1:-}" ]] || exit 2
mkdir -p "$live_ext" && cp -a "$1/." "$live_ext/" || exit
sanitize() {
  sed -E 's@("composer":)"[^"]*"@\1"<redacted>"@g; s@https?://[^"[:space:]]+@<private-url>@g; s@/home/[^/]+/@~/@g'
}
lab_id=$("$lab_bin/lab-lock" acquire --lab "${LAB_TARGET:-auto}" --owner "$lab_owner" --wait 1800 --perf --needs-fixture math12 2> >(sanitize >> "$run_path/c-lock.log"))
lock_code=$?
printf 'acquire exit=%s lab=%s\n' "$lock_code" "$lab_id" | tee -a "$run_path/c-lock.log"
if [[ $lock_code != 0 ]]; then exit "$lock_code"; fi
export LAB_ID="$lab_id" LAB_OWNER="$lab_owner"

restore() {
  local code
  "$lab_bin/lab-restore" --lab "$LAB_ID" --owner "$LAB_OWNER" 2>&1 | sanitize | tee "$run_path/c-restore.log"
  code=$?
  printf 'restore exit=%s\n' "$code" | tee -a "$run_path/c-restore.log"
  if [[ $code = 0 ]]; then rm -r "$live_ext"; fi
  "$lab_bin/lab-lock" release --lab "$LAB_ID" --owner "$LAB_OWNER" 2>&1 | sanitize | tee -a "$run_path/c-lock.log"
  printf 'release exit=%s\n' "$?" | tee -a "$run_path/c-lock.log"
}
trap restore EXIT

LAB_EXTENSIONS="$live_ext" "$lab_bin/lab" restart-browser 2>&1 | sanitize | tee "$run_path/c-restart-with.log"
restart_code=$?
printf 'restart with Butter exit=%s\n' "$restart_code" | tee -a "$run_path/c-restart-with.log"
if [[ $restart_code = 0 ]]; then
  OUT="$run_path/c-live.json" node "$adhoc_path/live-slide.mjs" 2>&1 | sanitize | tee "$run_path/c-live.log"
  printf 'live harness exit=%s\n' "$?" | tee -a "$run_path/c-live.log"
fi

LAB_EXTENSIONS= "$lab_bin/lab" restart-browser 2>&1 | sanitize | tee "$run_path/c-restart-native.log"
restart_code=$?
printf 'restart without extensions exit=%s\n' "$restart_code" | tee -a "$run_path/c-restart-native.log"
if [[ $restart_code = 0 ]]; then
  NATIVE=1 node "$adhoc_path/live-slide.mjs" 2>&1 | sanitize | tee "$run_path/c-native.log"
  printf 'native harness exit=%s\n' "$?" | tee -a "$run_path/c-native.log"
fi
