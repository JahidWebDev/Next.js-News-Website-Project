import Image from "next/image";
import Link from "next/link";
import { base_api_url } from "@/config/config";
import AdBox from "@/components/News/AdBox";

const API = base_api_url.replace(/\/+$/, "");

// ================= NEWS URL =================
const hrefOf = (n) =>
  `/${encodeURIComponent(n.category || "news")}/${n._id || n.id}`;

const idOf = (n) => String(n?._id || n?.id || "");

// ================= GET JSON =================
async function getJson(path) {
  try {
    const res = await fetch(`${API}${path}`, { cache: "no-store" });

    if (!res.ok) {
      console.error("API Error:", res.status, path);
      return null;
    }

    return await res.json();
  } catch (error) {
    console.error("Fetch Error:", error);
    return null;
  }
}

// ================= GET NEWS LIST =================
async function getNewsList(path) {
  const data = await getJson(path);

  const list = data?.news || data?.data?.news || data?.data || data;

  return Array.isArray(list) ? list : [];
}

const getCategory = (category) =>
  getNewsList(
    `/api/news/category?category=${encodeURIComponent(category)}`
  );

// ================= HELPERS =================
const categoryNames = {
  national: "জাতীয়",
  politics: "রাজনীতি",
  international: "আন্তর্জাতিক",
  world: "বিশ্ব",
  country: "পল্লী বাংলা",
  economy: "বাণিজ্য-অর্থনীতি",
  development: "উন্নয়ন",
  culture: "শিল্প সংস্কৃতি",
  business: "বাণিজ্য",
  sports: "খেলা",
  entertainment: "বিনোদন",
  education: "শিক্ষা",
  health: "স্বাস্থ্য",
  technology: "প্রযুক্তি",
  lifestyle: "লাইফস্টাইল",
  opinion: "মতামত",
  religion: "ধর্ম",
  crime: "অপরাধ",
  law: "আইন-আদালত",
  jobs: "চাকরি",
};

const socialLinks = [
  {
    label: "f",
    name: "Facebook",
    href: "https://www.facebook.com/share/1FXNZ6bsYt/",
    color: "bg-[#1877F2]",
  },
  {
    label: "IG",
    name: "Instagram",
    href: "https://www.instagram.com/infomailbd",
    color: "bg-[#C13584]",
  },
  {
    label: "▶",
    name: "YouTube",
    href: "https://youtube.com/@infomailbd",
    color: "bg-[#CC0000]",
  },
  {
    label: "X",
    name: "X",
    href: "https://x.com/InfomailBD",
    color: "bg-black",
  },
];

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

const timeOf = (n) =>
  new Date(n.createdAt || n.date || 0).getTime() || 0;

// প্রথম ২টি প্যারাগ্রাফের পরে লেখা ভাগ করা
function splitDescription(html = "") {
  const parts = html.split("</p>");

  if (parts.length <= 3) return [html, ""];

  return [
    parts.slice(0, 2).join("</p>") + "</p>",
    parts.slice(2).join("</p>"),
  ];
}

// ================= SMALL COMPONENTS =================
function SideHeading({ title, href }) {
  return (
    <h2 className="border-b-2 border-red-600 pb-2 text-lg font-bold">
      <Link href={href} className="hover:text-red-600">
        {title}
      </Link>
    </h2>
  );
}

function SideItem({ item }) {
  if (!item) {
    return (
      <div className="flex items-center gap-3 border-b border-gray-200 py-4">
        <div className="h-[94px] w-[128px] shrink-0 bg-gray-100 xl:h-[141px] xl:w-[193px]" />

        <div className="flex-1 space-y-2">
          <div className="h-3 bg-gray-100" />
          <div className="h-3 w-3/4 bg-gray-100" />
        </div>
      </div>
    );
  }

  return (
    <Link
      href={hrefOf(item)}
      className="group flex items-center gap-3 border-b border-gray-200 py-4"
    >
      <div className="relative h-[94px] w-[128px] shrink-0 bg-gray-100 xl:h-[141px] xl:w-[193px]">
        {item.image && (
          <Image
            src={item.image}
            alt={item.title || "News"}
            fill
            sizes="193px"
            className="object-cover"
          />
        )}
      </div>

      <h3 className="line-clamp-3 text-base font-semibold leading-snug group-hover:text-red-600">
        {item.title}
      </h3>
    </Link>
  );
}

