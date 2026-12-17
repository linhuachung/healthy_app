#!/usr/bin/env bash
# Tạo file sao lưu 1 bữa + 1 buổi tập trong thư mục Download của máy cho restore-english.yaml.
export MSYS_NO_PATHCONV=1
adb="${ADB:-D:/dev/android-sdk/platform-tools/adb.exe} -s ${1:-emulator-5554}"
tmp=$(mktemp)
printf '%s' '{"app":"gymfood","version":1,"meals":[{"id":"m1","createdAt":1765000000000,"dishes":[{"id":"d1","name":"Com","method":"nấu","grams":200,"kcal":260,"protein":5,"carbs":57,"fat":1,"ingredients":[],"unsure":false}]}],"training":{"days":3,"place":"gym","swaps":{},"cardio":[],"sessions":[{"id":"s1","startedAt":1765000000000,"finishedAt":1765003600000,"dayId":"full_a","exercises":[{"id":"back_squat","planned":3,"sets":[{"kg":40,"reps":10}]}]}]},"body":[]}' > "$tmp"
$adb push "$(cygpath -m "$tmp")" /sdcard/Download/gymfood-qe.json > /dev/null
$adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/gymfood-qe.json > /dev/null
rm -f "$tmp"
