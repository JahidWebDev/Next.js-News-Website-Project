"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { base_api_url } from "@/config/config";

const excerpt = (html = "", length = 120) => {
  const text = html.replace(/<[^>]*>|&nbsp;/g, " ").trim();
  return text.length > length ? text.slice(0, length) + "…" : text;
};

const dateOf = (item) => {
  const date = new Date(item.createdAt || item.date);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
};

function Meta({ item }) {
  return <p className="mt-2 text-xs text-gray-500">{dateOf(item)}</p>;
}

function Stripe() {
  return <div className="h-px bg-gray-300" />;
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
      className="h-full w-full object-cover"
    />
  );

  return (
    <div className={`flex items-center justify-center overflow-hidden border border-gray-200 bg-gray-50 text-sm text-gray-400 ${className}`}>
      {!ad ? (
        "বিজ্ঞাপন"
      ) : /^https?:\/\//.test(ad.link) ? (
        <a href={ad.link} target="_blank" rel="noopener noreferrer sponsored" className="block h-full w-full">
          {image}
        </a>
      ) : (
        image
      )}
    </div>
  );
}

function Thumb({ item, className = "" }) {
  return (
    <div className={`overflow-hidden bg-gray-100 ${className}`}>
      {item.image && (
        <img
          src={item.image}
          alt={item.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      )}
    </div>
  );
}

const NewsByCategory = ({ category }) => {
  const name = decodeURIComponent(category || "");
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(5);

  useEffect(() => {
    if (!name) return;
    const controller = new AbortController();

    const fetchNews = async () => {
      setLoading(true);
      setLimit(5);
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

  const lead = news[0];
  const side = news.slice(1, 4);
  const cards = news.slice(4, 8);
  const rest = news.slice(8);
  const visible = rest.slice(0, limit);
  const href = (item) => `/${category}/${item._id}`;

  return (
    <section className="mx-auto max-w-[1400px] px-4 py-6">
      {/* বিভাগের নাম */}
      <header className="flex items-center gap-3 pb-3">
        <span className="h-8 w-1.5 bg-gray-400" />
        <h1 className="text-3xl font-bold">{name}</h1>
      </header>
      <Stripe />

      {/* শিরোনাম বার */}
      <style>{`
        @keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .ticker { animation: ticker 30s linear infinite; }
        .ticker:hover, .ticker:focus-within { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .ticker { animation: none; } }
      `}</style>
      <div className="mt-4 flex border border-gray-300 bg-gray-50">
        <span className="shrink-0 bg-[#BB131A] px-4 py-2 font-bold text-white">শিরোনাম</span>
        <div className="min-w-0 flex-1 overflow-hidden py-2 motion-reduce:overflow-x-auto">
          <div className="ticker flex w-max whitespace-nowrap">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex" aria-hidden={copy === 1}>
                {news.slice(0, 6).map((item) => (
                  <Link
                    key={item._id}
                    href={href(item)}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="border-r border-gray-300 px-6 hover:text-[#BB131A]"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== প্রধান খবর ===== */}
      <div className="grid gap-8 py-6 lg:grid-cols-12">
        <Link href={href(lead)} className="group lg:col-span-8">
          <Thumb item={lead} className="aspect-[16/9]" />
          <h2 className="mt-4 text-2xl font-bold leading-snug group-hover:text-[#BB131A] md:text-4xl md:leading-[1.35]">
            {lead.title}
          </h2>
          <p className="mt-2 text-lg leading-8 text-gray-600">{excerpt(lead.description, 220)}</p>
          <Meta item={lead} />
        </Link>

        <div className="divide-y divide-gray-200 lg:col-span-4 lg:border-l lg:border-gray-200 lg:pl-8">
          {side.map((item) => (
            <Link key={item._id} href={href(item)} className="group flex gap-4 py-4 first:pt-0">
              <h3 className="flex-1 text-lg font-bold leading-7 group-hover:text-[#BB131A]">
                {item.title}
              </h3>
              <Thumb item={item} className="h-[90px] w-[130px] shrink-0" />
            </Link>
          ))}
          <AdBox position="category" className="mt-4 aspect-[8/5]" />
        </div>
      </div>

      {/* ===== কার্ড ===== */}
      {cards.length > 0 && (
        <div className="grid gap-6 border-t border-gray-200 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((item) => (
            <Link key={item._id} href={href(item)} className="group border-t-2 border-gray-300 pt-3">
              <Thumb item={item} className="aspect-[16/10]" />
              <h3 className="mt-3 text-lg font-bold leading-7 group-hover:text-[#BB131A]">{item.title}</h3>
              <p className="mt-1 text-sm leading-6 text-gray-600">{excerpt(item.description, 80)}</p>
              <Meta item={item} />
            </Link>
          ))}
        </div>
      )}

      <Stripe />
      <AdBox position="banner" className="my-4 aspect-[38/5]" />
      <Stripe />

      {/* ===== আরও খবর ===== */}
      {rest.length > 0 && (
        <div className="grid gap-8 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="border-b-2 border-gray-300 pb-2 text-xl font-bold">আরও খবর</h2>
            {visible.map((item) => (
              <Link key={item._id} href={href(item)} className="group flex gap-4 border-b border-l-4 border-b-gray-200 border-l-transparent py-5 pl-3 transition hover:border-l-gray-400 hover:bg-gray-50">
                <Thumb item={item} className="h-[90px] w-[130px] shrink-0 md:h-[150px] md:w-[240px]" />
                <div>
                  <h3 className="text-lg font-bold leading-7 group-hover:text-[#BB131A] md:text-2xl md:leading-9">
                    {item.title}
                  </h3>
                  <p className="mt-2 hidden leading-7 text-gray-600 md:block">{excerpt(item.description, 150)}</p>
                  <Meta item={item} />
                </div>
              </Link>
            ))}
            {limit < rest.length && (
              <button
                type="button"
                onClick={() => setLimit(limit + 5)}
                className="mx-auto mt-6 block border-2 border-[#BB131A] px-8 py-2 font-bold text-[#BB131A] hover:bg-[#BB131A] hover:text-white"
              >
                আরও দেখুন
              </button>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-4">
              <h2 className="border-b-2 border-gray-300 pb-2 text-xl font-bold">সর্বশেষ</h2>
              {news.slice(0, 5).map((item, index) => (
                <Link key={item._id} href={href(item)} className="group flex gap-4 border-b border-gray-200 py-4">
                  <span className="text-2xl font-bold text-gray-400">{(index + 1).toLocaleString("bn-BD")}</span>
                  <h3 className="leading-7 group-hover:text-[#BB131A]">{item.title}</h3>
                </Link>
              ))}
              <AdBox position="category" className="mt-6 aspect-[8/5]" />
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};

export default NewsByCategory;