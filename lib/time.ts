// helpers/time.ts
import dayjs, { WIB_TZ } from "@/lib/dayjs";

// ❗ Set ini sesuai isi kolom DATETIME kamu:
// true  = nilai di DB tersimpan sebagai UTC pada kolom DATETIME (gejala “jam 12 siang”)
// false = nilai di DB tersimpan sebagai WIB apa adanya
const DB_IS_UTC_DATETIME = true;            
const DB_SHIFT_HOURS = DB_IS_UTC_DATETIME ? -7 : 0; // kirim WIB→UTC: -7 jam

export function getCurrentWibWindowForDB(nowInput?: number | Date) {
  const nowWIB = dayjs(nowInput ?? Date.now(), WIB_TZ);

  // start = 07:00 WIB untuk hari ini jika >=07:00; kalau belum, pakai 07:00 WIB kemarin
  const startWIB = (nowWIB.hour() < 9
    ? nowWIB.subtract(1, "day")
    : nowWIB
  ).hour(9).minute(0).second(0).millisecond(0);

  const endWIB = startWIB.add(1, "day"); // half-open [start, end)
  const endForServerTime = startWIB.add(2, "day"); /// + 2 hari untuk batas server time

  const toDB = (d: any) => d.add(DB_SHIFT_HOURS, "hour"); // -7h jika DB UTC-DATETIME
  return {
    startStr: toDB(startWIB).format("YYYY-MM-DD HH:mm:ss"),
    endStr:   toDB(endWIB).format("YYYY-MM-DD HH:mm:ss"),
    endForServerTime: toDB(endForServerTime).format("YYYY-MM-DD HH:mm:ss"),
    debug: {
      startWIB: startWIB.format("YYYY-MM-DD HH:mm:ss"),
      endWIB:   endWIB.format("YYYY-MM-DD HH:mm:ss"),
      startDB:  toDB(startWIB).format("YYYY-MM-DD HH:mm:ss"),
      endDB:    toDB(endWIB).format("YYYY-MM-DD HH:mm:ss"),
    }
  };
}
