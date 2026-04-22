import type { NextApiRequest, NextApiResponse } from "next";
import db from "@/utils/db";
import bcrypt from "bcryptjs";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  if (req.method === "POST") {

    const { password } = req.body;

    if (!password) return res.status(400).json({ message: "Missing query" });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        // input smartlink url
        await db.execute(
          "UPDATE realtime_access SET password = ? WHERE role = 'uwong'",
          [hashedPassword]
        );

      return res.status(200).json({ 
        message: `password generate berhasil diubah!`,
       });

    } catch (error) {
      return res.status(500).json({ message: "Gagal ubah password realtime" });
    }
  }

  return res.status(405).end(); // Method Not Allowed
}