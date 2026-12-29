import Image from "next/image";
import Link from "next/link";
import { base_api_url } from "@/config/config";
import AdBox from "@/components/News/AdBox";
import {
  FaFacebookF,
  FaInstagram,
  FaXTwitter,
  FaCamera,
} from "react-icons/fa6";

export const dynamic = "force-dynamic";

const API = base_api_url.replace(/\/+$/, "");

// কয়টি মূল প্যারাগ্রাফের পরে বিজ্ঞাপন বসবে (বাড়ালে আরও নিচে নামবে)
const AD_AFTER_PARAGRAPH = 2;

// ================= NEWS URL =================
const hrefOf = (n) =>
  `/${encodeURIComponent(n.category || "news")}/${encodeURIComponent(
    n.slug || n._id || n.id
  )}`;

const idOf = (n) => String(n?._id || n?.id || "");

// ================= GET JSON =================
async function getJson(path) {
  try {
    const res = await fetch(`${API}${path}`, { cache: "no-store" });

    if (!res.ok) {
      console.warn("API Error:", res.status, path);
      return null;
    }

    return await res.json();
  } catch (error) {
    console.warn("Fetch Error:", path, error);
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
  getNewsList(`/api/news/category?category=${encodeURIComponent(category)}`);

// ================= GET SINGLE NEWS =================
async function getOne(key) {
  // 24 অক্ষরের _id হলে /:id, না হলে /slug/:slug
  const path = /^[a-f\d]{24}$/i.test(key) ? "" : "slug/";
  const data = await getJson(`/api/news/${path}${encodeURIComponent(key)}`);
  const news = data?.news || data?.data?.news || data?.data || data;

  return news?.title ? news : null;
}

// আগে লিস্ট থেকে _id বা slug মিলিয়ে, তারপর আসল key দিয়ে পুরো খবর আনে
async function findNews(key, list) {
  const match = list.find(
    (n) => idOf(n) === key || String(n.slug || "") === key
  );

  const keys = [...new Set([match && idOf(match), match?.slug, key])].filter(
    Boolean
  );

  for (const k of keys) {
    const found = await getOne(k);
    if (found) return found;
  }

  if (!match) {
    console.warn("News not found for:", key, "list size:", list.length);
  }

  return match || null;
}

// HTML থেকে শুধু লেখা বের করা
const plainText = (html = "") =>
  html
    .replace(/<[^>]*>|&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// ================= FACEBOOK / SOCIAL PREVIEW =================
export async function generateMetadata({ params }) {
  const { category, id } = await params;
  const key = decodeURIComponent(id);

  const list = await getNewsList("/api/news");
  const news =
    list.find((n) => idOf(n) === key || String(n.slug || "") === key) ||
    (await getOne(key));

  if (!news) return { title: "Infomail BD" };

  const description = plainText(news.description || "").slice(0, 150);
  const images = news.image ? [news.image] : [];

  return {
    metadataBase: new URL("https://infomailbd.com"),
    title: news.title,
    description,
    openGraph: {
      title: news.title,
      description,
      images,
      url: `/${category}/${id}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: news.title,
      description,
      images,
    },
  };
}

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
  "education-health": "শিক্ষা ও স্বাস্থ্য",
  educationhealth: "শিক্ষা ও স্বাস্থ্য",
  technology: "প্রযুক্তি",
  tech: "প্রযুক্তি",
  lifestyle: "লাইফস্টাইল",
  opinion: "মতামত",
  religion: "ধর্ম",
  crime: "অপরাধ",
  law: "আইন-আদালত",
  jobs: "চাকরি",
  "social-media": "সোশ্যাল মিডিয়া",
  capital: "রাজধানী",
  pressclub: "প্রেসক্লাব",
  miscellaneous: "পাঁচমিশালী",
};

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

const timeOf = (n) => new Date(n.createdAt || n.date || 0).getTime() || 0;

// বিজ্ঞাপনের জন্য লেখা ভাগ করা
// ছবির সূত্র বা ডেস্কের নামের মতো ছোট লাইন প্যারাগ্রাফ হিসেবে গোনা হবে না
function splitDescription(html = "") {
  const parts = html.split(/(?<=<\/p>)/i);
  let count = 0;

  for (let i = 0; i < parts.length; i++) {
    if (plainText(parts[i]).length > 80) count++;

    if (count === AD_AFTER_PARAGRAPH) {
      return [parts.slice(0, i + 1).join(""), parts.slice(i + 1).join("")];
    }
  }

  return [html, ""];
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
            className="object-fill"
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
            className="object-fill"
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
  const key = decodeURIComponent(id);

  const all = await getNewsList("/api/news");
  const news = await findNews(key, all);

  if (!news) {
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

  const [international, sameCategory] = await Promise.all([
    getCategory("international"),
    getCategory(categoryKey),
  ]);

  // বর্তমান খবর বাদ
  const others = (list) =>
    list.filter((n) => idOf(n) && idOf(n) !== idOf(news));

  const latest = others(all)
    .sort((a, b) => timeOf(b) - timeOf(a))
    .slice(0, 3);

  // সর্বশেষ খবরের পুনরাবৃত্তি বাদ
  const world = others(international)
    .filter((n) => !latest.some((l) => idOf(l) === idOf(n)))
    .slice(0, 2);

  const readMore = others(sameCategory)[0];

  const [firstPart, restPart] = splitDescription(news.description || "");

  // share link (live domain), নিচে একবারই encode হবে
  const shareUrl = encodeURIComponent(
    `https://infomailbd.com/${category}/${id}`
  );

  const shareLinks = [
    {
      name: "Facebook",
      icon: <FaFacebookF />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
    },
    {
      name: "Instagram",
      icon: <FaInstagram />,
      href: "https://www.instagram.com/",
    },
    {
      name: "X",
      icon: <FaXTwitter />,
      href: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${encodeURIComponent(news.title)}`,
    },
  ];

  return (
    <main className="mb-10 bg-white text-gray-900">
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
                className="mb-3 inline-flex items-center border-l-4 border-red-600 bg-red-50 px-3 py-1 text-lg font-bold text-red-700 transition-colors hover:bg-red-600 hover:text-white"
              >
                {categoryName}
              </Link>
            )}

            <h1 className="text-[26px] font-bold leading-snug md:text-[36px] md:leading-[1.55]">
              {news.title}
            </h1>

            {/* ===== BYLINE, DATE, SHARE ===== */}
            <div className="mt-4 mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-gray-200 pb-3">
              <div>
                {(news.reporter || news.location) && (
                  <div className="mb-3">
                    <span className="mb-3 block h-1.5 w-8 bg-gray-300" />
                    <p className="flex flex-wrap items-baseline gap-2">
                      {news.reporter && (
                        <span className="text-[15px] font-bold text-gray-900">
                          {news.reporter}
                        </span>
                      )}
                      {news.location && (
                        <span className="text-[13px] text-gray-500">
                          {news.location}
                        </span>
                      )}
                    </p>
                  </div>
                )}

                <p className="text-[13px] text-gray-600">
                  আপডেট:{" "}
                  {formatDate(news.updatedAt || news.date || news.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {shareLinks.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    title={item.name}
                    className="w-7 h-7 rounded-full bg-[#333] text-white flex items-center justify-center text-[11px] hover:bg-[#BB131A] transition"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* ===== NEWS IMAGE & CONTENT ===== */}
            <div>
              {news.image && (
                <figure className="border-b border-gray-200 pb-4">
                  {/* ছবি পুরো চওড়ায়, আসল অনুপাতে */}
                  <img
                    src={news.image}
                    alt={news.title}
                    className="block h-auto w-full"
                  />

                  {/* ===== IMAGE CAPTION ===== */}
                  {(news.imageCaption || news.imageSource) && (
                    <figcaption className="flex items-center gap-2 border-b border-l-2 border-b-gray-200 border-l-orange-400 bg-gray-50 px-3 py-2.5 text-sm italic text-gray-500">
                      <FaCamera className="shrink-0" aria-hidden="true" />
                      <span>
                        {news.imageCaption}
                        {news.imageSource && ` © ${news.imageSource}`}
                      </span>
                    </figcaption>
                  )}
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
          <div className="flex h-[120px] items-center justify-center bg-gray-50 text-xs text-gray-400 md:h-[200px]">
            বিজ্ঞাপন
          </div>
        </div>
      </div>
    </main>
  );
}