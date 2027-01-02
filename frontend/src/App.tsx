import { useState } from "react";
import { DonorPortal } from "./pages/DonorPortal";
import { AdminVerificationPanel } from "../admin-ui/AdminVerificationPanel";

type Language = "EN" | "OM" | "AM";

const translations: Record<
  Language,
  {
    brand: string;
    homeBtn: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    trust1Title: string;
    trust1Desc: string;
    trust2Title: string;
    trust2Desc: string;
    trust3Title: string;
    trust3Desc: string;
    hadith1Translation: string;
    hadith1Source: string;
    hadith2Translation: string;
    hadith2Source: string;
    iftarTitle: string;
    iftarBody: string;
    needsTitle: string;
    needsBody: string;
    tagHealth: string;
    tagTransport: string;
    tagIftar: string;
    howTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    donorCardTitle: string;
    donorCardDesc: string;
    donorCardBtn: string;
    adminCardTitle: string;
    adminCardDesc: string;
    adminCardBtn: string;
    feedTitle: string;
    anonLabel: string;
    verifiedBadge: string;
    closingMsg: string;
    footerNote: string;
  }
> = {
  EN: {
    brand: "Sadaqah Tracker",
    homeBtn: "← Home",
    welcomeTitle: "Assalamu Alaikum Warahmatullahi Wabarakatuh",
    welcomeSubtitle:
      "Transparent charity & pledge tracking with receipt verification, automatic goal closure, and redacted delivery proof.",
    trust1Title: "100% Receipt-Verified",
    trust1Desc: "Every pledge is checked by an admin before it counts toward the goal.",
    trust2Title: "Privacy-First Proof",
    trust2Desc: "Donor names stay anonymous and receipts are redacted to protect student dignity.",
    trust3Title: "Auto-Closed Goals",
    trust3Desc: "Campaigns close automatically once the target amount is reached.",
    hadith1Translation: "“Charity (Sadaqah) does not decrease wealth.”",
    hadith1Source: "— Sahih Muslim 2588",
    hadith2Translation: "“Whoever feeds a fasting person will have a reward like theirs.”",
    hadith2Source: "— Sunan al-Tirmidhi 807",
    iftarTitle: "One Campus Family — Sharing Iftar Together",
    iftarBody:
      "Here at the university, we are away from our families—but we are brothers and sisters to one another. Let's share Iftar together, support students in need, and enjoy this blessed time as one family.",
    needsTitle: "Standing Together Through Campus Challenges",
    needsBody:
      "On campus, any brother or sister can face sudden challenges—whether it's medical and health needs, urgent transport, or other daily essentials. Supporting one another turns small acts of Sadaqah into real relief.",
    tagHealth: "🏥 Health & Medical",
    tagTransport: "🚌 Transport",
    tagIftar: "🌙 Campus Iftar & Needs",
    howTitle: "How It Works",
    step1Title: "1. Choose a Need",
    step1Desc: "Pick a verified campus campaign (Iftar, medical, or transport).",
    step2Title: "2. Pledge & Upload Proof",
    step2Desc: "Donate via local transfer and upload the receipt screenshot anonymously.",
    step3Title: "3. Verify & Deliver",
    step3Desc: "An admin verifies the receipt and posts redacted delivery proof.",
    donorCardTitle: "Donor Portal",
    donorCardDesc:
      "Browse verified campaigns, check live progress, and submit your pledge with receipt proof.",
    donorCardBtn: "Go to Donor Portal →",
    adminCardTitle: "Admin Verification",
    adminCardDesc:
      "Review pending receipts, verify pledges, and mark completed campaigns as delivered.",
    adminCardBtn: "Go to Admin Verification →",
    feedTitle: "Recent Verified Pledges (Anonymous)",
    anonLabel: "Anonymous Donor",
    verifiedBadge: "Verified",
    closingMsg:
      "JazakAllahu Khair for standing with your fellow students at Jimma University.",
    footerNote: "Sadaqah Tracker · Group 4 · Built for transparent, privacy-first campus charity.",
  },
  OM: {
    brand: "Sadaqah Tracker",
    homeBtn: "← Mana",
    welcomeTitle: "Assalamu Alaikum Warahmatullahi Wabarakatuh",
    welcomeSubtitle:
      "Hordoffii sadaqaa fi waadaa iftoomina qabu: mirkaneessa nagahee, cufamuu galmaa ofumaa, fi ragaa gahumsaa.",
    trust1Title: "Nagaheedhaan Mirkaneeffama",
    trust1Desc: "Waadaan hundi galma keessatti osoo hin lakkaa'amin bulchiinsaan ni mirkaneeffama.",
    trust2Title: "Iccitiin Eegamaadha",
    trust2Desc: "Maqaan arjoomaa dhokataadha; nagaheenis kabaja barattootaa eeguuf ni haguugama.",
    trust3Title: "Cufamuu Galmaa Ofumaa",
    trust3Desc: "Duulli yeroo hanga barbaadamu ga'u ofumaan ni cufama.",
    hadith1Translation: "“Sadaqaan qabeenya hin hir'isu.”",
    hadith1Source: "— Sahih Muslim 2588",
    hadith2Translation: "“Namni nama soomaa jiru tokko ifxaarsiise, mindaa isaa fakkaatu argata.”",
    hadith2Source: "— Sunan al-Tirmidhi 807",
    iftarTitle: "Maatii Yuunivarsiitii Tokko — Ifxaara Waliin Qooddachuu",
    iftarBody:
      "As yuunivarsiitii keessatti maatii keenya irraa fagaannee jirra—garuu waliif obboleessaafi obboleettiidha. Kottaa ifxaara waliin haa qooddannu, barattoota rakkatan haa gargaarru, akka maatii tokkoottis yeroo eebbifamaa kana waliin haa dabarsinu.",
    needsTitle: "Rakkoolee Yuunivarsiitii Keessatti Wal-Gargaaruu",
    needsBody:
      "Yuunivarsiitii keessatti obboleessi ykn obboleettiin kamiyyuu rakkoolee tasaa—kanneen akka dhimma fayyaa fi yaalaa, geejjiba ariifachiisaa, ykn barbaachisummaa jireenya guyyaa guyyaa—mudachuu danda'u. Wal-gargaaruun keenya sadaqaa xiqqoo gara furmaata guddaatti jijjiira.",
    tagHealth: "🏥 Fayyaa fi Yaala",
    tagTransport: "🚌 Geejjiba",
    tagIftar: "🌙 Ifxaara fi Barbaachisummaa",
    howTitle: "Akkamitti Hojjeta?",
    step1Title: "1. Barbaachisummaa Filadhu",
    step1Desc: "Duula yuunivarsiitii mirkaneeffame (ifxaara, yaala, ykn geejjiba) filadhu.",
    step2Title: "2. Waadaa fi Nagahee Ergi",
    step2Desc: "Maallaqa ergiitii ragaa nagahee dhoksaadhaan ol-kaa'i.",
    step3Title: "3. Mirkaneessi fi Gahi",
    step3Desc: "Bulchiinsi nagahee mirkaneessee ragaa gahumsaa haguugame maxxansa.",
    donorCardTitle: "Kutaa Arjoomaa",
    donorCardDesc:
      "Duulota mirkaneeffaman ilaali, guddina kallattii hordofi, waadaa kee ragaa nagahee waliin galchi.",
    donorCardBtn: "Gara Kutaa Arjoomaa Deemi →",
    adminCardTitle: "Mirkaneessa Bulchiinsaa",
    adminCardDesc:
      "Nagaheewwan eegaa jiran gamaaggami, waadaawwan mirkaneessi, fi duulota xumuraman galmeessi.",
    adminCardBtn: "Gara Mirkaneessa Bulchiinsaa Deemi →",
    feedTitle: "Waadaawwan Mirkaneeffaman Dhihoo (Dhoksaa)",
    anonLabel: "Arjoomaa Dhoksaa",
    verifiedBadge: "Mirkaneeffame",
    closingMsg:
      "JazaakAllaahu Khayran barattoota Yuunivarsiitii Jimmaa waliin dhaabbachuu keessaniif.",
    footerNote: "Sadaqah Tracker · Garee 4 · Sadaqaa yuunivarsiitii iftoominaa fi iccitii qabuuf ijaarame.",
  },
  AM: {
    brand: "ሰደቃ ትራከር",
    homeBtn: "← መነሻ",
    welcomeTitle: "Assalamu Alaikum Warahmatullahi Wabarakatuh",
    welcomeSubtitle:
      "ግልጽ የሆነ የበጎ አድራጎት እና የቃል ኪዳን ክትትል ከደረሰኝ ማረጋገጫ፣ ራስ-ሰር የግብ መዝጊያ እና የደረሰ ማረጋገጫ ጋር።",
    trust1Title: "በደረሰኝ የተረጋገጠ",
    trust1Desc: "እያንዳንዱ ልገሳ ወደ ግቡ ከመቆጠሩ በፊት በአስተዳዳሪ ይረጋገጣል።",
    trust2Title: "ሚስጥራዊነትን የሚጠብቅ",
    trust2Desc: "የለጋሾች ስም ስውር ሆኖ ይቆያል፤ ደረሰኞችም የእማኞችን ክብር ለመጠበቅ ይሸፈናሉ።",
    trust3Title: "ራስ-ሰር የግብ መዝጊያ",
    trust3Desc: "ዘመቻዎች የሚፈለገው መጠን ሲደርስ በራስ-ሰር ይዘጋሉ።",
    hadith1Translation: "«ሰደቃ ሀብትን አይቀንስም።»",
    hadith1Source: "— ሳሂህ ሙስሊም 2588",
    hadith2Translation: "«ጾመኛን ያስፈጠረ ሰው የእርሱን የሚመስል ምንዳ ያገኛል።»",
    hadith2Source: "— ሱነን አል-ቲርሚዚ 807",
    iftarTitle: "የአንድ ዩኒቨርሲቲ ቤተሰብ — ኢፍጣርን በጋራ መካፈል",
    iftarBody:
      "እዚህ ዩኒቨርሲቲ ውስጥ ከቤተሰቦቻችን ርቀን እንገኛለን—ነገር ግን እርስ በርሳችን ወንድማማቾችና እህትማማቾች ነን። አብረን ኢፍጣር እንካፈል፣ የተቸገሩ ተማሪዎችን እንደግፍ፣ እና ይህንን የተባረከ ጊዜ እንደ አንድ ቤተሰብ አብረን እናሳልፍ።",
    needsTitle: "በዩኒቨርሲቲ ችግሮች ውስጥ እርስ በርስ መደጋገፍ",
    needsBody:
      "በዩኒቨርሲቲ ውስጥ ማንኛውም ወንድም ወይም እህት ድንገተኛ ችግሮች—እንደ የጤና እና የህክምና ፍላጎቶች፣ አስቸኳይ ትራንስፖርት ወይም ሌሎች የዕለት ተዕለት ፍላጎቶች—ሊያጋጥሙት ይችላሉ። እርስ በርስ መደጋገፋችን ትንሹን ሰደቃ ወደ ትልቅ እፎይታ ይለውጠዋል።",
    tagHealth: "🏥 ጤና እና ህክምና",
    tagTransport: "🚌 ትራንስፖርት",
    tagIftar: "🌙 ኢፍጣር እና ሌሎች ፍላጎቶች",
    howTitle: "እንዴት ይሰራል?",
    step1Title: "1. ፍላጎት ይምረጡ",
    step1Desc: "የተረጋገጠ የዩኒቨርሲቲ ዘመቻ (ኢፍጣር፣ ህክምና ወይም ትራንስፖርት) ይምረጡ።",
    step2Title: "2. ይለግሱና ደረሰኝ ይላኩ",
    step2Desc: "በአካባቢያዊ ዝውውር ለግሰው ደረሰኙን በስውር ይላኩ።",
    step3Title: "3. ማረጋገጫ እና አቅርቦት",
    step3Desc: "አስተዳዳሪ ደረሰኙን አረጋግጦ የደረሰ ማረጋገጫውን ይለጥፋል።",
    donorCardTitle: "የለጋሾች ፖርታል",
    donorCardDesc:
      "የተረጋገጡ ዘመቻዎችን ይመልከቱ፣ የቀጥታ እድገትን ይከታተሉ እና ቃል ኪዳንዎን ከደረሰኝ ጋር ያስገቡ።",
    donorCardBtn: "ወደ ለጋሾች ፖርታል ይሂዱ →",
    adminCardTitle: "የአስተዳዳሪ ማረጋገጫ",
    adminCardDesc:
      "በመጠባበቅ ላይ ያሉ ደረሰኞችን ይገምግሙ፣ ቃል ኪዳኖችን ያረጋግጡ እና የተጠናቀቁ ዘመቻዎችን ይመዝግቡ።",
    adminCardBtn: "ወደ አስተዳዳሪ ማረጋገጫ ይሂዱ →",
    feedTitle: "የቅርብ ጊዜ የተረጋገጡ ልገሳዎች (ስውር)",
    anonLabel: "ስም አልባ ለጋሽ",
    verifiedBadge: "ተረጋግጧል",
    closingMsg:
      "በጅማ ዩኒቨርሲቲ ከወንድም እህቶችዎ ጎን ስለቆሙ ጀዛኩሙላሁ ኸይር።",
    footerNote: "ሰደቃ ትራከር · ቡድን 4 · ግልጽና ሚስጥራዊነትን ለሚጠብቅ የዩኒቨርሲቲ በጎ አድራጎት የተገነባ።",
  },
};