function SideCard({ item }) {
  if (!item) {
    return (
      <div className="border-b border-gray-200 py-4">
        <div className="h-4 bg-gray-100" />
        <div className="mt-2 h-4 w-2/3 bg-gray-100" />
        <div className="ml-auto mt-2 h-[70px] w-[105px] bg-gray-100" />
      </div>
    );
  }

  return (
    <Link
      href={hrefOf(item)}
      className="group block border-b border-gray-200 py-4"
    >
      <h3 className="text-xl font-bold leading-snug group-hover:text-red-600">
        {item.title}
      </h3>

      <div className="relative ml-auto mt-2 h-[70px] w-[105px] bg-gray-100">
        {item.image && (
          <Image
            src={item.image}
            alt={item.title || "News"}
            fill
            sizes="105px"
            className="object-cover"
          />
        )}
      </div>
    </Link>
  );
}

// ================= ARTICLE STYLE =================
const bodyClass =
  "break-words text-[17px] leading-8 text-gray-800 [&_p]:mb-5 [&_img]:h-auto [&_img]:max-w-full " +
  "[&_blockquote]:my-6 [&_blockquote]:bg-sky-50 [&_blockquote]:p-5 [&_blockquote]:font-semibold " +
  "[&_blockquote]:before:block [&_blockquote]:before:text-5xl [&_blockquote]:before:leading-none " +
  "[&_blockquote]:before:text-red-600 [&_blockquote]:before:content-['“']";

