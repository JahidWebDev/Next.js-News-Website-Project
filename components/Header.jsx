"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaTimes, FaFacebookF, FaYoutube, FaInstagram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiSearch, FiMenu } from "react-icons/fi";
import logo from "../images/InfomailLogo.png";

// live server এ .env.production ফাইলে NEXT_PUBLIC_API_URL দিন
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const menuItems = [
  { name: "জাতীয়", slug: "national" },
  { name: "আন্তর্জাতিক", slug: "international" },
  { name: "শিক্ষা ও স্বাস্থ্য", slug: "educationhealth" },
  { name: "পল্লী বাংলা", slug: "country" },
  { name: "বাণিজ্য-অর্থনীতি", slug: "economy" },
  { name: "উন্নয়ন", slug: "development" },
  { name: "সংগঠন", slug: "organization" },
  { name: "রাজনীতি", slug: "politics" },
  { name: "খেলা", slug: "sports" },
  { name: "শিল্প সংস্কৃতি", slug: "culture" },
  { name: "মতামত", slug: "opinion" },
  { name: "লাইফস্টাইল", slug: "lifestyle" },
  { name: "বিশ্ব", slug: "world" },
  { name: "বাণিজ্য", slug: "business" },
  { name: "সংস্কৃতি ও বিনোদন", slug: "entertainment" },
  { name: "শিক্ষা", slug: "education" },
  { name: "স্বাস্থ্য", slug: "health" },
  { name: "প্রযুক্তি", slug: "technology" },
  { name: "ধর্ম", slug: "religion" },
  { name: "অপরাধ", slug: "crime" },
  { name: "আইন-আদালত", slug: "law" },
  { name: "চাকরি", slug: "jobs" },
  { name: "পাঁচমিশালী", slug: "miscellaneous" },
];

// Infomail BD social পেজ
const socials = [
  { label: "Facebook", href: "https://www.facebook.com/share/1FXNZ6bsYt/", Icon: FaFacebookF, bg: "bg-[#1877F2]" },
  { label: "YouTube", href: "https://youtube.com/@infomailbd", Icon: FaYoutube, bg: "bg-[#E60000]" },
  { label: "Instagram", href: "https://www.instagram.com/infomailbd", Icon: FaInstagram, bg: "bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5]" },
  { label: "X", href: "https://x.com/InfomailBD", Icon: FaXTwitter, bg: "bg-black" },
];

// ইংরেজি ও বাংলা তারিখ (বাংলাদেশের সংশোধিত বাংলা পঞ্জিকা)
const getDateText = () => {
  const now = new Date();
  const [y, m, d] = now
    .toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })
    .split("-")
    .map(Number);

  const today = Date.UTC(y, m - 1, d);
  const startYear = today >= Date.UTC(y, 3, 14) ? y : y - 1;
  let days = Math.round((today - Date.UTC(startYear, 3, 14)) / 86400000);

  const leap = new Date(Date.UTC(startYear + 1, 1, 29)).getUTCMonth() === 1;
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
  const months = ["বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র"];

  let i = 0;
  while (days >= lengths[i]) days -= lengths[i++];

  const bn = (n) => n.toLocaleString("bn-BD", { useGrouping: false });
  const weekday = now.toLocaleDateString("bn-BD", { weekday: "long", timeZone: "Asia/Dhaka" });
  const month = now.toLocaleDateString("bn-BD", { month: "long", timeZone: "Asia/Dhaka" });

  return `${weekday}, ${bn(d)} ${month}, ${bn(y)}, ${bn(days + 1)} ${months[i]}, ${bn(startYear - 593)}`;
};

