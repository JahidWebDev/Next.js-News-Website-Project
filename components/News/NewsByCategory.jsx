"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { base_api_url } from "@/config/config";

// URL-এর ইংরেজি নাম থেকে বাংলা নাম
const categoryNames = {
  national: "জাতীয়",
  politics: "রাজনীতি",
  international: "আন্তর্জাতিক",
  world: "বিশ্ব",
  country: "পল্লী বাংলা",
  capital: "রাজধানী",
  economy: "বাণিজ্য-অর্থনীতি",
  development: "উন্নয়ন",
  culture: "শিল্প সংস্কৃতি",
  business: "বাণিজ্য",
  sports: "খেলা",
  entertainment: "সংস্কৃতি ও বিনোদন",
  education: "শিক্ষা",
  educationhealth: "শিক্ষা ও স্বাস্থ্য",
  health: "স্বাস্থ্য",
  technology: "প্রযুক্তি",
  lifestyle: "লাইফস্টাইল",
  opinion: "মতামত",
  religion: "ধর্ম",
  crime: "অপরাধ",
  law: "আইন-আদালত",
  jobs: "চাকরি",
  organization: "সংগঠন",
  socialmedia: "সোশ্যাল মিডিয়া",
  miscellaneous: "পাঁচমিশালী",
};

const excerpt = (html = "", length = 180) => {
  const text = html.replace(/<[^>]*>|&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return text.length > length ? text.slice(0, length) + "…" : text;
};

// "২ ঘন্টা আগে" ধরনের সময়
const timeAgo = (item) => {
  const date = new Date(item.createdAt || item.date);
  if (Number.isNaN(date.getTime())) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  const bn = (n) => n.toLocaleString("bn-BD");
  if (minutes < 1) return "এইমাত্র";
  if (minutes < 60) return `${bn(minutes)} মিনিট আগে`;
  if (minutes < 1440) return `${bn(Math.floor(minutes / 60))} ঘন্টা আগে`;
  if (minutes < 10080) return `${bn(Math.floor(minutes / 1440))} দিন আগে`;
  return date.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
};

function Meta({ item }) {
  return (
    <p className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-500">
      <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden="true">
        <circle cx="8" cy="8" r="8" fill="#9ca3af" />
        <path d="M8 4v4.5h3" fill="none" stroke="#fff" strokeWidth="1.6" />
      </svg>
      {timeAgo(item)}
    </p>
  );
}

function AdBox({ position, className = "" }) {
  const [ad, setAd] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${base_api_url}/api/ads`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setAd(data?.ads?.find((a) => a.position === position) || null))
      .catch((error) => {
        if (error.name !== "AbortError") console.log(error);
      });
    return () => controller.abort();
  }, [position]);

  const image = ad && (
    <img
      src={ad.image.startsWith("http") ? ad.image : `${base_api_url}/${ad.image}`}
      alt={ad.title}
      className="block h-auto w-full"
    />
  );

  // ad থাকলে box-এর height ছবি অনুযায়ী হবে
  return (
    <div className={`flex items-center justify-center overflow-hidden border border-gray-400 text-sm text-gray-400 ${className} ${ad ? "!aspect-auto" : ""}`}>
      {!ad && "বিজ্ঞাপন"}
      {ad && /^https?:\/\//.test(ad.link) ? (
        <a href={ad.link} target="_blank" rel="noopener noreferrer sponsored" className="block w-full">
          {image}
        </a>
      ) : (
        image
      )}
    </div>
  );
}

// ছবি থাকলে আসল অনুপাতে, না থাকলে fallback অনুপাতের ধূসর box
function Thumb({ item, fallback = "" }) {
  return (
    <div className={`bg-gray-100 ${item.image ? "" : fallback}`}>
      {item.image && <img src={item.image} alt={item.title} className="block h-auto w-full" />}
    </div>
  );
}

const NewsByCategory = ({ category }) => {
  const name = decodeURIComponent(category || "");
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(4);

  useEffect(() => {
    if (!name) return;
    const controller = new AbortController();

    const fetchNews = async () => {
      setLoading(true);
      setLimit(4);
      try {
        const res = await fetch(
          `${base_api_url}/api/news/category?category=${encodeURIComponent(name)}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        setNews(data?.news || []);
      } catch (error) {
        if (error.name === "AbortError") return;
        console.log(error);
        setNews([]);
      }
      setLoading(false);
    };

    fetchNews();
    return () => controller.abort();
  }, [name]);

  if (loading) {
    return <p className="py-32 text-center text-xl text-gray-500">লোড হচ্ছে…</p>;
  }

  if (news.length === 0) {
    return <p className="py-32 text-center text-2xl font-bold">এই বিভাগে এখনো কোনো খবর নেই</p>;
  }

  const [lead, ...others] = news;
  const cards = others.slice(0, limit);
  const href = (item) => `/${category}/${item._id}`;

  return (
    <section className="bg-white mb-10  text-black">
      {/* উপরের বিজ্ঞাপন */}
      <div className="border-b border-gray-300 px-4 py-4">
        <AdBox position="banner" className="mx-auto aspect-[8] w-full max-w-[1120px]" />
      </div>

      {/* প্রধান খবর */}
      <div className="mx-auto max-w-[1400px] px-4 py-5">
        <h1 className="mb-2 text-xl text-[#e11d25]">{categoryNames[name.toLowerCase()] || name}</h1>
        <div className="flex flex-col gap-5 lg:flex-row">
          <Link
            href={href(lead)}
            className="group grid min-w-0 flex-1 items-center gap-4 md:grid-cols-[minmax(0,600px)_1fr] lg:border-r lg:border-gray-300 lg:pr-5"
          >
            <Thumb item={lead} fallback="aspect-[378/235]" />
            <div>
              <h2 className="text-[26px] font-bold leading-[34px] group-hover:text-[#e11d25]">{lead.title}</h2>
              <p className="mt-3 line-clamp-4 text-[13px] leading-5 text-gray-800">
                {excerpt(lead.description, 220)}
              </p>
              <Meta item={lead} />
            </div>
          </Link>
          <AdBox position="category" className="aspect-[220/234] w-full max-w-[320px] self-center lg:w-[320px] lg:shrink-0 lg:self-start" />
        </div>
      </div>

      {/* আরও */}
      {others.length > 0 && (
        <div className="border-t border-gray-200">
          <div className="mx-auto max-w-[1400px] px-4 py-3">
            <h2 className="mb-2 text-xl">আরও</h2>
            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((item) => (
                <Link
                  key={item._id}
                  href={href(item)}
                  className="group relative after:absolute after:-right-3 after:inset-y-0 after:hidden after:w-px after:bg-gray-300 lg:after:block lg:[&:nth-child(4n)]:after:hidden"
                >
                  <Thumb item={item} fallback="aspect-[7/4]" />
                  <h3 className="mt-3 text-xl font-bold leading-7 group-hover:text-[#e11d25]">{item.title}</h3>
                  <p className="mt-2 line-clamp-4 text-xs leading-4 text-gray-600">
                    {excerpt(item.description, 220)}
                  </p>
                  <Meta item={item} />
                </Link>
              ))}
            </div>

            {limit < others.length && (
              <button
                type="button"
                onClick={() => setLimit(limit + 4)}
                className="mx-auto mt-8 block border border-gray-400 px-8 py-2 hover:border-[#e11d25] hover:text-[#e11d25]"
              >
                আরও দেখুন
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default NewsByCategory;