// ================= PAGE =================
export default async function NewsDetails({ params }) {
  const { category, id } = await params;

  const newsData = await getJson(`/api/news/${encodeURIComponent(id)}`);

  const news =
    newsData?.news || newsData?.data?.news || newsData?.data || newsData;

  if (!news?.title) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold text-red-600">
          খবরটি পাওয়া যায়নি
        </h1>

        <Link href="/" className="underline">
          প্রচ্ছদে ফিরে যান
        </Link>
      </div>
    );
  }

  // API ও link-এর জন্য আসল নাম, দেখানোর জন্য বাংলা নাম
  const categoryKey = news.category || decodeURIComponent(category);

  const categoryName =
    categoryNames[String(categoryKey).trim().toLowerCase()] || categoryKey;

  const [all, international, sameCategory] = await Promise.all([
    getNewsList("/api/news"),
    getCategory("international"),
    getCategory(categoryKey),
  ]);

  // বর্তমান খবর বাদ
  const others = (list) =>
    list.filter((n) => idOf(n) && idOf(n) !== String(id));

  const latest = others(all)
    .sort((a, b) => timeOf(b) - timeOf(a))
    .slice(0, 3);

  // সর্বশেষ খবরের পুনরাবৃত্তি বাদ
  const world = others(international)
    .filter((n) => !latest.some((l) => idOf(l) === idOf(n)))
    .slice(0, 2);

  const readMore = others(sameCategory)[0];

  const [firstPart, restPart] = splitDescription(news.description || "");

  return (
    <main className="bg-white text-gray-900">

      {/* ===== TOP ADVERTISEMENT ===== */}
      <div className="border-b-2 border-gray-300 py-4">
        <AdBox
          position="banner"
          className="mx-auto h-[105px] w-[95%] max-w-[1140px] md:h-[150px]"
        />
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-5">
        <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_400px]">

          {/* ===== LEFT: ARTICLE ===== */}
          <article className="min-w-0">

            {/* ===== CATEGORY ===== */}
            {categoryKey && (
              <Link
                href={`/news/category/${encodeURIComponent(categoryKey)}`}
                className="mb-3 inline-flex items-center border-l-4 border-red-600 bg-red-50 px-3 py-1 text-base font-bold text-red-700 transition-colors hover:bg-red-600 hover:text-white"
              >
                {categoryName}
              </Link>
            )}

            <h1 className="text-2xl font-bold leading-snug md:text-[32px] md:leading-[1.5]">
              {news.title}
            </h1>

            <div className="mt-4 w-8 border-t-2 border-gray-400" />

            <p className="mt-2 text-sm font-semibold">
              {news.writerName || "নিজস্ব প্রতিবেদক"}
            </p>

            <div className="mt-2 flex items-center justify-between border-b border-gray-200 pb-3">
              <p className="text-sm text-gray-600">
                আপডেট: {formatDate(news.updatedAt || news.date || news.createdAt)}
              </p>

              <div className="flex gap-2">
                {socialLinks.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.name}-এ আমাদের ফলো করুন`}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white hover:opacity-85 ${s.color}`}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            {/* ===== NEWS IMAGE & CONTENT ===== */}
            <div className="mx-auto max-w-[700px] pt-6">

              {news.image && (
                <figure>
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src={news.image}
                      alt={news.title}
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, 700px"
                      className="object-cover"
                    />
                  </div>

                  <figcaption className="mt-2 text-sm text-gray-600">
                    {news.imageCaption || news.title}
                  </figcaption>
                </figure>
              )}

              {/* First Part */}
              <div
                className={`mt-5 ${bodyClass}`}
                dangerouslySetInnerHTML={{ __html: firstPart }}
              />

              {/* Read More */}
              {readMore && (
                <p className="text-sm">
                  আরও পড়ুন:{" "}
                  <Link
                    href={hrefOf(readMore)}
                    className="font-semibold text-red-600"
                  >
                    {readMore.title}
                  </Link>
                </p>
              )}

              {/* ===== ARTICLE ADVERTISEMENT ===== */}
              <AdBox
                position="economy"
                className="mx-auto my-6 h-[300px] w-full max-w-[305px]"
              />

              {/* Remaining Content */}
              <div
                className={bodyClass}
                dangerouslySetInnerHTML={{ __html: restPart }}
              />

            </div>
          </article>

          {/* ===== RIGHT: SIDEBAR ===== */}
          <aside className="min-w-0">

            <div className="hidden h-[512px] border-l border-gray-200 pl-4 lg:block">
              <div className="h-[255px] w-4/5 border-b border-gray-200" />
            </div>

            <div className="lg:mt-16">
              <SideHeading title="সর্বশেষ" href="/" />

              {[0, 1, 2].map((i) => (
                <SideItem key={i} item={latest[i]} />
              ))}
            </div>

            {/* ===== SIDEBAR ADVERTISEMENT ===== */}
            <AdBox
              position="sidebar"
              className="mx-auto my-5 h-[300px] w-full max-w-[305px]"
            />

            <SideHeading
              title="আন্তর্জাতিক"
              href="/news/category/international"
            />

            {[0, 1].map((i) => (
              <SideCard key={i} item={world[i]} />
            ))}

            {/* ===== CATEGORY ADVERTISEMENT ===== */}
            <AdBox
              position="category"
              className="mx-auto my-5 h-[250px] w-full max-w-[305px]"
            />

          </aside>
        </div>

        {/* ===== BOTTOM ADVERTISEMENT ===== */}
        <div className="mt-8 border-y border-gray-200 py-2">
          <div className="flex h-[180px] items-center justify-center bg-gray-50 text-xs text-gray-400 md:h-[292px]">
            বিজ্ঞাপন
          </div>
        </div>

      </div>
    </main>
  );
}