'use client';

import React, { useState, useEffect } from "react";
import { LogOut, Sun, Moon, UserCircle } from "lucide-react";
import { bin2uuid } from "@/utils/bin2hex";
import { useRouter } from "next/navigation";
import crypto from "crypto";
import axios from "axios";
import Swal from "sweetalert2";
import { closeSwal, showLoadingSwal } from "@/components/admin/base/Loading";
import { CloudArrowUpIcon } from "@heroicons/react/24/outline";
import Lottie from 'lottie-react';
import loadingAnim from '@/public/animations/loading.json';
import { setTimeout } from "timers";

type DecodedToken = {
  username: string;
  role: string;
  exp: number;
};

export default function Dashboard() {

  const router = useRouter();
  const [user, setUser] = useState<DecodedToken | null>(null);
  const [network, setNetwork] = useState("GLB");
  const [debug, setDebug] = useState("");
  const [modeLink, setModeLink] = useState("hex");
  const [result, setResult] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  //shorting link
  const [domain, setDomain] = useState("0");
  const [shortDomain, setShortDomain] = useState("0");
  const [shortURL, setShortURL] = useState("");
  const [isLoadingShort, setIsLoadingShort] = useState(false);
  const [resultShort, setResultShort] = useState("");
  const [keyBranchIO, setKeyBranchIO] = useState("");
  const [totalGenerated, setTotalGenerated] = useState(1000);

  //postplay
  const [titlePostplay, setTitlePostplay] = useState("");
  const [descPostplay, setDescPostplay] = useState("");
  const [imgPostplay, setImgPostplay] = useState("");
  const [imgPostplayMode, setImgPostplayMode] = useState("");
  const [encoderPostplay, setEncoderPostplay] = useState("1");
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // cek auth user
  useEffect(() => {
    let isMounted = true; // prevent state updates after unmount

    async function checkAuth() {
      try {
        const res = await axios.get('/api/user/auth');
        if (!isMounted) return;

        if (res.status === 200) {
          const data = res.data;
          if (data.user.role === 'member') {
            setUser(data.user);
          } else {
            await Swal.fire({
              icon: 'error',
              title: 'Akses Ditolak',
              text: 'Hanya member yang bisa mengakses.',
            });
            router.push('/login/user');
          }
        } else {
          await Swal.fire({
            icon: 'error',
            title: 'Autentikasi Gagal',
            text: 'Silakan login ulang.',
          });
          router.push('/login/user');
        }
      } catch (err: any) {
        // await Swal.fire({
        //   icon: 'error',
        //   title: 'Terjadi Kesalahan',
        //   text: `${err || "User not found"}`,
        //   showConfirmButton: false,
        //   timer: 1500
        // });
        await new Promise(res => setTimeout(res, 2000));
        router.push('/login/user');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    checkAuth();
    return () => { isMounted = false; };
  }, [router]);

  // Handle logout
  const logout = async () => {
    await axios.post("/api/user/logout");
    router.push("/login/user");
  };

  const s = (length: number) => {
    const chars = "abcdefghijklmnopqrstuvwxyz";
    return Array.from({ length }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");
  };

  const base64UrlEncode = (str: string): string => {
    const rawEncoded = Buffer.from(str).toString('base64');
    const encoded = rawEncoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return encoded.replace(/=/g, '')  // hilangkan padding '='
      .replace(/\+/g, '-') // '+' jadi '-'
      .replace(/\//g, '_'); // '/' jadi '_'
  }

  const strToHex = (str: string) => {
    return [...str]
      .map(c => c.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('');
  }
  
  //helper encode binary untuk postplay
  const encodePostplay = (input: string) => {
    // hash → 32 hex string
    const hash = crypto.createHash("md5").update(input).digest("hex");
    // format jadi UUID (8-4-4-4-12)
    return [
      hash.substring(0, 8),
      hash.substring(8, 12),
      hash.substring(12, 16),
      hash.substring(16, 20),
      hash.substring(20, 32),
    ].join("-");
  };

  const createLink = async () => {
    //return `${s(3)}|${network}|${user?.username}|${s(3)}`;
    return `${user?.username}|${network}|${s(7)}`;
  };

  const generateLink = async () => {
    setIsLoading(true);
    setResultShort(""); // clear short result

    Swal.fire({
      icon: "info",
      title: "Generating Links",
      text: "Please wait while we generate 1000 links...",
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const links: string[] = [];
    const domainList = [
      "friendsfb.pro",
      "fwbstars.com",
      "nkmteam.com",
      //"setboy.live",
      "smartvids.live",
    ];
    const randomSub = [
          "Adzuki",
          "Adzumi",
          "Adzusa",
          "Aeri",
          "Ageha",
          "Aiha",
          "Aiho",
          "Aika",
          "Aiki",
          "Aiko",
          "Aimi",
          "Aina",
          "Aine",
          "Aino",
          "Aira",
          "Airi",
          "Airu",
          "Aisa",
          "Aise",
          "Aisha",
          "Aito",
          "Aiya",
          "Aiyu",
          "Aka",
          "Akae",
          "Akaho",
          "Akaki",
          "Akana",
          "Akane",
          "Akari",
          "Akatsuki",
          "Akeha",
          "Akeki",
          "Akemi",
          "Akeno",
          "Akeo",
          "Akeyo",
          "Aki",
          "Akie",
          "Akiha",
          "Akiho",
          "Akii",
          "Akika",
          "Akiko",
          "Akime",
          "Akimi",
          "Akina",
          "Akine",
          "Akino",
          "Akira",
          "Akisa",
          "Akiyo",
          "Ako",
          "Akuro",
          "Amarante",
          "Amaya",
          "Ameri",
          "Ami",
          "Amika",
          "Amu",
          "Anan",
          "Anbi",
          "Anda",
          "Aneko",
          "Anji",
          "Anju",
          "Anka",
          "Anmi",
          "Anna",
          "Anne",
          "Anon",
          "Anri",
          "Anru",
          "Ansha",
          "Anzu",
          "Ao",
          "Aoba",
          "Aoha",
          "Aoi",
          "Aoka",
          "Aoki",
          "Aomi",
          "Aona",
          "Aono",
          "Aori",
          "Aose",
          "Aoto",
          "Aozora",
          "Arei",
          "Ari",
          "Arie",
          "Ariha",
          "Ariho",
          "Arika",
          "Arimi",
          "Arin",
          "Arina",
          "Arisa",
          "Arise",
          "Arisu",
          "Arufa",
          "Aruha",
          "Aruna",
          "Asa",
          "Asae",
          "Asagi",
          "Asahi",
          "Asaho",
          "Asai",
          "Asaka",
          "Asaki",
          "Asako",
          "Asami",
          "Asana",
          "Asao",
          "Asara",
          "Asari",
          "Asayo",
          "Asuhi",
          "Asuka",
          "Asumi",
          "Atsue",
          "Atsuka",
          "Atsuki",
          "Atsuko",
          "Atsumi",
          "Atsuna",
          "Atsune",
          "Atsuno",
          "Atsusa",
          "Atsuyo",
          "Awana",
          "Awano",
          "Aya",
          "Ayae",
          "Ayaha",
          "Ayahi",
          "Ayaho",
          "Ayai",
          "Ayaka",
          "Ayaki",
          "Ayako",
          "Ayame",
          "Ayami",
          "Ayamu",
          "Ayana",
          "Ayane",
          "Ayano",
          "Ayao",
          "Ayara",
          "Ayari",
          "Ayasa",
          "Ayase",
          "Ayato",
          "Ayayo",
          "Ayu",
          "Ayuka",
          "Ayuki",
          "Ayume",
          "Ayumi",
          "Ayumu",
          "Ayuna",
          "Ayuno",
          "Ayuri",
          "Ayusa",
          "Ayuto",
          "Azuki",
          "Azumi",
          "Azuna",
          "Azusa",
          "Benten",
          "Biei",
          "Chia",
          "Chiaki",
          "Chiaya",
          "Chidzuki",
          "Chidzuko",
          "Chidzumi",
          "Chidzuru",
          "Chie",
          "Chieko",
          "Chiemi",
          "Chieri",
          "Chigusa",
          "Chiharu",
          "Chihaya",
          "Chihiro",
          "Chiho",
          "Chika",
          "Chikae",
          "Chikage",
          "Chikako",
          "Chikano",
          "Chikara",
          "Chikaru",
          "Chikasa",
          "Chikashi",
          "Chiki",
          "Chiko",
          "Chikoto",
          "Chikuma",
          "China",
          "Chinae",
          "Chinami",
          "Chinari",
          "Chinaru",
          "Chinatsu",
          "Chino",
          "Chinon",
          "Chio",
          "Chiori",
          "Chisa",
          "Chisaki",
          "Chisako",
          "Chisane",
          "Chisato",
          "Chise",
          "Chisei",
          "Chisumi",
          "Chitose",
          "Chiya",
          "Chiyeko",
          "Chiyo",
          "Chiyoko",
          "Chiyomi",
          "Chiyu",
          "Chiyuki",
          "Chiyumi",
          "Chizuru",
          "Cho",
          "Chou",
          "Chura",
          "Dai",
          "Echiko",
          "Ehana",
          "Eho",
          "Ei",
          "Eiha",
          "Eiichi",
          "Eika",
          "Eiko",
          "Eimi",
          "Eina",
          "Eiri",
          "Eko",
          "Ema",
          "Emi",
          "Emiho",
          "Emika",
          "Emiko",
          "Emina",
          "Emio",
          "Emiri",
          "Emu",
          "En",
          "Ena",
          "Eo",
          "Epo",
          "Eran",
          "Ere",
          "Erei",
          "Eren",
          "Erena",
          "Eri",
          "Erika",
          "Eriko",
          "Erin",
          "Erina",
          "Eriya",
          "Eru",
          "Eruna",
          "Eruru",
          "Etsuho",
          "Etsuki",
          "Etsuko",
          "Etsumi",
          "Etsuyo",
          "Euiko",
          "Fua",
          "Fubuki",
          "Fujika",
          "Fujiko",
          "Fujina",
          "Fujino",
          "Fujisa",
          "Fuki",
          "Fumi",
          "Fumie",
          "Fumika",
          "Fumiki",
          "Fumiko",
          "Fumina",
          "Fumino",
          "Fumiyo",
          "Fusa",
          "Fusae",
          "Fusako",
          "Fusana",
          "Fusano",
          "Futaba",
          "Fuu",
          "Fuua",
          "Fuuga",
          "Fuuha",
          "Fuui",
          "Fuuka",
          "Fuuki",
          "Fuuna",
          "Fuune",
          "Fuuno",
          "Fuusa",
          "Fuyu",
          "Fuyue",
          "Fuyuhi",
          "Fuyuka",
          "Fuyuko",
          "Fuyume",
          "Fuyumi",
          "Fuyune",
          "Fuyuno",
          "Fyei",
          "Gemmei",
          "Gen",
          "Gin",
          "Ginko",
          "Gou",
          "Hadzuki",
          "Haine",
          "Haju",
          "Hako",
          "Hama",
          "Hami",
          "Hana",
          "Hanae",
          "Hanaha",
          "Hanaka",
          "Hanako",
          "Hanami",
          "Hanano",
          "Hanari",
          "Hanatsu",
          "Haniko",
          "Hanna",
          "Hano",
          "Hanon",
          "Hanri",
          "Hare",
          "Haru",
          "Harue",
          "Haruha",
          "Haruhi",
          "Haruho",
          "Harui",
          "Haruka",
          "Haruki",
          "Harukichi",
          "Haruko",
          "Haruku",
          "Haruma",
          "Harume",
          "Harumi",
          "Harumo",
          "Harumu",
          "Haruna",
          "Harune",
          "Haruno",
          "Haruo",
          "Haruse",
          "Haruyo",
          "Hase",
          "Hasumi",
          "Hatsue",
          "Hatsuho",
          "Hatsuka",
          "Hatsuki",
          "Hatsuku",
          "Hatsumi",
          "Hatsuna",
          "Hatsune",
          "Hatsuno",
          "Hatsuyo",
          "Haya",
          "Hayaka",
          "Hayami",
          "Hayane",
          "Hayasa",
          "Hayase",
          "Hazumi",
          "Hazuna",
          "Hibiki",
          "Hide",
          "Hideko",
          "Hidemi",
          "Hideri",
          "Hidzuki",
          "Hiho",
          "Hiina",
          "Hiira",
          "Hiiragi",
          "Hiiro",
          "Hiizu",
          "Hikana",
          "Hikari",
          "Hikaru",
          "Himari",
          "Himawari",
          "Hina",
          "Hinagi",
          "Hinaki",
          "Hinako",
          "Hinami",
          "Hinano",
          "Hinari",
          "Hinata",
          "Hinatsu",
          "Hinayo",
          "Hinon",
          "Hiori",
          "Hirari",
          "Hiroa",
          "Hiroe",
          "Hiroha",
          "Hiroka",
          "Hiroko",
          "Hiromi",
          "Hiromu",
          "Hirona",
          "Hirone",
          "Hirono",
          "Hiroo",
          "Hiroshi",
          "Hiroyo",
          "Hisa",
          "Hisae",
          "Hisaho",
          "Hisaka",
          "Hisaki",
          "Hisako",
          "Hisami",
          "Hisana",
          "Hisano",
          "Hisashi",
          "Hisato",
          "Hisayo",
          "Hisui",
          "Hitoe",
          "Hitoha",
          "Hitoka",
          "Hitomi",
          "Hitomo",
          "Hitona",
          "Hitone",
          "Hitono",
          "Hitose",
          "Hitoshi",
          "Hitsuji",
          "Hiyo",
          "Hiyori",
          "Hiyu",
          "Hiyumi",
          "Hodaka",
          "Hodzumi",
          "Hoharu",
          "Hoki",
          "Hona",
          "Honami",
          "Honatsu",
          "Honoka",
          "Honomi",
          "Honon",
          "Honone",
          "Honori",
          "Hoshi",
          "Hoshie",
          "Hoshiha",
          "Hoshiko",
          "Hoshimi",
          "Hoshina",
          "Hoshine",
          "Hoshino",
          "Hoshiyo",
          "Hotaru",
          "Hotona",
          "Hotsumi",
          "Houka",
          "Hozue",
          "Hozumi",
          "Hozumu",
          "Hyuu",
          "Ibuki",
          "Ichi",
          "Ichie",
          "Ichiha",
          "Ichika",
          "Ichimi",
          "Ichina",
          "Ichine",
          "Ichino",
          "Idzumi",
          "Ika",
          "Iku",
          "Ikue",
          "Ikuho",
          "Ikuka",
          "Ikuko",
          "Ikumi",
          "Ikuna",
          "Ikuno",
          "Ikuyo",
          "Imari",
          "Imi",
          "Ina",
          "Inami",
          "Inari",
          "Inatsu",
          "Inori",
          "Inoru",
          "Inoue",
          "Io",
          "Ion",
          "Iori",
          "Ira",
          "Irei",
          "Iri",
          "Irii",
          "Iroha",
          "Iru",
          "Iruka",
          "Isa",
          "Isae",
          "Isaki",
          "Isako",
          "Ise",
          "Isuzu",
          "Ito",
          "Itono",
          "Itsue",
          "Itsuho",
          "Itsuka",
          "Itsuki",
          "Itsuko",
          "Itsumi",
          "Itsuna",
          "Iyo",
          "Iyori",
          "Izuho",
          "Izumi",
          "Jin",
          "Jio",
          "Joruri",
          "Juai",
          "Juan",
          "Juchika",
          "Jue",
          "Juho",
          "Juka",
          "Juki",
          "Jukia",
          "Jun",
          "Juna",
          "June",
          "Junka",
          "Junko",
          "Junmi",
          "Junna",
          "Juno",
          "Junrei",
          "Junri",
          "Jura",
          "Juri",
          "Jurin",
          "Juru",
          "Kaai",
          "Kadzuho",
          "Kadzuki",
          "Kadzumi",
          "Kadzusa",
          "Kae",
          "Kaede",
          "Kagami",
          "Kahana",
          "Kahane",
          "Kaho",
          "Kahori",
          "Kai",
          "Kaida",
          "Kairi",
          "Kaiya",
          "Kaiyo",
          "Kajitsu",
          "Kaju",
          "Kaki",
          "Kako",
          "Kameko",
          "Kami",
          "Kammi",
          "Kammie",
          "Kana",
          "Kanade",
          "Kanae",
          "Kanaha",
          "Kanaho",
          "Kanako",
          "Kaname",
          "Kanami",
          "Kanan",
          "Kanana",
          "Kanari",
          "Kanatsu",
          "Kanawa",
          "Kanayo",
          "Kane",
          "Kaneko",
          "Kanna",
          "Kano",
          "Kanoha",
          "Kanoho",
          "Kanoka",
          "Kanon",
          "Kanori",
          "Kao",
          "Kaon",
          "Kaori",
          "Kaoru",
          "Karan",
          "Karei",
          "Karen",
          "Kari",
          "Karibu",
          "Karin",
          "Karina",
          "Kasaki",
          "Kasane",
          "Kashi",
          "Kasuga",
          "Kasui",
          "Kasumi",
          "Kasune",
          "Kata",
          "Katsue",
          "Katsuki",
          "Katsuko",
          "Katsumi",
          "Kaya",
          "Kayasa",
          "Kayo",
          "Kayoko",
          "Kayou",
          "Kayu",
          "Kayume",
          "Kazu",
          "Kazuchi",
          "Kazue",
          "Kazuha",
          "Kazuhi",
          "Kazuho",
          "Kazuka",
          "Kazuko",
          "Kazumi",
          "Kazuna",
          "Kazune",
          "Kazuno",
          "Kazura",
          "Kazuri",
          "Kazusa",
          "Kazuwo",
          "Kazuyo",
          "Kei",
          "Keiga",
          "Keika",
          "Keiki",
          "Keiko",
          "Keimi",
          "Keina",
          "Keino",
          "Keiri",
          "Keiru",
          "Keisa",
          "Keito",
          "Kia",
          "Kichi",
          "Kichino",
          "Kie",
          "Kifumi",
          "Kiharu",
          "Kihiro",
          "Kiho",
          "Kii",
          "Kiiko",
          "Kiiro",
          "Kika",
          "Kiki",
          "Kiko",
          "Kiku",
          "Kikue",
          "Kikuko",
          "Kikuno",
          "Kikyou",
          "Kimi",
          "Kimie",
          "Kimihi",
          "Kimii",
          "Kimika",
          "Kimiko",
          "Kimina",
          "Kimino",
          "Kimiyo",
          "Kimiyu",
          "Kimu",
          "Kin",
          "Kina",
          "Kinami",
          "Kinatsu",
          "Kino",
          "Kinoka",
          "Kinori",
          "Kinue",
          "Kinuka",
          "Kinuko",
          "Kinumi",
          "Kinuye",
          "Kinuyo",
          "Kioko",
          "Kira",
          "Kiran",
          "Kirara",
          "Kirari",
          "Kiri",
          "Kirika",
          "Kiriko",
          "Kirin",
          "Kirina",
          "Kirine",
          "Kisa",
          "Kisaki",
          "Kisaya",
          "Kisei",
          "Kisha",
          "Kishi",
          "Kishuu",
          "Kita",
          "Kitsuki",
          "Kiwa",
          "Kiya",
          "Kiyo",
          "Kiyoe",
          "Kiyoha",
          "Kiyohi",
          "Kiyoho",
          "Kiyoi",
          "Kiyoka",
          "Kiyoko",
          "Kiyomi",
          "Kiyona",
          "Kiyono",
          "Kiyora",
          "Kiyoshi",
          "Kiyu",
          "Kiyui",
          "Kiyuki",
          "Kiyuu",
          "Kobato",
          "Kochiyo",
          "Kohaku",
          "Kohana",
          "Kohane",
          "Koharu",
          "Kohina",
          "Koi",
          "Koimi",
          "Koiso",
          "Koken",
          "Koko",
          "Kokoa",
          "Kokoe",
          "Kokoha",
          "Kokomi",
          "Kokona",
          "Kokone",
          "Kokori",
          "Kokoro",
          "Kokoru",
          "Komachi",
          "Komaki",
          "Komiki",
          "Komina",
          "Komoe",
          "Komomo",
          "Komugi",
          "Kona",
          "Konami",
          "Konan",
          "Konana",
          "Konatsu",
          "Konoe",
          "Konoha",
          "Konoka",
          "Konoma",
          "Konomi",
          "Korin",
          "Kosato",
          "Kosui",
          "Kosumi",
          "Kosumo",
          "Kosuzu",
          "Koto",
          "Kotoa",
          "Kotoe",
          "Kotoha",
          "Kotoho",
          "Kotoka",
          "Kotoki",
          "Kotoko",
          "Kotome",
          "Kotomi",
          "Kotona",
          "Kotone",
          "Kotono",
          "Kotora",
          "Kotori",
          "Kotose",
          "Kotowa",
          "Kotoyo",
          "Kou",
          "Koue",
          "Kouhi",
          "Kouki",
          "Koumi",
          "Kouna",
          "Koura",
          "Kouran",
          "Kouri",
          "Kousei",
          "Kouyou",
          "Koyori",
          "Koyuki",
          "Koyume",
          "Koyumi",
          "Koyuri",
          "Kozato",
          "Kozue",
          "Kozumi",
          "Kumi",
          "Kumiko",
          "Kuni",
          "Kunie",
          "Kuniko",
          "Kuniyo",
          "Kuno",
          "Kura",
          "Kuran",
          "Kurea",
          "Kureha",
          "Kurei",
          "Kurena",
          "Kureno",
          "Kuri",
          "Kuria",
          "Kuruchi",
          "Kurue",
          "Kurumi",
          "Kyara",
          "Kyoko",
          "Kyou",
          "Kyouka",
          "Kyouki",
          "Kyouko",
          "Kyoumi",
          "Kyouna",
          "Kyoune",
          "Kyouno",
          "Maai",
          "Maasa",
          "Maaya",
          "Mabuki",
          "Machi",
          "Machiko",
          "Madoha",
          "Madoka",
          "Mae",
          "Maeko",
          "Maemi",
          "Mafumi",
          "Mafuyu",
          "Maha",
          "Mahime",
          "Mahiro",
          "Mahiru",
          "Maho",
          "Mahona",
          "Mai",
          "Maia",
          "Maiha",
          "Maiho",
          "Maika",
          "Maiki",
          "Maiko",
          "Maina",
          "Maine",
          "Maino",
          "Maira",
          "Mairi",
          "Maiya",
          "Maka",
          "Makana",
          "Maki",
          "Makie",
          "Makiha",
          "Makiho",
          "Makika",
          "Makiko",
          "Makina",
          "Makino",
          "Makinu",
          "Mako",
          "Makoto",
          "Mami",
          "Mamiko",
          "Mamori",
          "Mana",
          "Manae",
          "Manaha",
          "Manaka",
          "Manako",
          "Manama",
          "Manami",
          "Manan",
          "Manano",
          "Manao",
          "Manare",
          "Manari",
          "Manase",
          "Manato",
          "Manatsu",
          "Manaya",
          "Mane",
          "Mano",
          "Manon",
          "Mao",
          "Maon",
          "Maou",
          "Mara",
          "Mare",
          "Marei",
          "Mareka",
          "Maremu",
          "Maren",
          "Marena",
          "Mari",
          "Maria",
          "Marie",
          "Marika",
          "Mariko",
          "Marin",
          "Marina",
          "Mario",
          "Marisa",
          "Marise",
          "Mariya",
          "Maru",
          "Masae",
          "Masai",
          "Masaki",
          "Masako",
          "Masami",
          "Masana",
          "Masano",
          "Masayo",
          "Mashiho",
          "Masumi",
          "Matsu",
          "Matsuki",
          "Matsuko",
          "Matsumi",
          "Matsuri",
          "Matsuyo",
          "Mau",
          "Maya",
          "Mayaka",
          "Mayako",
          "Mayo",
          "Mayoko",
          "Mayu",
          "Mayue",
          "Mayui",
          "Mayuka",
          "Mayuki",
          "Mayuko",
          "Mayume",
          "Mayumi",
          "Mayumu",
          "Mayuna",
          "Mayura",
          "Mayuri",
          "Mayuu",
          "Mayuzumi",
          "Mebae",
          "Mebuki",
          "Megu",
          "Meguho",
          "Meguka",
          "Megumi",
          "Meguri",
          "Mei",
          "Meika",
          "Meiko",
          "Meina",
          "Meira",
          "Meiran",
          "Meiri",
          "Meiya",
          "Memi",
          "Memori",
          "Mena",
          "Meo",
          "Meya",
          "Meyu",
          "Mia",
          "Miaka",
          "Miaki",
          "Miako",
          "Miasa",
          "Miaya",
          "Mibuki",
          "Michi",
          "Michie",
          "Michiho",
          "Michika",
          "Michiko",
          "Michina",
          "Michio",
          "Michiru",
          "Michiyo",
          "Midori",
          "Midzue",
          "Midzuho",
          "Midzuka",
          "Midzuki",
          "Mie",
          "Miei",
          "Mieko",
          "Mifuki",
          "Mifuu",
          "Mifuyu",
          "Miha",
          "Mihae",
          "Mihana",
          "Mihane",
          "Miharu",
          "Mihato",
          "Mihaya",
          "Mihayu",
          "Mihime",
          "Mihiro",
          "Miho",
          "Mihoka",
          "Mihoko",
          "Mihona",
          "Mii",
          "Miiha",
          "Miiko",
          "Miina",
          "Miine",
          "Miiru",
          "Miju",
          "Mika",
          "Mikae",
          "Mikako",
          "Mikan",
          "Mikana",
          "Mikari",
          "Mikawa",
          "Mikayo",
          "Miki",
          "Mikie",
          "Mikiho",
          "Mikiko",
          "Mikina",
          "Mikino",
          "Mikiyo",
          "Miko",
          "Mikoto",
          "Miku",
          "Mikuho",
          "Mikuka",
          "Miliko",
          "Mima",
          "Mimari",
          "Mimi",
          "Mimori",
          "Mimu",
          "Mina",
          "Minae",
          "Minagi",
          "Minaha",
          "Minaho",
          "Minai",
          "Minaka",
          "Minaki",
          "Minako",
          "Minami",
          "Minamo",
          "Minao",
          "Minari",
          "Minase",
          "Minato",
          "Minatsu",
          "Mine",
          "Mineka",
          "Mineki",
          "Mineko",
          "Mineri",
          "Mino",
          "Minoka",
          "Minoki",
          "Minon",
          "Minori",
          "Minoru",
          "Mio",
          "Mioha",
          "Mioka",
          "Miomi",
          "Mion",
          "Miora",
          "Miori",
          "Mioto",
          "Miou",
          "Mirai",
          "Miran",
          "Mire",
          "Mirei",
          "Miri",
          "Miru",
          "Miruka",
          "Misa",
          "Misaho",
          "Misaki",
          "Misako",
          "Misao",
          "Misato",
          "Misawo",
          "Mishuri",
          "Misono",
          "Misora",
          "Misumi",
          "Misuzu",
          "Mito",
          "Mitsu",
          "Mitsue",
          "Mitsugi",
          "Mitsuha",
          "Mitsuho",
          "Mitsuka",
          "Mitsuki",
          "Mitsuko",
          "Mitsumi",
          "Mitsuna",
          "Mitsune",
          "Mitsuno",
          "Mitsuyo",
          "Miu",
          "Miwa",
          "Miwako",
          "Miwo",
          "Miya",
          "Miyabi",
          "Miyako",
          "Miyano",
          "Miyo",
          "Miyoka",
          "Miyoko",
          "Miyoshi",
          "Miyou",
          "Miyu",
          "Miyuho",
          "Miyuka",
          "Miyuki",
          "Miyumi",
          "Miyusa",
          "Miyuu",
          "Mizue",
          "Mizuha",
          "Mizuho",
          "Mizuka",
          "Mizuki",
          "Mizumi",
          "Mizuna",
          "Mizune",
          "Mizuno",
          "Mizuo",
          "Mizuse",
          "Moa",
          "Moe",
          "Moeka",
          "Moeko",
          "Moemi",
          "Moeno",
          "Moeri",
          "Moi",
          "Moka",
          "Moko",
          "Momi",
          "Momie",
          "Momika",
          "Momo",
          "Momoa",
          "Momoe",
          "Momoha",
          "Momohi",
          "Momoka",
          "Momoki",
          "Momoko",
          "Momoku",
          "Momomi",
          "Momona",
          "Momone",
          "Momono",
          "Momoo",
          "Momose",
          "Momoyo",
          "Mona",
          "Monaka",
          "Monami",
          "Monan",
          "Mone",
          "Mono",
          "Moori",
          "More",
          "Moto",
          "Motoe",
          "Motoi",
          "Motoka",
          "Motoko",
          "Motomi",
          "Mowa",
          "Moyu",
          "Moyumi",
          "Mume",
          "Mura",
          "Muteki",
          "Mutsue",
          "Mutsuka",
          "Mutsuki",
          "Mutsuko",
          "Mutsumi",
          "Mutsuyo",
          "Nachi",
          "Nachie",
          "Nachika",
          "Nadzuki",
          "Nae",
          "Naemi",
          "Naeri",
          "Nagino",
          "Nagisa",
          "Naho",
          "Nahoko",
          "Naina",
          "Naka",
          "Nami",
          "Namie",
          "Namiha",
          "Namiho",
          "Namika",
          "Namiki",
          "Namiko",
          "Namina",
          "Namisa",
          "Namiyo",
          "Nana",
          "Nanae",
          "Nanaha",
          "Nanaho",
          "Nanaka",
          "Nanaki",
          "Nanako",
          "Nanami",
          "Nanan",
          "Nanana",
          "Nanane",
          "Nanao",
          "Nanari",
          "Nanasa",
          "Nanase",
          "Nanashi",
          "Nanato",
          "Nanatsu",
          "Nanaya",
          "Nanka",
          "Nanoha",
          "Nanoka",
          "Nanoko",
          "Nanon",
          "Nanri",
          "Nao",
          "Naoe",
          "Naoha",
          "Naoka",
          "Naoki",
          "Naoko",
          "Naomi",
          "Naon",
          "Naora",
          "Naori",
          "Naren",
          "Nari",
          "Narika",
          "Nariko",
          "Narisa",
          "Naru",
          "Narue",
          "Naruho",
          "Naruka",
          "Narumi",
          "Nasa",
          "Natsu",
          "Natsue",
          "Natsuha",
          "Natsuho",
          "Natsui",
          "Natsuka",
          "Natsuki",
          "Natsuko",
          "Natsume",
          "Natsumi",
          "Natsuna",
          "Natsune",
          "Natsusa",
          "Natsuyo",
          "Nattsu",
          "Nau",
          "Nawa",
          "Naya",
          "Nayo",
          "Nayoko",
          "Nayu",
          "Nayuki",
          "Nayume",
          "Nayumi",
          "Nayura",
          "Nazumi",
          "Nazuna",
          "Neiro",
          "Nemu",
          "Nene",
          "Nera",
          "Neu",
          "Nichika",
          "Nie",
          "Niima",
          "Niina",
          "Niino",
          "Niji",
          "Nijiha",
          "Nijiho",
          "Nijika",
          "Nijina",
          "Niki",
          "Niko",
          "Nina",
          "Nire",
          "Nirei",
          "Nishi",
          "Noa",
          "Nobu",
          "Nobue",
          "Nobuko",
          "Nodoka",
          "Noeru",
          "Noma",
          "Nomi",
          "Nona",
          "Nonka",
          "Nonno",
          "Nono",
          "Nonoka",
          "Nori",
          "Noria",
          "Norie",
          "Noriha",
          "Norika",
          "Noriko",
          "Norina",
          "Norino",
          "Norisa",
          "Norito",
          "Noriyo",
          "Nozomi",
          "Nyoko",
          "Ochiyo",
          "Oharu",
          "Oki",
          "Okichi",
          "Okiku",
          "Omitsu",
          "Omoi",
          "Omoka",
          "Ooaya",
          "Orie",
          "Orika",
          "Orina",
          "Orino",
          "Orisa",
          "Oto",
          "Otoe",
          "Otoha",
          "Otoka",
          "Otona",
          "Otose",
          "Otowa",
          "Otsu",
          "Otsune",
          "Ouka",
          "Oumi",
          "Ouna",
          "Ouri",
          "Pinku",
          "Raichi",
          "Raicho",
          "Raika",
          "Raiki",
          "Raimi",
          "Raina",
          "Raira",
          "Rairi",
          "Raisa",
          "Raito",
          "Raku",
          "Rama",
          "Rami",
          "Ramu",
          "Ran",
          "Rana",
          "Ranan",
          "Ranna",
          "Rara",
          "Rasa",
          "Rea",
          "Reeko",
          "Reemi",
          "Reen",
          "Reena",
          "Reho",
          "Rei",
          "Reia",
          "Reiha",
          "Reiho",
          "Reika",
          "Reiki",
          "Reiko",
          "Reimi",
          "Reina",
          "Reini",
          "Reino",
          "Reira",
          "Reiri",
          "Reisa",
          "Reishi",
          "Reiya",
          "Rema",
          "Remi",
          "Remon",
          "Ren",
          "Rena",
          "Reno",
          "Renon",
          "Reo",
          "Reon",
          "Rera",
          "Reri",
          "Ria",
          "Rian",
          "Ridzu",
          "Ridzuki",
          "Rie",
          "Rieko",
          "Riemi",
          "Riha",
          "Riharu",
          "Riho",
          "Rii",
          "Riju",
          "Rika",
          "Rikako",
          "Rikana",
          "Rikei",
          "Riki",
          "Rikka",
          "Riko",
          "Riku",
          "Rikuka",
          "Rima",
          "Rimi",
          "Rin",
          "Rina",
          "Rinako",
          "Rine",
          "Ringo",
          "Rini",
          "Rinka",
          "Rinna",
          "Rinne",
          "Rino",
          "Rinon",
          "Rio",
          "Rion",
          "Riona",
          "Riori",
          "Rira",
          "Riran",
          "Rirei",
          "Riri",
          "Riria",
          "Ririka",
          "Ririna",
          "Riru",
          "Risa",
          "Risaki",
          "Risako",
          "Risana",
          "Risato",
          "Rise",
          "Risuzu",
          "Rito",
          "Ritsu",
          "Ritsue",
          "Ritsuho",
          "Ritsuki",
          "Ritsuko",
          "Ritsuna",
          "Ritsuno",
          "Riu",
          "Riya",
          "Riyo",
          "Riyu",
          "Riyuu",
          "Riza",
          "Rizu",
          "Rizumu",
          "Romi",
          "Rua",
          "Rubi",
          "Rui",
          "Ruina",
          "Ruiri",
          "Ruka",
          "Ruki",
          "Rumi",
          "Rumiko",
          "Rumoi",
          "Runa",
          "Runmi",
          "Runo",
          "Ruo",
          "Rura",
          "Ruri",
          "Rurika",
          "Ruriko",
          "Ruru",
          "Ruuna",
          "Ruuru",
          "Ryoko",
          "Ryou",
          "Ryoubi",
          "Ryouga",
          "Ryouha",
          "Ryouka",
          "Ryouko",
          "Ryoumi",
          "Ryouna",
          "Ryuubi",
          "Ryuuka",
          "Ryuumi",
          "Ryuuri",
          "Saa",
          "Saaki",
          "Saara",
          "Saari",
          "Saaya",
          "Sachi",
          "Sachie",
          "Sachiho",
          "Sachika",
          "Sachiko",
          "Sachimi",
          "Sachina",
          "Sachino",
          "Sachio",
          "Sachiwo",
          "Sachiyo",
          "Sada",
          "Sadako",
          "Sae",
          "Saeka",
          "Saeko",
          "Saemi",
          "Saera",
          "Saeri",
          "Saharu",
          "Sahi",
          "Saho",
          "Sahoko",
          "Sahori",
          "Sai",
          "Saiha",
          "Saiju",
          "Saika",
          "Saimi",
          "Saira",
          "Sairi",
          "Saisha",
          "Saito",
          "Saka",
          "Sakae",
          "Sakaki",
          "Sakamae",
          "Saki",
          "Sakie",
          "Sakiha",
          "Sakiho",
          "Sakika",
          "Sakiko",
          "Sakimi",
          "Sakimo",
          "Sakina",
          "Sakino",
          "Sakira",
          "Sakisa",
          "Sakiyo",
          "Saku",
          "Sakue",
          "Sakuko",
          "Sakumi",
          "Sakuna",
          "Sakuno",
          "Sakura",
          "Sakurako",
          "Sakuri",
          "Sakuro",
          "Sama",
          "Samasa",
          "Sami",
          "San",
          "Sana",
          "Sanae",
          "Sanako",
          "Sanami",
          "Sanatsu",
          "Sane",
          "Sango",
          "Sano",
          "Sao",
          "Saori",
          "Sara",
          "Sarana",
          "Sarasa",
          "Sari",
          "Sarii",
          "Sarina",
          "Sasa",
          "Sasara",
          "Sasha",
          "Sata",
          "Sato",
          "Satoe",
          "Satoha",
          "Satoho",
          "Satoka",
          "Satoko",
          "Satoma",
          "Satomi",
          "Satona",
          "Satone",
          "Satono",
          "Satori",
          "Satsuka",
          "Satsuki",
          "Satu",
          "Sau",
          "Sawa",
          "Sawae",
          "Sawaka",
          "Sawaki",
          "Sawako",
          "Sawami",
          "Sawayo",
          "Saya",
          "Sayaka",
          "Sayaki",
          "Sayako",
          "Sayami",
          "Sayano",
          "Sayo",
          "Sayoko",
          "Sayomi",
          "Sayori",
          "Sayu",
          "Sayui",
          "Sayuka",
          "Sayuki",
          "Sayumi",
          "Sayuri",
          "Sea",
          "Sei",
          "Seiga",
          "Seiha",
          "Seiho",
          "Seiju",
          "Seika",
          "Seikai",
          "Seiki",
          "Seiko",
          "Seima",
          "Seina",
          "Seine",
          "Seino",
          "Seira",
          "Seiri",
          "Seisa",
          "Seiya",
          "Seka",
          "Seki",
          "Sen",
          "Sena",
          "Senna",
          "Senri",
          "Seo",
          "Sera",
          "Serena",
          "Seri",
          "Seria",
          "Serie",
          "Serika",
          "Serina",
          "Serisa",
          "Seshiru",
          "Setsuka",
          "Setsuko",
          "Seu",
          "Seya",
          "Shidzu",
          "Shidzue",
          "Shidzuka",
          "Shidzuki",
          "Shidzuku",
          "Shidzuru",
          "Shie",
          "Shiemi",
          "Shien",
          "Shieri",
          "Shieru",
          "Shige",
          "Shigeno",
          "Shiho",
          "Shii",
          "Shiimi",
          "Shiina",
          "Shiine",
          "Shiino",
          "Shika",
          "Shiki",
          "Shima",
          "Shimizu",
          "Shina",
          "Shinju",
          "Shinko",
          "Shino",
          "Shinobu",
          "Shinon",
          "Shio",
          "Shioe",
          "Shioi",
          "Shioka",
          "Shiokaze",
          "Shioko",
          "Shiomi",
          "Shion",
          "Shiona",
          "Shiono",
          "Shiora",
          "Shiori",
          "Shiose",
          "Shiou",
          "Shiraho",
          "Shisa",
          "Shisei",
          "Shisumi",
          "Shiun",
          "Shiyono",
          "Shiyori",
          "Shiyou",
          "Shiyu",
          "Shizu",
          "Shizue",
          "Shizuha",
          "Shizuho",
          "Shizuka",
          "Shizuki",
          "Shizuko",
          "Shizuku",
          "Shizuma",
          "Shizumi",
          "Shizuna",
          "Shizuno",
          "Shizuo",
          "Shizura",
          "Shizuri",
          "Shizuru",
          "Shizusa",
          "Shizuse",
          "Shizuto",
          "Shizuyo",
          "Shoka",
          "Shoken",
          "Shoko",
          "Shoon",
          "Shouka",
          "Shouko",
          "Shouna",
          "Shue",
          "Shuho",
          "Shuka",
          "Shuki",
          "Shuma",
          "Shun",
          "Shuna",
          "Shunri",
          "Shunyou",
          "Shura",
          "Shuri",
          "Shusa",
          "Shuu",
          "Shuuha",
          "Shuuho",
          "Shuuka",
          "Shuuki",
          "Shuuko",
          "Shuumi",
          "Shuuna",
          "Soeru",
          "Sona",
          "Sono",
          "Sonoe",
          "Sonoka",
          "Sonoko",
          "Sonomi",
          "Sora",
          "Souka",
          "Soyo",
          "Soyoka",
          "Soyono",
          "Suguri",
          "Sui",
          "Suika",
          "Suki",
          "Suko",
          "Suma",
          "Sumi",
          "Sumie",
          "Sumiha",
          "Sumiho",
          "Sumika",
          "Sumiko",
          "Sumina",
          "Sumino",
          "Sumio",
          "Sumire",
          "Sumiyo",
          "Sumomo",
          "Sunaho",
          "Suzu",
          "Suzue",
          "Suzuha",
          "Suzuho",
          "Suzuka",
          "Suzuki",
          "Suzuko",
          "Suzuma",
          "Suzume",
          "Suzumi",
          "Suzuna",
          "Suzune",
          "Suzuno",
          "Suzuto",
          "Suzuyo",
          "Tadako",
          "Tae",
          "Taeko",
          "Taena",
          "Tai",
          "Taji",
          "Taka",
          "Takae",
          "Takaha",
          "Takako",
          "Takami",
          "Takana",
          "Takane",
          "Takara",
          "Takase",
          "Takayo",
          "Tama",
          "Tamae",
          "Tamafune",
          "Tamaha",
          "Tamahi",
          "Tamaho",
          "Tamai",
          "Tamaka",
          "Tamaki",
          "Tamami",
          "Tamamo",
          "Tamao",
          "Tamara",
          "Tamari",
          "Tamawo",
          "Tamayo",
          "Tami",
          "Tamie",
          "Tamika",
          "Tamiko",
          "Tamiyo",
          "Tanak",
          "Taniko",
          "Tansho",
          "Tao",
          "Tara",
          "Taree",
          "Tatsumi",
          "Taura",
          "Taya",
          "Tenna",
          "Tenri",
          "Tenru",
          "Terue",
          "Teruha",
          "Terumi",
          "Teruna",
          "Teruno",
          "Teruyo",
          "Toa",
          "Tochika",
          "Toka",
          "Toki",
          "Tokie",
          "Tokiha",
          "Tokiko",
          "Tokino",
          "Tokiri",
          "Tokiyo",
          "Toko",
          "Toku",
          "Tokuko",
          "Tomi",
          "Tomie",
          "Tomiko",
          "Tomo",
          "Tomoa",
          "Tomoe",
          "Tomoha",
          "Tomoka",
          "Tomoki",
          "Tomoko",
          "Tomomi",
          "Tomona",
          "Tomone",
          "Tomono",
          "Tomoo",
          "Tomose",
          "Tomoyo",
          "Tona",
          "Tonami",
          "Tono",
          "Toomi",
          "Toon",
          "Tooru",
          "Toshi",
          "Toshie",
          "Toshika",
          "Toshiko",
          "Toshimi",
          "Toshino",
          "Toshiyo",
          "Touka",
          "Toumi",
          "Touna",
          "Towa",
          "Toya",
          "Toyoko",
          "Tsubame",
          "Tsubasa",
          "Tsue",
          "Tsugumi",
          "Tsuguri",
          "Tsukasa",
          "Tsuki",
          "Tsukiyama",
          "Tsukumi",
          "Tsuneko",
          "Tsutae",
          "Tsutako",
          "Tsuya",
          "Ubuka",
          "Ui",
          "Uika",
          "Ume",
          "Umeka",
          "Umeko",
          "Umi",
          "Umie",
          "Umina",
          "Una",
          "Uno",
          "Urako",
          "Uran",
          "Urara",
          "Urei",
          "Uru",
          "Urue",
          "Uruha",
          "Urume",
          "Urumi",
          "Ururu",
          "Usa",
          "Usagi",
          "Ushio",
          "Uta",
          "Utae",
          "Utaha",
          "Utaka",
          "Utako",
          "Utami",
          "Utano",
          "Utayo",
          "Utsuki",
          "Uyo",
          "Waka",
          "Wakaba",
          "Wakae",
          "Wakaha",
          "Wakaho",
          "Wakako",
          "Wakami",
          "Wakana",
          "Wakano",
          "Wakao",
          "Wattan",
          "Waya",
          "Wayu",
          "Wazuka",
          "Yachi",
          "Yae",
          "Yaeko",
          "Yaemi",
          "Yama",
          "Yasu",
          "Yasue",
          "Yasuha",
          "Yasuho",
          "Yasuka",
          "Yasuki",
          "Yasuko",
          "Yasumi",
          "Yasuna",
          "Yasuno",
          "Yasuo",
          "Yasura",
          "Yasuyo",
          "Yayoi",
          "Yayori",
          "Yazuya",
          "Yodo",
          "Yoko",
          "Yomishi",
          "Yomogi",
          "Yori",
          "Yorie",
          "Yorika",
          "Yoriko",
          "Yorimi",
          "Yorina",
          "Yoshe",
          "Yoshi",
          "Yoshie",
          "Yoshiho",
          "Yoshika",
          "Yoshike",
          "Yoshiki",
          "Yoshiko",
          "Yoshimi",
          "Yoshina",
          "Yoshine",
          "Yoshino",
          "Yoshiri",
          "You",
          "Youju",
          "Youka",
          "Youko",
          "Youna",
          "Yousei",
          "Yu",
          "Yua",
          "Yuami",
          "Yuan",
          "Yuara",
          "Yuari",
          "Yuasa",
          "Yuchika",
          "Yudzuha",
          "Yudzuki",
          "Yudzuru",
          "Yue",
          "Yuei",
          "Yufu",
          "Yuhana",
          "Yuhaya",
          "Yuhiro",
          "Yuho",
          "Yui",
          "Yuiga",
          "Yuiha",
          "Yuiho",
          "Yuika",
          "Yuiki",
          "Yuiko",
          "Yuina",
          "Yuine",
          "Yuiri",
          "Yuisa",
          "Yuka",
          "Yukako",
          "Yukana",
          "Yukari",
          "Yukayo",
          "Yuki",
          "Yukia",
          "Yukie",
          "Yukiha",
          "Yukiho",
          "Yukika",
          "Yukiko",
          "Yukimi",
          "Yukina",
          "Yukine",
          "Yukino",
          "Yukio",
          "Yukisa",
          "Yukise",
          "Yukiyo",
          "Yuko",
          "Yuma",
          "Yumako",
          "Yume",
          "Yumeha",
          "Yumeho",
          "Yumeka",
          "Yumemi",
          "Yumena",
          "Yumeri",
          "Yumeto",
          "Yumi",
          "Yumie",
          "Yumika",
          "Yumiko",
          "Yumina",
          "Yumine",
          "Yumino",
          "Yumio",
          "Yumiyo",
          "Yuna",
          "Yune",
          "Yuni",
          "Yuno",
          "Yunoka",
          "Yunon",
          "Yuo",
          "Yuori",
          "Yura",
          "Yuri",
          "Yuriha",
          "Yurika",
          "Yuriko",
          "Yurima",
          "Yusa",
          "Yusana",
          "Yusato",
          "Yusuke",
          "Yuto",
          "Yutsuki",
          "Yutsuru",
          "Yuu",
          "Yuua",
          "Yuuga",
          "Yuuha",
          "Yuuhi",
          "Yuuho",
          "Yuui",
          "Yuuka",
          "Yuuki",
          "Yuuko",
          "Yuumi",
          "Yuuna",
          "Yuuno",
          "Yuuri",
          "Yuusa",
          "Yuuwa",
          "Yuuyu",
          "Yuya",
          "Yuyu",
          "Yuzu",
          "Yuzuha",
          "Yuzuho",
          "Yuzuka",
          "Yuzuki",
          "Yuzumi",
          "Yuzuru",
          "Yuzusa"
    ];

    for (let i = 0; i < totalGenerated; i++) {
      let link = "";
      let subDomain = randomSub[Math.floor(Math.random() * randomSub.length)].toLowerCase();
      let subDomain2 = user?.username.toLowerCase();
      
      if (modeLink === "hex") {
        const linkStr = await createLink();
        link = `${debug}https://${subDomain+subDomain2}.${domain === "0" ? domainList[Math.floor(Math.random() * domainList.length)] : domain}/${strToHex(linkStr)}`;
      } else if (modeLink === "binary") {
        const linkStr = await createLink();
        link = `${debug}https://${subDomain+subDomain2}.${domain === "0" ? domainList[Math.floor(Math.random() * domainList.length)] : domain}/${bin2uuid(linkStr)}`;
      } else if (modeLink === "base64") {
        const linkStr = await createLink();
        const linkBytes = new TextEncoder().encode(linkStr);
        link = `${debug}https://${subDomain+subDomain2}.${domain === "0" ? domainList[Math.floor(Math.random() * domainList.length)] : domain}/${base64UrlEncode(String.fromCharCode(...linkBytes))}`;
      }
      links.push(link);
    }

    setResult(links.join("\n")); // gabungkan semua link dengan newline
    setIsLoading(false);

    Swal.fire({
      icon: "success",
      title: "Links Generated",
      text: `Successfully generated ${totalGenerated} links.`,
      showConfirmButton: false,
      timer: 750,
    });
  };

  // shortener helper
  const shortLink = async () => {
    if (shortURL === '') {
      Swal.fire({
        icon: "error",
        title: "No Links",
        text: "Get Link dulu..",
        timer: 5000,
        showConfirmButton: false
      });
      return;
    }
    setIsLoadingShort(true);
    showLoadingSwal('Shortening...');
    try {

      if (shortURL === '0') {

        // Helper untuk acak 3 angka
        const acak_3_angka = () => Math.floor(100 + Math.random() * 900).toString();

        //random Names
        const names = ["Anna","Emma","Elizabeth","Minnie","Margaret","Ida","Alice","Bertha","Sarah","Annie","Clara","Ella","Florence","Cora","Martha","Laura","Nellie","Grace","Carrie","Maude","Mabel","Bessie","Jennie","Gertrude","Julia","Hattie","Edith","Mattie","Rose","Catherine","Lillian","Ada","Lillie","Helen","Jessie","Louise","Ethel","Lula","Myrtle","Eva","Frances","Lena","Lucy","Edna","Maggie","Pearl","Daisy","Fannie","Josephine","Dora","Rosa","Katherine","Agnes","Marie","Nora","May","Mamie","Blanche","Stella","Ellen","Nancy","Effie","Sallie","Nettie","Della","Lizzie","Flora","Susie","Maud","Mae","Etta","Harriet","Sadie","Caroline","Katie","Lydia","Elsie","Kate","Susan","Mollie","Alma","Addie","Georgia","Eliza","Lulu","Nannie","Lottie","Amanda","Belle","Charlotte","Rebecca","Ruth","Viola","Olive","Amelia","Hannah","Jane","Virginia","Emily","Matilda","Irene","Kathryn","Esther","Willie","Henrietta","Ollie","Amy","Rachel","Sara","Estella","Theresa","Augusta","Ora","Pauline","Josie","Lola","Sophia","Leona","Anne","Mildred","Ann","Beulah","Callie","Lou","Delia","Eleanor","Barbara","Iva","Louisa","Maria","Mayme","Evelyn","Estelle","Nina","Betty","Marion","Bettie","Dorothy","Luella","Inez","Lela","Rosie","Allie","Millie","Janie","Cornelia","Victoria","Ruby","Winifred","Alta","Celia","Christine","Beatrice","Birdie","Harriett","Mable","Myra","Sophie","Tillie","Isabel","Sylvia","Carolyn","Isabelle","Leila","Sally","Ina","Essie","Bertie","Nell","Alberta","Katharine","Lora","Rena","Mina","Rhoda","Mathilda","Abbie","Eula","Dollie","Hettie","Eunice","Fanny","Ola","Lenora","Adelaide","Christina","Lelia","Nelle","Sue","Johanna","Lilly","Lucinda","Minerva","Lettie","Roxie","Cynthia","Helena","Hilda","Hulda","Bernice","Genevieve","Jean","Cordelia","Marian","Francis","Jeanette","Adeline","Gussie","Leah","Lois","Lura","Mittie","Hallie","Isabella","Olga","Phoebe","Teresa","Hester","Lida","Lina","Winnie","Claudia","Marguerite","Vera","Cecelia","Bess","Emilie","John","Rosetta","Verna","Myrtie","Cecilia","Elva","Olivia","Ophelia","Georgie","Elnora","Violet","Adele","Lily","Linnie","Loretta","Madge","Polly","Virgie","Eugenia","Lucile","Lucille","Mabelle","Rosalie","Kittie","Meta","Angie","Dessie","Georgiana","Lila","Regina","Selma","Wilhelmina","Bridget","Lilla","Malinda","Vina","Freda","Gertie","Jeannette","Louella","Mandy","Roberta","Cassie","Corinne","Ivy","Melissa","Lyda","Naomi","Norma","Bell","Margie","Nona","Zella","Dovie","Elvira","Erma","Irma","Leota","William","Artie","Blanch","Charity","Lorena","Lucretia","Orpha","Alvina","Annette","Catharine","Elma","Geneva","Janet","Lee","Leora","Lona","Miriam","Zora","Linda","Octavia","Sudie","Zula","Adella","Alpha","Frieda","George","Joanna","Leonora","Priscilla","Tennie","Angeline","Docia","Ettie","Flossie","Hanna","Letha","Minta","Retta","Rosella","Adah","Berta","Elisabeth","Elise","Goldie","Leola","Margret","Adaline","Floy","Idella","Juanita","Lenna","Lucie","Missouri","Nola","Zoe","Eda","Isabell","James","Julie","Letitia","Madeline","Malissa","Mariah","Pattie","Vivian","Almeda","Aurelia","Claire","Dolly","Hazel","Jannie","Kathleen","Kathrine","Lavinia","Marietta","Melvina","Ona","Pinkie","Samantha","Susanna","Chloe","Donnie","Elsa","Gladys","Matie","Pearle","Vesta","Vinnie","Antoinette","Clementine","Edythe","Harriette","Libbie","Lilian","Lue","Lutie","Magdalena","Meda","Rita","Tena","Zelma","Adelia","Annetta","Antonia","Dona","Elizebeth","Georgianna","Gracie","Iona","Lessie","Leta","Liza","Mertie","Molly","Neva","Oma","Alida","Alva","Cecile","Cleo","Donna","Ellie","Ernestine","Evie","Frankie","Helene","Minna","Myrta","Prudence","Queen","Rilla","Savannah","Tessie","Tina","Agatha","America","Anita","Arminta","Dorothea","Ira","Luvenia","Marjorie","Maybelle","Mellie","Nan","Pearlie","Sidney","Velma","Clare","Constance","Dixie","Ila","Iola","Jimmie","Louvenia","Lucia","Ludie","Luna","Metta","Patsy","Phebe","Sophronia","Adda","Avis","Betsy","Bonnie","Cecil","Cordie","Emmaline","Ethelyn","Hortense","June","Louie","Lovie","Marcella","Melinda","Mona","Odessa","Veronica","Aimee","Annabel","Ava","Bella","Carolina","Cathrine","Christena","Clyde","Dena","Dolores","Eleanore","Elmira","Fay","Frank","Jenny","Kizzie","Lonnie","Loula","Magdalene","Mettie","Mintie","Peggy","Reba","Serena","Vida","Zada","Abigail","Celestine","Celina","Claudie","Clemmie","Connie","Daisie","Deborah","Dessa","Easter","Eddie","Emelia","Emmie","Imogene","India","Jeanne","Joan","Lenore","Liddie","Lotta","Mame","Nevada","Rachael","Robert","Sina","Willa","Aline","Beryl","Charles","Daisey","Dorcas","Edmonia","Effa","Eldora","Eloise","Emmer","Era","Gena","Henry","Iris","Izora","Lennie","Lissie","Mallie","Malvina","Mathilde","Mazie","Queenie","Rosina","Salome","Theodora","Therese","Vena","Wanda","Wilda","Altha","Anastasia","Besse","Bird","Birtie","Clarissa","Claude","Delilah","Diana","Emelie","Erna","Fern","Florida","Frona","Hilma","Joseph","Juliet","Leonie","Lugenia","Mammie","Manda","Manerva","Manie","Nella","Paulina","Philomena","Rae","Selina","Sena","Theodosia","Tommie","Una","Vernie","Adela","Althea","Amalia","Amber","Angelina","Annabelle","Anner","Arie","Clarice","Corda","Corrie","Dell","Dellar","Donie","Doris","Elda","Elinor","Emeline","Emilia","Esta","Estell","Etha","Fred","Hope","Indiana","Ione","Jettie","Johnnie","Josiephine","Kitty","Lavina","Leda","Letta","Mahala","Marcia","Margarette","Maudie","Maye","Norah","Oda","Patty","Paula","Permelia","Rosalia","Roxanna","Sula","Vada","Winnifred","Adline","Almira","Alvena","Arizona","Becky","Bennie","Bernadette","Camille","Cordia","Corine","Dicie","Dove","Drusilla","Elena","Elenora","Elmina","Ethyl","Evalyn","Evelina","Faye","Huldah","Idell","Inga","Irena","Jewell","Kattie","Lavenia","Leslie","Lovina","Lulie","Magnolia","Margeret","Margery","Media","Millicent","Nena","Ocie","Orilla","Osie","Pansy","Ray","Rosia","Rowena","Shirley","Tabitha","Thomas","Verdie","Walter","Zetta","Zoa","Zona","Albertina","Albina","Alyce","Amie","Angela","Annis","Carol","Carra","Clarence","Clarinda","Delphia","Dillie","Doshie","Drucilla","Etna","Eugenie","Eulalia","Eve","Felicia","Florance","Fronie","Geraldine","Gina","Glenna","Grayce","Hedwig","Jessica","Jossie","Katheryn","Katy","Lea","Leanna","Leitha","Leone","Lidie","Loma","Lular","Magdalen","Maymie","Minervia","Muriel","Neppie","Olie","Onie","Osa","Otelia","Paralee","Patience","Rella","Rillie","Rosanna","Theo","Tilda","Tishie","Tressa","Viva","Yetta","Zena","Zola","Abby","Aileen","Alba","Alda","Alla","Alverta","Ara","Ardelia","Ardella","Arrie","Arvilla","Augustine","Aurora","Bama","Bena","Byrd","Calla","Camilla","Carey","Carlotta","Celestia","Cherry","Cinda","Classie","Claudine","Clemie","Clifford","Clyda","Creola","Debbie","Dee","Dinah","Doshia","Ednah","Edyth","Eleanora","Electa","Eola","Erie","Eudora","Euphemia","Evalena","Evaline","Faith","Fidelia","Freddie","Golda","Harry","Helma","Hermine","Hessie","Ivah","Janette","Jennette","Joella","Kathryne","Lacy","Lanie","Lauretta","Leana","Leatha","Leo","Liller","Lillis","Louetta","Madie","Mai","Martina","Maryann","Melva","Mena","Mercedes","Merle","Mima","Minda","Monica","Nealie","Netta","Nolia","Nonie","Odelia","Ottilie","Phyllis","Robbie","Sabina","Sada","Sammie","Suzanne","Sybilla","Thea","Tressie","Vallie","Venie","Viney","Wilhelmine","Winona","Zelda","Zilpha","Adelle","Adina","Adrienne","Albertine","Alys","Ana","Araminta","Arthur","Birtha","Bulah","Caddie","Celie","Charlotta","Clair","Concepcion","Cordella","Corrine","Delila","Delphine","Dosha","Edgar","Elaine","Elisa","Ellar","Elmire","Elvina","Ena","Estie","Etter","Fronnie","Genie","Georgina","Glenn","Gracia","Guadalupe","Gwendolyn","Hassie","Honora","Icy","Isa","Isadora","Jesse","Jewel","Joe","Johannah","Juana","Judith","Judy","Junie","Lavonia","Lella","Lemma","Letty","Linna","Littie","Lollie","Lorene","Louis","Love","Lovisa","Lucina","Lynn","Madora","Mahalia","Manervia","Manuela","Margarett","Margaretta","Margarita","Marilla","Mignon","Mozella","Natalie","Nelia","Nolie","Omie","Opal","Ossie","Ottie","Ottilia","Parthenia","Penelope","Pinkey","Pollie","Rennie","Reta","Roena","Rosalee","Roseanna","Ruthie","Sabra","Sannie","Selena","Sibyl","Tella","Tempie","Tennessee","Teressa","Texas","Theda","Thelma","Thursa","Ula","Vannie","Verona","Vertie","Wilma"];

        // Ambil semua link dari result
        const links = (result || "").split("\n").filter(Boolean);

        if (links.length === 0) {
          Swal.fire({
            icon: "error",
            title: "No Links",
            text: "Get Link dulu.."
          });
          return;
        }

        let shortResults: string[] = [];
        for (let i = 0; i < links.length; i++) {
          let branchKey = keyBranchIO && keyBranchIO !== "random"
            ? keyBranchIO
            : [
                "key_live_fCi8upqGCVabSJbkaStGZkdfDCgekVsQ",
                "key_live_nzgYEbyNIRb37dtxWE8ukincruh8aLPf",
                "key_live_bAe0vkxGJRc3YjmH55BRHojiyvk5et9L"
              ][Math.floor(Math.random() * 3)];
          let myNameis = names[Math.floor(Math.random() * names.length)];
          const desktopUrl = links[i];
          const payload = {
            branch_key: branchKey,
            channel: "facebook",
            feature: "onboarding",
            campaign: "new product",
            data: {
              $marketing_title: `Live ${myNameis} ${acak_3_angka()}`,
              $canonical_identifier: "content/" + acak_3_angka(),
              $og_title: "🥵 🔥 " + myNameis + " : LIVE NOW 📽💖 !!",
              $og_description: `Watch ${myNameis} streaming now!`,
              $og_image_url: "https://static.cdninstagram.com/rsrc.php/v4/yK/r/-fFyD6YK6t6.png",
              $desktop_url: desktopUrl,
              $android_url: desktopUrl,
              $ios_url: desktopUrl
            }
          };

          try {
            const { data } = await axios.post("https://api2.branch.io/v1/url", payload, {
              headers: {
                "Content-Type": "application/json"
              }
            });
            shortResults.push(`https://l.wl.co/l?u=${data.url}` || "");
          } catch (err: any) {
            shortResults.push("ERROR");
          }
        }

        setResultShort(shortResults.join("\n"));
        Swal.fire({
          icon: "success",
          title: "Shortlink Created",
          text: "Shortened " + shortResults.length + " links.",
        });
      }

      if (shortURL === '1') {
        // Ambil semua link dari result
        const links = (result || "").split("\n").filter(Boolean);
        const domainList = [
          "friendsfb.pro",
          "fwbstars.com",
          "nkmteam.com",
          //"setboy.live",
          "smartvids.live",
        ];
        const trustedSub = [
          "camflare",
          "livevista",
          "hotstream",
          "camorbit",
          "showvibe",
          "flirtcast",
          "camglow",
          "streammatex",
          "chillcams",
          "peeklive",
          "camlust",
          "xstreamhub",
          "naughtyview",
          "camtease",
          "flirtpeek",
          "wildcams",
          "lustychat",
          "privateflare",
          "camheat",
          "intimlive"
        ];

        let shortResults: string[] = [];

        for (let i = 0; i < links.length; i++) {
          // generate random subdomain
          const trustedSubdomain = trustedSub[Math.floor(Math.random() * trustedSub.length)];

          // helper: generate unique shortcode
          function getShortV2(count: number, length: number) {
            const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
            const uniqueStrings = new Set<string>();

            while (uniqueStrings.size < count) {
              let randomString = "";
              for (let j = 0; j < length; j++) {
                randomString += chars.charAt(Math.floor(Math.random() * chars.length));
              }
              uniqueStrings.add(randomString);
            }

            return Array.from(uniqueStrings);
          }

          // helper: extract error message
          function getErrorMessage(error: unknown): string {
            if (axios.isAxiosError(error)) {
              return error.response?.data?.message ?? error.message ?? 'Axios error';
            } else if (error instanceof Error) {
              return error.message;
            } else {
              return String(error);
            }
          }

          let urls = '';
          let api: any = null;

          try {
            if (encoderPostplay === "1") {
              // encoder type 1 → random shortcode
              urls = getShortV2(1, 7)[0];
              api = await axios.post('/api/postplay', {
                url: links[i].trim(),
                img: imgPostplay,
                title: titlePostplay || 'Title Default',
                descr: descPostplay || null,
                encode: urls,
                userId: user?.username
              });

            } else if (encoderPostplay === "2") {
              // encoder type 2 → custom encode
              urls = encodePostplay(`${links[i].trim()},${titlePostplay},${descPostplay},${imgPostplay}`);
              api = await axios.post('/api/postplay', {
                url: links[i].trim(),
                img: imgPostplay,
                title: titlePostplay || 'Untitled',
                descr: descPostplay || null,
                encode: urls,
                userId: user?.username
              });

            }

            // push hasil short link jika API sukses
            if (api?.data?.status === 'ok') {
              const domain = domainList[Math.floor(Math.random() * domainList.length)];
              const getdomain = shortDomain === "0" ? domain : shortDomain;
              shortResults.push(`https://${trustedSubdomain}.${getdomain}/R/${urls}`);
            }

          } catch (error: unknown) {
            // tampilkan Swal dan tunggu user klik OK
            const msg = getErrorMessage(error);
            await Swal.fire({
              title: 'Error Short Link',
              text: msg,
              icon: 'warning',
              confirmButtonText: 'OK'
            });
          }

          // delay kecil supaya loop tidak terlalu cepat
          await new Promise(res => setTimeout(res, 100));
        }

        setResultShort(shortResults.join("\n"));

        Swal.fire({
          icon: "success",
          title: "Shortlink Created",
          text: "Shortened " + shortResults.length + " links.",
        });

      }

      if (shortURL === '2') {
        // Ambil semua link dari result
        const links = (result || "").split("\n").filter(Boolean);

        if (links.length === 0) {
          Swal.fire({
            icon: "error",
            title: "No Links",
            text: "Get Link dulu.."
          });
          return;
        }

        let shortResults: string[] = [];
        for (let i = 0; i < links.length; i++) {
          try {
            const { data } = await axios.post("/api/short/ix.sk", {
              url: links[i]
            }, {
              headers: {
                "Content-Type": "application/json"
              }
            });

            shortResults.push(data.shortUrl || "");

          } catch (err: any) {
            shortResults.push("ERROR");
          }
        }

        setResultShort(shortResults.join("\n"));
        Swal.fire({
          icon: "success",
          title: "Shortlink Created",
          text: "Shortened " + shortResults.length + " links.",
        });
      }

    } catch (err: any) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Shortlink Failed",
        text: err.response?.data || "Unknown error",
      });
    } finally {
      setIsLoadingShort(false);
      closeSwal();
    }
  };

  // trigger image option
  useEffect(() => {
    if (shortURL === "1") {
      setImgPostplayMode('1');
    } else {
      setImgPostplayMode('');
    }
  }, [shortURL]);

  // handle image upload
  const uploadFromDrag = async (file: any) => {
    const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Create image element to draw on canvas
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = dataUrl;
      });

      // Draw to canvas to convert to JPEG (preserves size)
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');
      ctx.drawImage(img, 0, 0);

      // Convert canvas to JPEG blob
      const jpegBlob: Blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b as Blob), 'image/jpeg', 0.92)
      );

      // Prepare FormData and upload to your API route
      const formData = new FormData();
      // give a filename with .jpg so server can save as jpeg
      formData.append('file', jpegBlob, `${Date.now()}.jpeg`);

      const { data } = await axios.post('https://cdn.balanesohib.eu.org/api/upload-img', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Expect the API to return the public URL (e.g. { url: '/uploads/xxxx.jpg' })
      const publicUrl = data?.file?.url || '';
      setImgPostplayMode('0'); // switch to URL mode to show the returned URL in the input
      if (!publicUrl) {
        throw new Error('Upload succeeded but server did not return a URL');
      }

      setImgPostplay(publicUrl);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const imageUrl = URL.createObjectURL(file);
    setPreview(imageUrl);
    setFileName(file.name);

    // Show loading
    showLoadingSwal('Uploading image...');

    try {
      // Read file as data URL
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Create image element to draw on canvas
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = dataUrl;
      });

      // Draw to canvas to convert to JPEG (preserves size)
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');
      ctx.drawImage(img, 0, 0);

      // Convert canvas to JPEG blob
      const jpegBlob: Blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b as Blob), 'image/jpeg', 0.92)
      );

      // Prepare FormData and upload to your API route
      const formData = new FormData();
      // give a filename with .jpg so server can save as jpeg
      formData.append('file', jpegBlob, `${Date.now()}.jpeg`);

      const { data } = await axios.post('https://cdn.balanesohib.eu.org/api/upload-img', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Expect the API to return the public URL (e.g. { url: '/uploads/xxxx.jpg' })
      const publicUrl = data?.file?.url || '';
      if (!publicUrl) {
        throw new Error('Upload succeeded but server did not return a URL');
      }

      setImgPostplay(publicUrl);
      setImgPostplayMode('0'); // switch to URL mode to show the returned URL in the input
      Swal.fire({
        icon: 'success',
        title: 'Upload Successful',
        text: 'Image uploaded and saved as JPEG.',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err: any) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: err?.message || 'Unknown error',
      });
    } finally {
      closeSwal();
      // reset the file input value so same file can be uploaded again if needed
      if (e.target) e.target.value = '';
    }
  };

  const handleFile = (file : any) => {
    if (file && file.type.startsWith("image/")) {
      setFileName(file.name);
      setPreview(URL.createObjectURL(file));
      uploadFromDrag(file);
    } else {
      alert("Hanya file gambar yang diperbolehkan!");
    }
  };

  const handleDrop = (e : any) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDragOver = (e : any) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e : any) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  if (isLoading || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 text-white">
        <Lottie animationData={loadingAnim} loop className="w-100 h-100" />
      </div>
    );
  }
  // DASHBOARD
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col items-center p-6">
      {/* Topbar */}
      <div className="w-full max-w-xl flex justify-between items-center bg-white dark:bg-gray-800 shadow-md p-4 rounded-xl mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <UserCircle className="w-5 h-5 text-blue-500" />
          <span className="font-serif truncate max-w-[150px]">{user?.username}</span>
        </div>
        <div className="flex items-center space-x-6">
          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle Dark Mode"
            className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            {darkMode ? <Sun className="text-yellow-400" /> : <Moon className="text-gray-600" />}
          </button>
          <button
            onClick={logout}
            className="flex items-center text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-600"
          >
            <LogOut className="w-5 h-5 mr-1" />
            
          </button>
        </div>
      </div>

      {/* Option Links */}
      <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 flex flex-wrap md:flex-nowrap items-center gap-4">
        <div className="flex flex-col min-w-[200px]">
          <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
            Network
          </label>
          <select
            value={network}
            onChange={(e) => setNetwork(e.target.value)}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="GLB">GLOBAL</option>
            <option value="IMO">iMonetizeIt</option>
            <option value="TF">Trafee</option>
            <option value="LP">Lospollos</option>
          </select>
        </div>

        {/* Debug Option */}
        <div className="flex flex-col min-w-[200px]">
          <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
            Debugger
          </label>
          <select
            value={debug}
            onChange={(e) => setDebug(e.target.value)}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="">---</option>
            <option value="https://l.wl.co/l?u=">l.wl.co</option>
          </select>
        </div>

        {/* Total generated link */}
        <div className="flex flex-col min-w-[50px]">
          <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
            Total Links
          </label>
          <input
            type="number"
            min={1}
            max={1000}
            value={totalGenerated}
            onChange={(e) => setTotalGenerated(Number(e.target.value))}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
        </div>

      </div>

      {/* Option Domain&Link */}
      <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 flex flex-wrap md:flex-nowrap items-center gap-4 mt-4">
        {/* Domain */}
        <div className="flex flex-col min-w-[200px]">
          <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
            Domain
          </label>
            <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
            <option value="0">{'{RANDOM DOMAIN}'}</option>
            <option value="friendsfb.pro">friendsfb.pro</option>
            <option value="fwbstars.com">fwbstars.com</option>
            <option value="nkmteam.com">nkmteam.com</option>
            <option hidden value="setboy.live">setboy.live</option>
            <option value="smartvids.live">smartvids.live</option>
            </select>
        </div>

        {/* Mode Link */}
        <div className="flex flex-col min-w-[200px]">
          <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
            Link
          </label>
          <select
            value={modeLink}
            onChange={(e) => setModeLink(e.target.value)}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="hex">hex</option>
            <option value="binary">binary</option>
            <option value="base64">base64</option>
          </select>
        </div>
        
        {/* Button short! */}
        <div className="flex flex-col justify-end min-w-[100px]">
          <label className="invisible mb-1">Action</label>
          <button
            onClick={generateLink}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition-colors whitespace-nowrap w-full"
          >
            {isLoading ? "..." : "Get"}
          </button>
        </div>

      </div>

      {/* Option Short URL */}
      <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 flex flex-wrap md:flex-nowrap items-center gap-4 mt-4">
        
        {/* Domain */}
        <div className="flex flex-col min-w-[200px]">
          <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
            Short Domain
          </label>
            <select
            value={shortDomain}
            onChange={(e) => setShortDomain(e.target.value)}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
            <option value="0">{'{RANDOM DOMAIN}'}</option>
            <option value="friendsfb.pro">friendsfb.pro</option>
            <option value="fwbstars.com">fwbstars.com</option>
            <option value="nkmteam.com">nkmteam.com</option>
            <option hidden value="setboy.live">setboy.live</option>
            <option value="smartvids.live">smartvids.live</option>
            </select>
        </div>
        
        {/* Opsi Shortener */}
        <div className="flex flex-col min-w-[200px]">
          <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
            Shortener
          </label>
            <select
            value={shortURL}
            onChange={(e) => setShortURL(e.target.value)}
            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
            <option value="">--</option>
            <option hidden value="0">branch.io</option>
            <option value="1">postplay</option>
            <option value="2">ix.sk</option>
            </select>
        </div>

        {/* Tombol Short */}
        <div className="flex flex-col justify-end min-w-[100px]">
          <label className="invisible mb-1">Action</label>
          <button
            onClick={shortLink}
            disabled={isLoadingShort}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition-colors whitespace-nowrap w-full"
          >
            {isLoadingShort ? "Shortening..." : "Short"}
          </button>
        </div>

      </div>

      {/* Encoder untuk postplay */}
        { shortURL === "1" && (
          <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 flex flex-wrap md:flex-nowrap items-center gap-4 mt-4">
            
            {/* Encoder */}
            <div className="flex flex-col min-w-[100px]">
              <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
                Encoder
              </label>
              <select
                value={encoderPostplay}
                onChange={(e) => setEncoderPostplay(e.target.value)}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                <option value="1">V1</option>
                <option value="2">V2</option>
                {/* <option value="3">V3</option> */}
              </select>
            </div>

            {/* Postplay Config */}
            <div className="flex flex-col min-w-[120px]">
              <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
                Title
              </label>
              <input
                type="text"
                placeholder="{ title }"
                value={titlePostplay}
                onChange={(e) => setTitlePostplay(e.target.value)}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="flex flex-col min-w-[120px]">
              <label className="mb-2 text-gray-700 dark:text-gray-300 font-medium">
                Description
              </label>
              <input
                type="text"
                placeholder="{ description }"
                value={descPostplay}
                onChange={(e) => setDescPostplay(e.target.value)}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="flex flex-col min-w-[144px]">
              <label className="mb-2 text-gray-700 dark:text-gray-300 font-medium">
                Image
              </label>
              <select
              value={imgPostplayMode}
              onChange={(e) => setImgPostplayMode(e.target.value)}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="0">URL</option>
              <option value="1">UPLOAD</option>
            </select>
            </div>
            

          </div>
        )}

      {/* Option Short Selector */}

        {/* Opsi key branch.io */}
        { shortURL === "0" && (
          <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 flex flex-wrap md:flex-nowrap items-center gap-4 mt-4">
          <div className="flex flex-col min-w-[160px]">
            <label className="mb-1 text-gray-700 dark:text-gray-300 font-medium">
              Key
            </label>
            <select
              value={keyBranchIO}
              onChange={(e) => setKeyBranchIO(e.target.value)}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="random">{"{ RANDOM KEY }"}</option>
              <option value="key_live_fCi8upqGCVabSJbkaStGZkdfDCgekVsQ">key_live_fCi8upqGCVabSJbkaStGZkdfDCgekVsQ</option>
              <option value="key_live_nzgYEbyNIRb37dtxWE8ukincruh8aLPf">key_live_nzgYEbyNIRb37dtxWE8ukincruh8aLPf</option>
              <option value="key_live_bAe0vkxGJRc3YjmH55BRHojiyvk5et9L">key_live_bAe0vkxGJRc3YjmH55BRHojiyvk5et9L</option>

            </select>
          </div>
          </div>
        )}

        {/* opsi postplay */}
        {/* { shortURL === "1" && (
          <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 flex flex-wrap md:flex-nowrap items-center gap-4 mt-4">
            <div className="flex flex-col min-w-[160px]">
              <label className="mb-2 text-gray-700 dark:text-gray-300 font-medium">
                Title
              </label>
              <input
                type="text"
                placeholder="{ title }"
                value={titlePostplay}
                onChange={(e) => setTitlePostplay(e.target.value)}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="flex flex-col min-w-[160px]">
              <label className="mb-2 text-gray-700 dark:text-gray-300 font-medium">
                Description
              </label>
              <input
                type="text"
                placeholder="{ description }"
                value={descPostplay}
                onChange={(e) => setDescPostplay(e.target.value)}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="flex flex-col min-w-[160px]">
              <label className="mb-2 text-gray-700 dark:text-gray-300 font-medium">
                Image
              </label>
              <select
              value={imgPostplayMode}
              onChange={(e) => setImgPostplayMode(e.target.value)}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="0">URL</option>
              <option value="1">UPLOAD</option>
            </select>
            </div>
          </div>
        )} */}

      {/* UPLOAD GAMBAR */}
      { imgPostplayMode === "0" && (
        <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 flex flex-wrap md:flex-nowrap items-center gap-4 mt-4">
          <div className="flex flex-col min-w-full">
            <label className="mb-2 text-gray-700 dark:text-gray-300 font-medium">
              URL Image
            </label>
            <input
              type="text"
              placeholder="https://pbs.twimg.com/media/GzXvDl1aMAA5cz1?format=png&name=small"
              value={imgPostplay}
              onChange={(e) => setImgPostplay(e.target.value)}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
        </div>
      )}

      { imgPostplayMode === "1" && (
        <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8 mt-6">
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all duration-300 ${
              isDragging
                ? "border-indigo-500 bg-indigo-50 dark:bg-gray-700"
                : "border-gray-300 dark:border-gray-600 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-gray-700"
            }`}
            onClick={() => {
              const el = document.getElementById("file-upload") as HTMLInputElement | null;
              el?.click();
            }}
          >

            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="w-32 h-32 object-cover rounded-lg shadow-md mb-3 transition-transform hover:scale-105"
              />
            ) : (
              <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mb-3" />
            )}

            <div className="text-center">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                {preview ? fileName : "Klik atau tarik gambar ke sini"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                PNG, JPG, JPEG (maks. 5MB)
              </p>
            </div>

            <input
              id="file-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

          {/* </label> */}
          </div>
        </div>
      )}

      {/* Result - Show whichever is latest */}
      <div className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 mt-4">
        <label className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">
          Generated Link
        </label>
        <textarea
          wrap="off"
          value={resultShort || result || ""}
          readOnly
          rows={4}
          onClick={() => {
            navigator.clipboard.writeText(resultShort ||result || "");
            Swal.fire({
              icon: "success",
              title: "Copied to Clipboard",
              text: "Link has been copied to clipboard.",
              showConfirmButton: false,
              timer: 1000,
            });
          }}
          className="w-full p-3 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none border-0"
          placeholder="Hasil link akan muncul di sini..."
        />
      </div>

      {/* Shortened URL */}
      <div hidden className="w-full max-w-xl bg-white dark:bg-gray-800 shadow-md rounded-xl p-6 mt-4">
        <label className="block mb-2 text-gray-700 dark:text-gray-300 font-medium">
          Shortened Link
        </label>
        <textarea
          wrap="off"
          value={resultShort || ""}
          readOnly
          rows={4}
          onClick={() => {
            navigator.clipboard.writeText(resultShort || "");
            Swal.fire({
              icon: "success",
              title: "Copied to Clipboard",
              text: "Link has been copied to clipboard.",
              showConfirmButton: false,
              timer: 1000,
            });
          }}
          className="w-full p-3 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none border-0"
          placeholder="Hasil link akan muncul di sini..."
        />
      </div>

      {/* Footer */}
      <footer className="mt-6 text-gray-500 dark:text-gray-400">
        <p>Powered by BalaneSöhib &copy; 2025 All rights reserved.</p>
      </footer>
    </div>
  );

}