import { NextApiRequest, NextApiResponse } from "next";
import axios from "axios";
import db from "@/utils/db";
import dayjs from "dayjs";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  // update
  const nowJS = new Date();

  const nowUTC = dayjs().add(5, "hour");
  const startStr = nowUTC.startOf("day").toDate();
  const endStr = nowUTC.endOf("day").toDate();
  const nowUTCtoDate = nowUTC.toDate();

  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0] ||
    req.socket.remoteAddress ||
    "";

  const userAgent = req.headers["user-agent"] || "Unknown";
  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      userAgent
    );

  const getCountry = async () => {
    let whatsCountry = "";
    let whatIsp = "";
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_DOMAIN}/api/cek-ip`,
        { ip: ip }
      );
      if (result && result.data) {
        whatsCountry = result.data?.country_code || "XX";
        whatIsp = result.data?.isp || "";
      }
      return { whatsCountry, whatIsp };
    } catch (error) {
      return { whatsCountry: "XX", whatIsp: "" };
    }
  };

  const { whatsCountry: country, whatIsp: isp } = await getCountry();

  //block bot trafik
  const blockedIsps = ["Facebook", "Google", "Meta", "Googlebot", "AMAZON-02"];
  for (const blocked of blockedIsps) {
    if (isp.toLowerCase().includes(blocked.toLowerCase())) {
      return res.status(403).json({ error: "Access denied!" });
    }
  }

  const sub = Array.isArray(req.query.sub)
    ? req.query.sub[0]
    : req.query.sub ?? "unknown";
  const network = Array.isArray(req.query.network)
    ? req.query.network[0]
    : req.query.network ?? "unknown";
  const userId = sub;

  if (!req.query.sub || !req.query.network) {
    res.status(400).json({ error: "Missing sub or network." });
  }

  const networkId = network.includes("IMO")
    ? "IMONETIZEIT"
    : network.includes("LP")
    ? "TORAZZO"
    : network.includes("TF")
    ? "LOSPOLLOS"
    : network.includes("GLB")
    ? "GLOBAL"
    : network;

  // check if user exists
  const [rows] = await db.execute(
    "SELECT id FROM users WHERE username = ? LIMIT 1",
    [sub]
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    return res
      .status(404)
      .json({ error: `User ${sub} not found. Click is invalid.` });
  }

  const sourceType = userAgent.includes("Instagram")
    ? "instagram"
    : userAgent.includes("Barcelona")
    ? "threads"
    : userAgent.includes("[FBAN")
    ? "facebook"
    : userAgent.includes("[FB_IAB")
    ? "facebook"
    : userAgent.includes("/FBIOS")
    ? "facebook"
    : userAgent.includes(";FBAV")
    ? "facebook"
    : userAgent.includes(";FBDV")
    ? "facebook"
    : userAgent.includes("Chrome")
    ? "chrome"
    : userAgent.includes("Safari")
    ? "safari"
    : userAgent.includes("Firefox")
    ? "firefox"
    : "default";

  //console.log(country)
  const gadget = isMobile ? "WAP" : "WEB";
  const rawEncoded = Buffer.from(
    `${sub},${country || "XX"},${ip},${gadget},${networkId}`
  ).toString("base64");
  const encoded = rawEncoded
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  try {

    // // DEBUG
    // return res.status(200).json({
    //   clickId: encoded,
    //   status: "OK",
    //   message: "Click successfully tracked!",
    //   // startStr,
    //   // endStr,
    //   // debug,
    // });

    // websocket dewe
    // const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
    //   path: "/api/socket",
    // });
    // socket.emit("user-klik", {
    //   user: sub,
    //   country: country,
    //   source: sourceType,
    //   gadget: gadget,
    //   ip: ip,
    // });
    // setTimeout(() => {
    //   socket.disconnect();
    // }, 1000);

    // Kirim ke socket
    await axios.post(`${process.env.NEXT_PUBLIC_SOCKET_URL}/broadcast`, {
      event: "user-klik",
      payload: {
        message: `User: ${sub} connected.`,
        data: { sub, ip, gadget, source: sourceType },
      },
    });

    // Insert click data into MySQL
    const clickPayload = {
      user: sub,
      network: networkId,
      country: country || (await getCountry()).whatsCountry || "XX",
      source: userAgent,
      gadget: sourceType,
      ip: ip || "",
      created_at: dayjs().add(5, "hour").toDate(),
    };

    // Check if summary for today exists
    const [summaryRows] = (await db.execute(
      `SELECT id, total_click, total_earning FROM user_summary WHERE user = ? AND created_at >= ? AND created_at <= ? LIMIT 1`,
      [userId, startStr, endStr]
    )) as [
      Array<{ id: number; total_click: number; total_earning: number }>,
      any
    ];

    // Update summary baru
    if (Array.isArray(summaryRows) && summaryRows.length > 0) {
      console.log("✅ Summary for today exists, updating...");

      // kalau sudah ada, update klik +1 dan earning hari ini
      const [leadRows] = (await db.execute(
        `SELECT 
            COALESCE(SUM(earning), 0) AS totalEarning,
            COUNT(*) AS totalLeads
        FROM leads 
        WHERE userId = ? AND created_at >= ? AND created_at < ?`,
        [userId, startStr, endStr]
      )) as [Array<{ totalEarning: number; totalLeads: number }>, any];
      const { totalEarning, totalLeads } =
        Array.isArray(leadRows) && leadRows.length > 0
          ? leadRows[0]
          : { totalEarning: 0, totalLeads: 0 };

      // update summary
      const current = summaryRows[0];
      await db.execute(
        `UPDATE user_summary 
        SET total_click = ?, total_earning = ?, total_lead = ?, updated_at = ? 
        WHERE id = ?`,
        [
          (current.total_click || 0) + 1,
          totalEarning,
          totalLeads,
          nowUTCtoDate,
          current.id,
        ]
      );
    } else {
      console.log("➕ Summary for today does not exist, creating new...");

      // kalau belum ada, buat baru + tambah klik 1
      await db.execute(
        `INSERT INTO user_summary (user, total_click, created_at) VALUES (?, ?, ?)`,
        [userId, 1, startStr]
      );
    }

    // Save click to MySQL (clicks table)
    await db.execute(
      `INSERT INTO clicks (user, network, country, source, gadget, ip, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        clickPayload.user,
        clickPayload.network,
        clickPayload.country,
        clickPayload.source,
        clickPayload.gadget,
        clickPayload.ip,
        clickPayload.created_at,
      ]
    );

    // Save live click to MySQL (live_clicks table)
    await db.execute(
      `INSERT INTO live_clicks (user, network, country, source, gadget, ip, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        clickPayload.network,
        clickPayload.country,
        clickPayload.source,
        clickPayload.gadget,
        clickPayload.ip,
        nowJS,
      ]
    );

    let isGlobalNetwork = false;
    let globalSmartlink;
    let allowedCountries: string[] = [];

    try {
      if (network.includes("GLB")) {
        // Fetch smartlink data for "GLB" network
        const GlobalNetwork = await axios.get(`${process.env.NEXT_PUBLIC_DOMAIN}/api/get/smartlink`, {
          params: { network: "GLB" },
        });

        globalSmartlink = GlobalNetwork.data;
        
        // Log the raw smartlink data to verify its structure
        //console.log("GlobalNetwork Data:", globalSmartlink);

        // If smartlink data exists, parse the allowed countries
        allowedCountries = globalSmartlink?.smartlink?.allowed
          ? globalSmartlink.smartlink.allowed
              .split(",")   // Split into array of country codes
              .map((c: string) => c.trim().toUpperCase())  // Normalize case
          : [];

        // Log the allowed countries after parsing
        //console.log("Allowed Countries:", allowedCountries);

        // Check if the user's country is in the allowed list
        // Ensure country is uppercase and matches against allowedCountries
        isGlobalNetwork = allowedCountries.includes(country.toUpperCase());

        // Log the country and isGlobalNetwork status for debugging
        console.log("Country:", country, "Is Global Network:", isGlobalNetwork);
      }
    } catch (error) {
      console.error("Error fetching global network data:", error);
      // Optionally handle the error, set isGlobalNetwork to false, etc.
    }

    return res.status(200).json({
      clickId: encoded,
      status: "OK",
      message: "Click successfully tracked!",
      globalTraffic: isGlobalNetwork,
      countryClient: country
    });

    // return res.status(200).json({
    //   clickId: encoded,
    //   status: "OK",
    //   message: "Click successfully tracked!",
    //   // startStr,
    //   // endStr,
    //   // debug,
    // });
  } catch (error) {
    console.error("❌ Error handling click:", error);

    return res.status(500).json({
      error: "Server error",
      details: error instanceof Error ? error.message : error,
    });
  }
}