export default function App() {
  const [view, setView] = useState<"home" | "donor" | "admin">(() => { const p = new URLSearchParams(window.location.search); if (p.get("view") === "admin") return "admin"; if (p.has("campaign") || p.get("view") === "donor") return "donor"; return "home"; });
  const [language, setLanguage] = useState<Language>("EN");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpCategory, setHelpCategory] = useState("medical");
  const [helpDesc, setHelpDesc] = useState("");
  const [helpContact, setHelpContact] = useState("");
  const [helpPrivate, setHelpPrivate] = useState(true);
  const [helpStatus, setHelpStatus] = useState<string | null>(null);
  const [helpSubmitting, setHelpSubmitting] = useState(false);

  const submitHelpRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!helpDesc.trim() || !helpContact.trim()) {
      setHelpStatus("Please describe your need and provide a contact (phone or Telegram).");
      return;
    }
    setHelpSubmitting(true);
    setHelpStatus(null);
    try {
      const apiBase = ((import.meta as any).env?.VITE_API_URL || (import.meta as any).env?.VITE_API_BASE_URL || "https://sadaqah-tracker-api.onrender.com").replace(/\/api\/?$/, "");
      const res = await fetch(`${apiBase}/api/help-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: helpCategory,
          description: helpDesc.trim(),
          contact_info: helpContact.trim().replace(/^@+/, "@"),
          keep_private: helpPrivate,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setHelpDesc("");
      setHelpContact("");
      setHelpStatus("Your request was sent privately to the verification committee.");
    } catch {
      setHelpStatus("Could not send request right now. Please try again.");
    } finally {
      setHelpSubmitting(false);
    }
  };

  const t = translations[language];
  const bgMain = isDarkMode ? "#0f172a" : "#f3f4f6";
  const textMain = isDarkMode ? "#f8fafc" : "#111827";
  const cardBg = isDarkMode ? "#1e293b" : "#ffffff";
  const cardBorder = isDarkMode ? "#334155" : "#e2e8f0";
  const mutedText = isDarkMode ? "#cbd5e1" : "#475569";

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        minHeight: "100vh",
        backgroundColor: bgMain,
        color: textMain,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Top Navigation Bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backgroundColor: "#0F172A",
          color: "#ffffff",
          padding: "10px 14px",
          display: "flex",
          flexWrap: "nowrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.12)",
        }}
      >
        <div
          onClick={() => setView("home")}
          style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}
        >
          <span style={{ fontSize: "0.95rem", fontWeight: 700, whiteSpace: "nowrap" }}>
            🌙 {t.brand}
          </span>
          <span
            style={{
              fontSize: "0.7rem",
              backgroundColor: "rgba(255,255,255,0.2)",
              padding: "2px 8px",
              borderRadius: "12px",
              fontWeight: 600,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            Group 4
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0, flexWrap: "nowrap" }}>
          {view !== "home" && (
            <button
              onClick={() => setView("home")}
              style={{
                background: "rgba(255,255,255,0.14)",
                color: "#ffffff",
                border: "1px solid rgba(255,255,255,0.2)",
                padding: "5px 10px",
                borderRadius: "6px",
                fontSize: "0.78rem",
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {t.homeBtn}
            </button>
          )}

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            style={{
              backgroundColor: "rgba(255,255,255,0.14)",
              color: "#ffffff",
              border: "1px solid rgba(255,255,255,0.2)",
              padding: "5px 8px",
              borderRadius: "6px",
              fontSize: "0.78rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <option value="EN" style={{ color: "#0f172a" }}>EN</option>
            <option value="OM" style={{ color: "#0f172a" }}>OM</option>
            <option value="AM" style={{ color: "#0f172a" }}>AM</option>
          </select>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            style={{
              background: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.2)",
              color: "#ffffff",
              padding: "5px 8px",
              borderRadius: "6px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Toggle Day/Night Mode"
            aria-label="Toggle Day/Night Mode"
          >
            {isDarkMode ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, width: "100%", maxWidth: "1040px", margin: "24px auto", padding: "0 20px 32px" }}>
        {view === "home" && (
          <div style={{ display: "grid", gap: "20px" }}>
            {/* Welcome Hero Banner */}
            <div
              style={{
                backgroundColor: "#0F172A",
                color: "#ffffff",
                borderRadius: "16px",
                padding: "28px 24px",
                textAlign: "center",
                boxShadow: "0 4px 14px rgba(15, 118, 110, 0.2)",
              }}
            >
              <h1 style={{ margin: "0 0 8px 0", fontSize: "1.75rem", fontWeight: 700 }}>
                {t.welcomeTitle}
              </h1>
              <p style={{ margin: "0 auto 20px", maxWidth: "680px", fontSize: "1rem", opacity: 0.92, lineHeight: 1.55 }}>
                {t.welcomeSubtitle}
              </p>
              <button
                onClick={() => setView("donor")}
                style={{
                  backgroundColor: "#D97706",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "11px 22px",
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(217, 119, 6, 0.35)",
                }}
              >
                {t.donorCardBtn}
              </button>
            </div>

            {/* Trust & Proof Strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "12px",
              }}
            >
              {[
                { title: t.trust1Title, desc: t.trust1Desc },
                { title: t.trust2Title, desc: t.trust2Desc },
                { title: t.trust3Title, desc: t.trust3Desc },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${cardBorder}`,
                    borderTop: "2px solid #D97706",
                    borderRadius: "10px",
                    padding: "14px 16px",
                  }}
                >
                  <div style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "4px" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "0.84rem", color: mutedText, lineHeight: 1.45 }}>
                    {item.desc}
                  </div>
                </div>
              ))}
            </div>

            {/* Hadith Cards (Constant Arabic + Dynamic Translation) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "16px",
              }}
            >
                {/* Card 1: Sadaqah Hadith + Campus Challenges */}
                <div
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${cardBorder}`,
                    borderTop: "4px solid #0F172A",
                    borderRadius: "14px",
                    padding: "24px",
                    display: "grid",
                    gap: "16px",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                    <div
                      dir="rtl"
                      style={{
                        fontSize: "1.45rem",
                        fontWeight: 700,
                        color: isDarkMode ? "#f8fafc" : "#0F172A",
                        marginBottom: "10px",
                        lineHeight: 1.6,
                      }}
                    >
                      «مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ»
                    </div>
                    <div style={{ fontSize: "0.95rem", fontStyle: "italic", marginBottom: "6px" }}>
                      {t.hadith1Translation}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: mutedText, fontWeight: 600 }}>
                      {t.hadith1Source}
                    </div>
                  </div>
                  <div style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: "16px" }}>
                    <h2 style={{ margin: "0 0 6px 0", fontSize: "1.15rem", color: isDarkMode ? "#f8fafc" : "#0F172A" }}>
                      {t.needsTitle}
                    </h2>
                    <p style={{ margin: "0 0 14px 0", fontSize: "0.95rem", lineHeight: 1.6, color: mutedText }}>
                      {t.needsBody}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                      {[t.tagHealth, t.tagTransport, t.tagIftar].map((tag) => (
                        <span
                          key={tag}
                          style={{
                            backgroundColor: isDarkMode ? "#0f172a" : "#f0fdfa",
                            border: "1px solid #0F172A",
                            color: isDarkMode ? "#5eead4" : "#0F172A",
                            padding: "6px 14px",
                            borderRadius: "999px",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card 2: Iftar Hadith + One Campus Family */}
                <div
                  style={{
                    backgroundColor: cardBg,
                    border: `1px solid ${cardBorder}`,
                    borderTop: "4px solid #D97706",
                    borderRadius: "14px",
                    padding: "24px",
                    display: "grid",
                    gap: "16px",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                    <div
                      dir="rtl"
                      style={{
                        fontSize: "1.45rem",
                        fontWeight: 700,
                        color: isDarkMode ? "#f8fafc" : "#0F172A",
                        marginBottom: "10px",
                        lineHeight: 1.6,
                      }}
                    >
                      «مَنْ فَطَّرَ صَائِمًا كَانَ لَهُ مِثْلُ أَجْرِهِ»
                    </div>
                    <div style={{ fontSize: "0.95rem", fontStyle: "italic", marginBottom: "6px" }}>
                      {t.hadith2Translation}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: mutedText, fontWeight: 600 }}>
                      {t.hadith2Source}
                    </div>
                  </div>
                  <div style={{ borderTop: `1px solid ${cardBorder}`, paddingTop: "16px" }}>
                    <h2 style={{ margin: "0 0 6px 0", fontSize: "1.2rem", color: isDarkMode ? "#f8fafc" : "#0F172A" }}>
                      {t.iftarTitle}
                    </h2>
                    <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: 1.6, color: mutedText }}>
                      {t.iftarBody}
                    </p>
                  </div>
                </div>
                </div>

            {/* How It Works (3 Steps) */}
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                borderRadius: "14px",
                padding: "20px 24px",
              }}
            >
              <h2 style={{ margin: "0 0 14px 0", fontSize: "1.15rem", color: "#0F172A" }}>
                {t.howTitle}
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "14px",
                }}
              >
                {[
                  { title: t.step1Title, desc: t.step1Desc },
                  { title: t.step2Title, desc: t.step2Desc },
                  { title: t.step3Title, desc: t.step3Desc },
                ].map((step) => (
                  <div
                    key={step.title}
                    style={{
                      backgroundColor: isDarkMode ? "#0f172a" : "#f8fafc",
                      border: `1px solid ${cardBorder}`,
                      borderRadius: "10px",
                      padding: "14px",
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "4px" }}>
                      {step.title}
                    </div>
                    <div style={{ fontSize: "0.85rem", color: mutedText, lineHeight: 1.45 }}>
                      {step.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Two Big Portal Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "16px",
              }}
            >
              <div
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${cardBorder}`,
                  borderRadius: "14px",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "14px",
                }}
              >
                <div>
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "1.25rem" }}>{t.donorCardTitle}</h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", color: mutedText, lineHeight: 1.5 }}>
                    {t.donorCardDesc}
                  </p>
                </div>
                <button
                  onClick={() => setView("donor")}
                  style={{
                    backgroundColor: "#D97706",
                    color: "#ffffff",
                    border: "none",
                    padding: "12px 18px",
                    borderRadius: "8px",
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {t.donorCardBtn}
                </button>
              </div>

              <div
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${cardBorder}`,
                  borderRadius: "14px",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "14px",
                }}
              >
                <div>
                  <h3 style={{ margin: "0 0 8px 0", fontSize: "1.25rem" }}>{t.adminCardTitle}</h3>
                  <p style={{ margin: 0, fontSize: "0.92rem", color: mutedText, lineHeight: 1.5 }}>
                    {t.adminCardDesc}
                  </p>
                </div>
                <button
                  onClick={() => setView("admin")}
                  style={{
                    backgroundColor: "transparent",
                    color: isDarkMode ? "#e2e8f0" : "#0F172A",
                    border: `1px solid ${cardBorder}`,
                    padding: "12px 18px",
                    borderRadius: "8px",
                    fontSize: "0.92rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {t.adminCardBtn}
                </button>
              </div>
            </div>

            {/* Recent Verified Pledges Feed (Anonymous) */}
            <div
              style={{
                backgroundColor: cardBg,
                border: `1px solid ${cardBorder}`,
                borderRadius: "14px",
                padding: "20px 24px",
              }}
            >
              <h2 style={{ margin: "0 0 12px 0", fontSize: "1.1rem", color: isDarkMode ? "#f8fafc" : "#0F172A" }}>
                {t.feedTitle}
              </h2>
              <div style={{ display: "grid", gap: "10px" }}>
                {[
                  { amount: "500 ETB", cause: t.tagIftar },
                  { amount: "300 ETB", cause: t.tagHealth },
                  { amount: "200 ETB", cause: t.tagTransport },
                ].map((entry, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "8px",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      backgroundColor: isDarkMode ? "#0f172a" : "#f8fafc",
                      border: `1px solid ${cardBorder}`,
                      fontSize: "0.9rem",
                    }}
                  >
                    <span>
                      <strong>{t.anonLabel}</strong> · {entry.cause}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <strong>{entry.amount}</strong>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: "#059669",
                          backgroundColor: "#ecfdf5",
                          padding: "2px 8px",
                          borderRadius: "999px",
                        }}
                      >
                        {t.verifiedBadge}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Closing Welcome Message */}
            <div
              style={{
                backgroundColor: isDarkMode ? "#134e4a" : "#f0fdfa",
                border: "1px solid #0F172A",
                borderRadius: "12px",
                padding: "16px 20px",
                textAlign: "center",
                fontSize: "0.95rem",
                fontWeight: 600,
                color: isDarkMode ? "#ccfbf1" : "#0F172A",
              }}
            >
              {t.closingMsg}
            </div>
          </div>
        )}

        {view === "home" && (
          <div style={{ marginTop: "20px", background: "#ffffff", borderRadius: "14px", padding: "18px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div>
                <h3 style={{ margin: 0, color: "#0f172a", fontSize: "1.05rem" }}>Need Help? Contact the Committee</h3>
                <p style={{ margin: "6px 0 0", fontSize: "0.85rem", color: "#475569" }}>
                  All requests are strictly confidential and only seen by the verification committee. Public campaigns never show your name or personal contact.
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => { setHelpOpen(!helpOpen); setHelpStatus(null); }}
                  style={{ background: "#0f766e", color: "#fff", border: "none", padding: "9px 14px", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}
                >
                  {helpOpen ? "Close Form" : "Request Support"}
                </button>
                <a
                  href="https://t.me/SadaqahTracker_bot"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ background: "#0284c7", color: "#fff", padding: "9px 14px", borderRadius: "8px", fontWeight: 600, textDecoration: "none", fontSize: "0.85rem" }}
                >
                  Telegram Bot →
                </a>
              </div>
            </div>

            {helpOpen && (
              <form onSubmit={submitHelpRequest} style={{ display: "grid", gap: "10px", marginTop: "14px" }}>
                <select
                  value={helpCategory}
                  onChange={(e) => setHelpCategory(e.target.value)}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff", color: "#0f172a" }}
                >
                  <option value="medical">Medical</option>
                  <option value="food">Food / Iftar</option>
                  <option value="tuition">Tuition / Academic</option>
                  <option value="emergency">Emergency</option>
                </select>
                <textarea
                  value={helpDesc}
                  onChange={(e) => setHelpDesc(e.target.value)}
                  placeholder="Briefly describe what help is needed..."
                  rows={3}
                  style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1", color: "#0f172a" }}
                />
                <input
                  value={helpContact}
                  onChange={(e) => setHelpContact(e.target.value)}
                  placeholder="Your phone number or Telegram @username (private)"
                  style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1", color: "#0f172a" }}
                />
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "#334155" }}>
                  <input
                    type="checkbox"
                    checked={helpPrivate}
                    onChange={(e) => setHelpPrivate(e.target.checked)}
                  />
                  Keep my identity private if a campaign is posted
                </label>
                <button
                  type="submit"
                  disabled={helpSubmitting}
                  style={{ width: "fit-content", background: "#0f766e", color: "#fff", border: "none", padding: "9px 16px", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}
                >
                  {helpSubmitting ? "Sending..." : "Send Private Request"}
                </button>
                {helpStatus && (
                  <div style={{ fontSize: "0.85rem", color: helpStatus.includes("privately") ? "#0f766e" : "#b91c1c", fontWeight: 600 }}>
                    {helpStatus}
                  </div>
                )}
              </form>
            )}
          </div>
        )}

                {view === "donor" && <DonorPortal language={language} />}
        {view === "admin" && <AdminVerificationPanel language={language} />}
      </main>

      {/* Clean Footer */}
      <footer
        style={{
          borderTop: `1px solid ${cardBorder}`,
          backgroundColor: cardBg,
          padding: "16px 24px",
          textAlign: "center",
          fontSize: "0.85rem",
          color: mutedText,
        }}
      >
        <div style={{ marginBottom: "6px" }}>{t.footerNote}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
          <button
            onClick={() => setView("home")}
            style={{ background: "none", border: "none", color: "#0F172A", fontWeight: 600, cursor: "pointer" }}
          >
            {t.homeBtn.replace("← ", "")}
          </button>
          <button
            onClick={() => setView("donor")}
            style={{ background: "none", border: "none", color: "#0F172A", fontWeight: 600, cursor: "pointer" }}
          >
            {t.donorCardTitle}
          </button>
          <button
            onClick={() => setView("admin")}
            style={{ background: "none", border: "none", color: "#0F172A", fontWeight: 600, cursor: "pointer" }}
          >
            {t.adminCardTitle}
          </button>
        </div>
      </footer>
    </div>
  );
}
