// /lib/postplay.ts
import db from "@/utils/db";

export async function getPostplayData(shortcode: string, userAgent?: string) {
  if (!shortcode) throw new Error("Shortcode kosong");

  // Ambil data dari DB
  const [rows]: any = await db.execute(
    "SELECT * FROM postplay_redirect WHERE shortcode = ?",
    [shortcode]
  );

  if (!rows || rows.length === 0) {
    return null;
  }

  const data = rows[0];

  if (!data.url) {
    throw new Error("Data shortlink tidak memiliki URL");
  }

  // Update hits dan useragent
  await db.execute(
    `UPDATE postplay_redirect
     SET hits = hits + 1,
         useragent = ?
     WHERE shortcode = ?`,
    [userAgent || "", shortcode]
  );

  return {
    url: data.url,
    title: data.title || "",
    img: data.img || "",
    descr: data.descr || "",
  };
}