const Header = () => {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [socialNews, setSocialNews] = useState([]);

  useEffect(() => {
    setDate(getDateText());
    const interval = setInterval(() => setDate(getDateText()), 60000);
    return () => clearInterval(interval);
  }, []);

  // "সোশ্যাল মিডিয়া" category-র সর্বশেষ ২টি খবর
  useEffect(() => {
    fetch(`${API}/api/news?category=social-media`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) =>
        setSocialNews((data.news || []).filter((n) => n.category === "social-media").slice(0, 2))
      )
      .catch(() => setSocialNews([]));
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${API}/api/news/search?q=${encodeURIComponent(search)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults((data.news || []).filter((n) => n.category !== "social-media"));
      } catch (error) {
        if (error.name !== "AbortError") setResults([]);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setSearch("");
    setResults([]);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    router.push(`/search?q=${encodeURIComponent(search)}`);
    closeAll();
  };

  return (
    <header className="w-full text-black">
      {/* TOP HEADER: সাদা background */}
      <div className="bg-white">
        <div className="max-w-[1400px] mx-auto px-4 py-3 lg:py-5 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center lg:items-start">
            <p className="text-[12px] sm:text-[15px] leading-[22px] min-h-[22px] text-center text-gray-600">{date}</p>
            {/* mobile এ mt-4, desktop এ mt-12 */}
            <Link href="/" onClick={closeAll} className="mt-2 lg:mt-12">
              <img src={logo.src} alt="Infomail BD" className="w-[190px] sm:w-[270px] h-auto" />
            </Link>
          </div>

          {/* ডান পাশ: mobile এ মাঝখানে, desktop এ ডানে */}
          <div className="flex flex-col items-center lg:items-end gap-3 w-full lg:w-auto">
            <div className="flex justify-center gap-2.5">
              {socials.map(({ label, href, Icon, bg }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-[15px] transition-transform hover:scale-110 ${bg}`}
                >
                  <Icon />
                </a>
              ))}
            </div>

            {/* ২টি box সবসময় থাকবে */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-[280px] sm:flex sm:justify-center sm:gap-4 sm:max-w-none lg:w-auto">
              {[0, 1].map((i) => {
                const item = socialNews[i];
                return (
                  <Link key={i} href={item ? `/news/${item.slug}` : "/"} className="group flex flex-col gap-1 min-w-0 sm:flex-row sm:gap-2 sm:w-[268px]">
                    <div className="w-full aspect-[16/10] sm:w-[120px] sm:h-[84px] sm:aspect-auto shrink-0 rounded overflow-hidden bg-gray-100">
                      {item?.image && <img src={item.image} alt="" className="block w-full h-full object-cover object-center" />}
                    </div>
                    <div className="w-full sm:w-[140px] sm:h-[84px] flex items-start sm:items-center overflow-hidden">
                      <h3 className="text-[12px] sm:text-[14px] font-semibold leading-snug line-clamp-2 sm:line-clamp-3 group-hover:text-[#CE2028]">
                        {item?.title || "সোশ্যাল মিডিয়া"}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* NAVBAR: লাল */}
      <nav className="relative z-50 bg-[#CE2028] text-white">
        <div className="max-w-[1400px] mx-auto px-4 h-[46px] flex items-center justify-between gap-4 xl:gap-[45px]">
          {/* mobile এ ডানে-বামে swipe হবে */}
          <ul className="flex flex-1 min-w-0 h-full items-center divide-x divide-white/40 whitespace-nowrap overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-[14px] xl:text-[16px] font-medium">
            {menuItems.slice(0, 10).map((item) => (
              <li key={item.slug} className="shrink-0 lg:shrink lg:flex-auto text-center first:text-left last:text-right px-3 lg:px-2 first:pl-0 last:pr-0">
                <Link href={`/news/category/${item.slug}`} onClick={closeAll} className="block leading-[22px] hover:text-yellow-200">
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-[14px] ml-auto">
            <Link href="/live" className="bg-white text-[#CE2028] hover:bg-gray-100 text-[16px] font-semibold w-[58px] h-[30px] flex items-center justify-center rounded">
              Live
            </Link>
            <button aria-label="সার্চ" onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); }} className="text-[20px] hover:text-yellow-200">
              <FiSearch />
            </button>
            <button aria-label="মেনু" onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false); }} className="text-[19px] hover:text-yellow-200">
              {menuOpen ? <FaTimes /> : <FiMenu />}
            </button>
          </div>
        </div>

        {/* SEARCH PANEL */}
        {searchOpen && (
          <div className="absolute top-full left-0 w-full bg-white text-black border-b shadow-xl">
            <div className="max-w-[600px] mx-auto p-4">
              <form onSubmit={handleSearch} className="flex h-[42px] border rounded-full overflow-hidden">
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="খুঁজুন..."
                  className="flex-1 min-w-0 px-4 text-base outline-none"
                />
                <button type="submit" aria-label="খুঁজুন" className="w-[52px] bg-[#CE2028] text-white flex items-center justify-center">
                  <FiSearch />
                </button>
              </form>

              {results.length > 0 && (
                <div className="mt-2 border rounded-lg max-h-[300px] overflow-y-auto">
                  {results.map((item) => (
                    <Link key={item._id} href={`/news/${item.slug}`} onClick={closeAll} className="block px-4 py-3 border-b hover:bg-gray-100">
                      {item.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* MENU PANEL */}
        {menuOpen && (
          <div className="absolute top-full left-0 w-full bg-white text-black border-b shadow-xl max-h-[70vh] overflow-y-auto">
            <div className="max-w-[1400px] mx-auto p-4 grid grid-cols-2 lg:grid-cols-5 gap-3">
              {menuItems.map((item) => (
                <Link key={item.slug} href={`/news/category/${item.slug}`} onClick={closeAll} className="p-3 border rounded-md text-center text-[17px] font-medium hover:border-[#CE2028] hover:text-[#CE2028]">
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;