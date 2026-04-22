// pages/api/login.admin.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { sign } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db from "@/utils/db";

const JWT_SECRET = process.env.JWT_SECRET!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: "Username dan password diperlukan" });
  
  try {
    const [rows] = await db.execute(
      `SELECT username, password, role FROM users WHERE role = 'ketua' AND username = ? LIMIT 1`,
      [username]
    );

    const user = (rows as import("mysql2").RowDataPacket[])[0];
    if (!user) return res.status(401).json({ message: "Username atau password salah" });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ message: "Username atau password salah" });

    const token = sign({ username: user.username, role: user.role }, JWT_SECRET, {
      expiresIn: "5m",
    });

    const isProd = process.env.NODE_ENV === "production";
    res.setHeader("Set-Cookie", `token=${token}; HttpOnly; Path=/; Max-Age=3600; SameSite=Strict; ${isProd ? "Secure" : ""}`);

    res.status(200).json({ ok: true, message: "Login sukses" });

  } catch (error) {
    console.error("Login error:", error instanceof Error ? error.message : error);
    res.status(500).json({ message: error instanceof Error ? error.message : "Internal server error" });
  }
}
