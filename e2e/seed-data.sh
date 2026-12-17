#!/usr/bin/env bash
# Xóa dữ liệu app rồi nhét sẵn dữ liệu vào AsyncStorage (bản debug cho phép run-as), để flow không phải bấm từng bước.
#   meals:    3 bữa: 7:30 sáng hôm nay, 14 ngày trước (hiện), 15 ngày trước (ẩn).
#   training: 1 buổi Toàn thân A đã tập từ hôm qua, squat 42,5 kg x 10 (kiểm kg điền sẵn).
# Dùng: e2e/seed-data.sh <emulator-id> meals|training. run-flows.sh tự gọi <flow>.seed.sh (nếu có) trước khi chạy flow.
# Cần PRAGMA user_version=1, nếu không AsyncStorage tưởng DB mới và xóa sạch.
set -eu
export MSYS_NO_PATHCONV=1
dev=${1:-emulator-5554}; what=${2:-meals}
adb="${ADB:-D:/dev/android-sdk/platform-tools/adb.exe} -s $dev"
pkg=com.linhuachung.gymfood
now=$($adb shell date +%s | tr -d '\r')
day=86400
meal() { # id epoch tên kcal
  printf '{"id":"%s","createdAt":%s000,"dishes":[{"id":"%s-d","name":"%s","method":"nấu","grams":200,"kcal":%s,"protein":20,"carbs":30,"fat":10,"ingredients":["x"],"unsure":false}]}' "$1" "$2" "$1" "$3" "$4"
}
case "$what" in
  meals)
    morning=$($adb shell 'date -d "$(date +%F) 07:30:00" +%s' | tr -d '\r')
    key=gymfood.meals.v1
    json="[$(meal seed-today "$morning" "Bữa sáng thử" 300),$(meal seed-14 $((now - 14 * day)) "Bữa cũ 14 ngày" 400),$(meal seed-15 $((now - 15 * day)) "Bữa cũ 15 ngày" 500)]" ;;
  training)
    key=gymfood.training.v1
    start=$((now - day))
    json="{\"days\":3,\"place\":\"gym\",\"swaps\":{},\"cardio\":[],\"sessions\":[{\"id\":\"seed-s1\",\"startedAt\":${start}000,\"finishedAt\":$((start + 3600))000,\"dayId\":\"full_a\",\"exercises\":[{\"id\":\"back_squat\",\"planned\":3,\"sets\":[{\"kg\":42.5,\"reps\":10}]}]}]}" ;;
  *) echo "dùng: seed-data.sh <máy> meals|training" >&2; exit 2 ;;
esac
sql=$(mktemp)
printf "PRAGMA user_version=1;\nCREATE TABLE IF NOT EXISTS catalystLocalStorage (key TEXT PRIMARY KEY, value TEXT NOT NULL);\nINSERT OR REPLACE INTO catalystLocalStorage VALUES ('%s', '%s');\n" "$key" "$json" > "$sql"
$adb shell pm clear $pkg > /dev/null
$adb push "$(cygpath -m "$sql")" /data/local/tmp/gymfood-seed.sql > /dev/null
$adb shell "run-as $pkg sh -c 'mkdir -p databases && sqlite3 databases/RKStorage < /data/local/tmp/gymfood-seed.sql'"
$adb shell rm /data/local/tmp/gymfood-seed.sql
rm -f "$sql"
echo "seeded $what on $dev"
