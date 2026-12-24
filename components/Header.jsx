"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaTimes, FaFacebookF, FaYoutube, FaInstagram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiSearch, FiMenu } from "react-icons/fi";
import logo from "../images/InfomailLogo.png";

const API = "http://localhost:5000";

export const menuItems = [
  { name: "জাতীয়", slug: "national" },
  { name: "আন্তর্জাতিক", slug: "international" },
  { name: "পল্লী বাংলা", slug: "country" },
  { name: "বাণিজ্য-অর্থনীতি", slug: "economy" },
  { name: "উন্নয়ন", slug: "development" },
  { name: "রাজনীতি", slug: "politics" },
  { name: "খেলা", slug: "sports" },
  { name: "শিল্প সংস্কৃতি", slug: "culture" },
  { name: "মতামত", slug: "opinion" },
  { name: "লাইফস্টাইল", slug: "lifestyle" },
  { name: "বিশ্ব", slug: "world" },
  { name: "বাণিজ্য", slug: "business" },
  { name: "বিনোদন", slug: "entertainment" },
  { name: "শিক্ষা", slug: "education" },
  { name: "স্বাস্থ্য", slug: "health" },
  { name: "প্রযুক্তি", slug: "technology" },
  { name: "ধর্ম", slug: "religion" },
  { name: "অপরাধ", slug: "crime" },
  { name: "আইন-আদালত", slug: "law" },
  { name: "চাকরি", slug: "jobs" },
];

// Infomail BD social পেজ
const socials = [
  { label: "Facebook", href: "https://www.facebook.com/share/1FXNZ6bsYt/", Icon: FaFacebookF, bg: "bg-[#1877F2] rounded-full" },
  { label: "YouTube", href: "https://youtube.com/@infomailbd", Icon: FaYoutube, bg: "bg-[#E60000] rounded-full" },
  { label: "Instagram", href: "https://www.instagram.com/infomailbd", Icon: FaInstagram, bg: "bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] rounded-full" },
  { label: "X", href: "https://x.com/InfomailBD", Icon: FaXTwitter, bg: "bg-white !text-black rounded-full" },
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
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    setDate(getDateText());
    const interval = setInterval(() => setDate(getDateText()), 60000);
    return () => clearInterval(interval);
  }, []);

  // উপরের ডান পাশের ২টি খবর
  useEffect(() => {
    fetch(`${API}/api/news?limit=2`)
      .then((res) => res.json())
      .then((data) => setFeatured((data.news || []).slice(0, 2)))
      .catch(() => setFeatured([]));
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
        setResults(data.news || []);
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

  const cards = [0, 1].map((i) => featured[i]);

  return (
    <header className="w-full text-black">
      {/* TOP HEADER */}
      <div className="bg-[#EFF7FD] border-t border-gray-300">
        <div className="max-w-[1400px] mx-auto px-4 pt-[21px] pb-2 flex justify-between gap-6">
          {/* বাম পাশ: তারিখ + লোগো */}
          <div className="flex flex-col items-center lg:items-start w-full lg:w-auto">
            <p className="text-[15px] leading-[22px] min-h-[22px] text-center">{date}</p>
            <Link href="/" onClick={closeAll} className="mt-[29px]">
              <img src={logo.src} alt="Infomail BD" className="w-[270px] h-auto" />
            </Link>
          </div>

          {/* ডান পাশ: সোশ্যাল + খবর */}
          <div className="hidden lg:flex flex-col items-end">
            <div className="flex gap-[10px] h-[22px] items-center">
              {socials.map(({ label, href, Icon, bg }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className={`w-[19px] h-[19px] flex items-center justify-center text-white text-[11px] ${bg}`}
                >
                  <Icon />
                </a>
              ))}
            </div>

            <div className="flex divide-x divide-gray-400 mt-[7px]">
              {cards.map((item, i) => (
                <Link
                  key={item?._id || i}
                  href={item ? `/news/${item.slug}` : "/"}
                  className="flex gap-[9px] pr-[17px] last:pr-0 last:pl-5 group"
                >
                  <div className="w-[102px] h-[84px] shrink-0 border border-gray-500 overflow-hidden">
                    {item?.image && (
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="w-[132px] h-[84px] border border-gray-500 px-2 flex items-center overflow-hidden">
                    <h3 className="text-[15px] font-semibold leading-snug line-clamp-3 group-hover:text-[#CE2028]">
                      {item?.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* NAVBAR */}
      <nav className="relative z-50 bg-[#E8E8E8] border-b border-gray-300 shadow-[0_-3px_8px_rgba(0,0,0,0.08)]">
        <div className="max-w-[1400px] mx-auto px-4 h-[46px] flex items-center">
          <div className="flex w-full items-center justify-between gap-4 xl:gap-[45px]">
            <ul className="hidden lg:flex flex-1 items-center divide-x divide-gray-500 whitespace-nowrap text-[14px] xl:text-[16px] font-medium">
              {menuItems.slice(0, 10).map((item) => (
                <li key={item.slug} className="flex-auto text-center first:text-left last:text-right px-2 first:pl-0 last:pr-0">
                  <Link href={`/news/category/${item.slug}`} className="block leading-[22px] hover:text-[#CE2028]">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-[14px] ml-auto">
              <Link href="/live" className="bg-[#CE2028] hover:bg-[#A8141B] text-white text-[16px] w-[58px] h-[30px] flex items-center justify-center rounded">
                Live
              </Link>
              <button aria-label="সার্চ" onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); }} className="text-[20px] text-black hover:text-[#CE2028]">
                <FiSearch />
              </button>
              <button aria-label="মেনু" onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false); }} className="text-[19px] text-black hover:text-[#CE2028]">
                {menuOpen ? <FaTimes /> : <FiMenu />}
              </button>
            </div>
          </div>
        </div>

        {/* SEARCH PANEL */}
        {searchOpen && (
          <div className="absolute top-full left-0 w-full bg-white border-b shadow-xl">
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
          <div className="absolute top-full left-0 w-full bg-white border-b shadow-xl">
            <div className="max-w-[1400px] mx-auto p-4 grid grid-cols-2 lg:grid-cols-5 gap-3">
              {menuItems.map((item) => (
                <Link key={item.slug} href={`/news/category/${item.slug}`} onClick={closeAll} className="p-3 border rounded-md text-center text-[17px] font-medium hover:bg-gray-100">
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