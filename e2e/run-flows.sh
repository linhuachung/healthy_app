#!/usr/bin/env bash
# Chạy các flow Maestro trong một thư mục trên một emulator, mỗi flow thử tối đa 3 lần nếu rớt (Maestro trên Windows hay mất kết nối).
# Dùng: e2e/run-flows.sh <emulator-id> <cổng driver> <thư mục hoặc file flow>...   vd. e2e/run-flows.sh emulator-5554 7001 e2e/flows/meal
# Cần: emulator đã mở, app đã cài, máy chủ giả đang chạy (node e2e/mock-server.mjs). Xem docs/TESTING.md.
set -u
device=$1; port=$2; shift 2
export JAVA_HOME="${JAVA_HOME:-D:\\dev\\jdk\\jdk-17.0.21.1+2}" JAVA_TOOL_OPTIONS=-Dfile.encoding=UTF-8 MSYS_NO_PATHCONV=1
maestro="${MAESTRO:-D:/dev/maestro/maestro/bin/maestro.bat}"
adb="${ADB:-D:/dev/android-sdk/platform-tools/adb.exe}"
# Mỗi lần chạy flow Maestro để lại bản sao APK trong thư mục tạm (đã từng đầy ổ C:): đưa sang thư mục riêng rồi dọn khi xong.
tmp="${E2E_TMP:-D:\\dev\\tmp}/e2e-$port"
mkdir -p "$tmp" && export TMP="$tmp" TEMP="$tmp"
trap 'rm -f "$tmp"/*.apk' EXIT
logs="${LOGS:-$(mktemp -d)}"
echo "log: $logs" >&2
fail=0
for dir in "$@"; do
  # Đối số có thể là thư mục hoặc một file flow.
  if [ -f "$dir" ]; then flows=("$dir"); else flows=("$dir"/*.yaml); fi
  for flow in "${flows[@]}"; do
    case "$(basename "$flow")" in setup.yaml|pick-photo.yaml|one-set.yaml) continue ;; esac
    # Flow có file <tên>.seed.sh cùng thư mục thì chạy nó trước để nhét sẵn dữ liệu (xem e2e/seed-data.sh).
    seed="${flow%.yaml}.seed.sh"
    seedrun() { [ ! -f "$seed" ] || bash "$seed" "$device" > /dev/null 2>&1; }
    # Lần rớt do adb mất kết nối (log có "device offline" / "not found") không tính vào 3 lần thử, tối đa thêm 10 lần.
    ok=""; attempt=0; dropped=0
    while [ "$attempt" -lt 3 ]; do
      "$adb" -s "$device" wait-for-device; sleep 3
      seedrun
      log="$logs/$(basename "${flow%.yaml}")"; rm -rf "$log"
      if "$maestro" --device "$device" --driver-host-port "$port" test --debug-output "$(cygpath -m "$log" 2>/dev/null || echo "$log")" --flatten-debug-output "$flow" > /dev/null 2>&1; then ok=$((attempt + 1)); break; fi
      if [ "$dropped" -lt 10 ] && grep -rqE "device offline|device '$device' not found" "$log" 2>/dev/null; then dropped=$((dropped + 1)); else attempt=$((attempt + 1)); fi
    done
    note=""; [ "$dropped" = 0 ] || note=" [adb rớt $dropped lần]"
    if [ "$ok" = 1 ]; then echo "PASS  $flow$note"
    elif [ -n "$ok" ]; then echo "PASS  $flow (lần $ok)$note"
    else echo "FAIL  $flow$note"; fail=1; fi
  done
done
exit $fail
