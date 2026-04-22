import type { NextApiRequest, NextApiResponse } from "next";
import { getPostplayData } from "@/lib/postplay";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { shortcode } = req.body;

  if (!shortcode || typeof shortcode !== "string") {
    return res.status(400).json({ message: "Invalid payload" });
  }

  try {
    const data = await getPostplayData(shortcode, req.headers["user-agent"]);
    if (!data) {
      return res.status(404).json({ message: "Shortlink tidak ditemukan" });
    }

    return res.status(200).json({ status: "ok", data });
  } catch (error: any) {
    console.error("❌ Database error:", error);
    return res.status(500).json({
      message: "Database query failed",
      error: error?.message || "Unknown error",
    });
  }
}