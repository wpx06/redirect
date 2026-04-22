import Head from "next/head";
import type { GetServerSideProps } from "next";
import Lottie, { LottieRefCurrentProps } from "lottie-react";
import notFoundAnimation from "@/public/animations/notfound.json";
import { useEffect, useRef } from "react";
import { getPostplayData } from "@/lib/postplay";

interface RedirectPageProps {
  targetId: string;
  imageUrl?: string | null;
  title?: string;
  desc?: string | null;
}

// 🔹 Escape HTML (anti XSS)
function escapeHtml(text: any): string {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// 🔹 Validate only http(s) URLs
function isSafeHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

// update:
export const getServerSideProps: GetServerSideProps = async (context) => {
  const slug = context.params?.slug as string;

  try {
    // 🔥 langsung ambil dari DB tanpa axios
    const data = await getPostplayData(slug, context.req.headers["user-agent"]);

    if (!data) {
      return {
        props: {
          targetId: "",
          title: "Shortlink tidak ditemukan",
          desc: "Tautan tidak valid atau telah dihapus.",
          imageUrl: null,
        },
      };
    }

    const { url: targetId, title, descr: desc, img: imageUrl } = data;
    const safeUrl = targetId.trim().replace(/[\r\n\t]/g, "");

    if (!isSafeHttpUrl(safeUrl)) {
      return {
        props: {
          targetId: "",
          title: "URL tidak aman",
          desc: "Tautan tujuan tidak valid.",
          imageUrl: null,
        },
      };
    }

    // ✅ Render langsung HTML redirect
    const safeTitle = escapeHtml(title || "Default title");
    const safeDesc = escapeHtml(desc || "Default description");
    const safeImg = escapeHtml(imageUrl || `https://cdn.balanesohib.eu.org/global.png`);
    const safeRedirectUrl = escapeHtml(safeUrl);

    const html = `
      <!DOCTYPE html>
      <html lang="id">
        <head>
          <meta charset="UTF-8" />
          <title>${safeTitle}</title>
          <meta name="description" content="${safeDesc}" />
          <meta property="og:title" content="${safeTitle}" />
          <meta property="og:description" content="${safeDesc}" />
          <meta property="og:type" content="website" />
          <meta property="og:url" content="${safeRedirectUrl}" />
          <meta property="og:image" content="${safeImg}" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content="${safeTitle}" />
          <meta name="twitter:description" content="${safeDesc}" />
          <meta name="twitter:image" content="${safeImg}" />
          <style>
            body { font-family: Arial, sans-serif; text-align: center; margin: 50px; }
            a { color: #007BFF; text-decoration: none; }
          </style>
        </head>
        <body>
          <h2>${safeTitle}</h2>
          ${desc ? `<p>${safeDesc}</p>` : ""}
          ${imageUrl ? `<img src="${safeImg}" alt="preview" width="300" />` : ""}
          <p><a href="${safeRedirectUrl}">Click here if you are not redirected.</a></p>
          <script>
            const target = ${JSON.stringify(safeUrl)};
            setTimeout(() => { window.location.replace(target); }, 2500);
          </script>
        </body>
      </html>
    `;

    context.res.setHeader("Content-Type", "text/html; charset=utf-8");
    context.res.write(html);
    context.res.end();
    return { props: {} as any };
  } catch (err: any) {
    console.error("❌ Fatal error render:", err);
    return {
      props: {
        targetId: "",
        title: "Terjadi kesalahan server",
        desc: "Silakan coba lagi nanti.",
        imageUrl: null,
      },
    };
  }
};

// Render page
// export const getServerSideProps: GetServerSideProps<RedirectPageProps> = async (context) => {
//   const slug = context.params?.slug as string;

//   let targetId = "";
//   let title = "";
//   let desc = "";
//   let imageUrl = "";

//   const baseDomain = (process.env.NEXT_PUBLIC_DOMAIN || "http://localhost:3000").replace(/\/$/, "");
//   const apiUrl = `${baseDomain}/api/postplay/check`;

//   try {
//     let response: any = null;

//     try {
//       response = await axios.post(
//         apiUrl,
//         { shortcode: slug },
//         {
//           timeout: 5000,
//           validateStatus: () => true,
//         }
//       );
//     } catch (err: any) {
//       if (axios.isAxiosError(err)) {
//         if (err.code === "ECONNABORTED" || err.response?.status === 504) {
//           console.warn("⚠️ Timeout / Gateway Timeout (504)");
//         } else {
//           console.warn("⚠️ Axios error:", err.message);
//         }
//       } else {
//         console.warn("⚠️ Unknown error saat fetch:", err);
//       }
//     }

//     if (response?.status === 200 && response?.data?.data) {
//       const data = response.data.data;
//       targetId = data?.url || "";
//       title = data?.title || "";
//       imageUrl = data?.img || "";
//       desc = data?.descr || "";
//     } 
//     // else {
//     //   //({ targetId, title, desc, imageUrl } = decodeBase64Slug(slug));
//     //   ({
//     //     targetId: "",
//     //     title: "",
//     //     imageUrl: "",
//     //     desc: ""
//     //   })
//     // }

//     // 🔒 Sanitize
//     let safeUrl = targetId.trim().replace(/[\r\n\t]/g, "");
//     if (!isSafeHttpUrl(safeUrl)) {
//       safeUrl = "";
//     }

//     // ✅ Direct redirect (with SEO tags)
//     if (safeUrl) {
//       const safeTitle = escapeHtml(title || "Default title");
//       const safeDesc = escapeHtml(desc || "Default description");
//       const safeImg = escapeHtml(imageUrl || `https://cdn.balanesohib.eu.org/global.png`);
//       const safeRedirectUrl = escapeHtml(safeUrl);

//       const html = `
//         <!DOCTYPE html>
//         <html lang="id">
//           <head>
//             <meta charset="UTF-8" />
//             <title>${safeTitle}</title>
//             <meta name="description" content="${safeDesc}" />

//             <!-- ✅ OG Tags -->
//             <meta property="og:title" content="${safeTitle}" />
//             <meta property="og:description" content="${safeDesc}" />
//             <meta property="og:type" content="website" />
//             <meta property="og:url" content="${safeRedirectUrl}" />
//             <meta property="og:image" content="${safeImg}" />

//             <!-- ✅ Twitter Card -->
//             <meta name="twitter:card" content="summary_large_image" />
//             <meta name="twitter:title" content="${safeTitle}" />
//             <meta name="twitter:description" content="${safeDesc}" />
//             <meta name="twitter:image" content="${safeImg}" />

//             <style>
//               body { 
//                 font-family: Arial, sans-serif; 
//                 text-align: center; 
//                 margin: 50px; 
//               }
//               a { color: #007BFF; text-decoration: none; }
//             </style>
//           </head>
//           <body>
//             <h2>${safeTitle}</h2>
//             ${desc ? `<p>${safeDesc}</p>` : ""}
//             ${
//               imageUrl
//                 ? `<img src="${safeImg}" alt="preview" width="300" />`
//                 : ""
//             }
//             <p><a href="${safeRedirectUrl}">Click here if you are not redirected.</a></p>

//             <script>
//               // ✅ Gunakan JSON.stringify agar JS aman
//               const target = ${JSON.stringify(safeUrl)};
//               setTimeout(() => {
//                 window.location.replace(target);
//               }, 2500);
//             </script>
//           </body>
//         </html>
//       `;

//       context.res.setHeader("Content-Type", "text/html; charset=utf-8");
//       context.res.write(html);
//       context.res.end();
//       return { props: {} as any };
//     }

//     // Fallback page (shortlink not found)
//     return {
//       props: {
//         targetId,
//         title,
//         desc,
//         imageUrl,
//       },
//     };
//   } catch (err: any) {
//     console.error("❌ Fatal error render:", err?.message || err);
//     return {
//       props: {
//         targetId: "",
//         title: "Terjadi kesalahan server",
//         desc: "Silakan coba lagi nanti.",
//         imageUrl: null,
//       },
//     };
//   }
// };

export default function ShortPage({ targetId, title, desc, imageUrl }: RedirectPageProps) {
  const baseDomain = (process.env.NEXT_PUBLIC_DOMAIN || "http://localhost:3000").replace(/\/$/, "");
  const defaultImage = `${baseDomain}/favicon.ico`;
  const safeImg = imageUrl?.startsWith("http") ? imageUrl : defaultImage;
  const lottieRef = useRef<LottieRefCurrentProps>(null);

  useEffect(() => {
    if (lottieRef.current) {
      lottieRef.current.setSpeed(3);  // contoh percepat 2x (default 1)
    }
  }, []);

  return (
    <>
      <Head>
        <title>{title || "Shortlink Tidak Ditemukan"}</title>
        <meta name="description" content={desc || ""} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title || ""} />
        <meta property="og:description" content={desc || ""} />
        <meta property="og:image" content={safeImg} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title || ""} />
        <meta name="twitter:description" content={desc || ""} />
        <meta name="twitter:image" content={safeImg} />
      </Head>

      <main className="flex items-center justify-center min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 px-4">
        <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-8 max-w-md w-full text-center shadow-xl">

        {/* Lottie animation */}
          <div className="flex items-center justify-center h-screen w-full bg-gray-900">
            <div style={{ width: 1000, height: 900 }}>
              <Lottie 
                lottieRef={lottieRef}
                animationData={notFoundAnimation}
                loop={true}
                style={{ width: "100%", height: "100%" }}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}