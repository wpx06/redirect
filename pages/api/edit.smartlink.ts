import type { NextApiRequest, NextApiResponse } from "next";
import db from "@/utils/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {

  if (req.method === "POST") {

    const { network, url, allowed } = req.body;

    if (!network || !url) return res.status(400).json({ message: "Missing query" });

    try {
        // input smartlink url
        if(network === "GLB" && allowed){
          await db.execute(
            "UPDATE smartlinks SET url = ?, allowed = ? WHERE network = ?",
            [url, allowed, network]
          );
        } else {
          await db.execute(
            "UPDATE smartlinks SET url = ? WHERE network = ?",
            [url, network]
          );
        }

      return res.status(200).json({ 
        message: `Network ${network} diperbarui ke ${url}`,
       });

    } catch (error) {
      return res.status(500).json({ message: "Gagal memperbarui network" });
    }
  } else if (req.method === "GET") {
    try {
      const [rows] = await db.execute("SELECT * FROM smartlinks");
        return res.status(200).json(rows);
    } catch (error) {
      return res.status(500).json({ message: "Gagal mengambil data smartlinks" });
    }
  }

  return res.status(405).end(); // Method Not Allowed
}