
import Image from "next/image";
import Link from "next/link";
import { base_api_url } from "@/config/config";
import AdBox from "@/components/News/AdBox";

const API = base_api_url.replace(/\/+$/, "");

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// ================= NEWS URL =================
const hrefOf = (n) =>
  `/${encodeURIComponent(n.category || "news")}/${n._id || n.id}`;

const idOf = (n) => String(n?._id || n?.id || "");

// ================= GET JSON =================
async function getJson(path) {
  try {
    const res = await fetch(`${API}${path}`, {
      cache: "no-store",
    });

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

  const list =
    data?.news ||
    data?.data?.news ||
    data?.data ||
    data;

  return Array.isArray(list) ? list : [];
}

// ================= GET CATEGORY =================
const getCategory = (category) =>
  getNewsList(
    `/api/news/category?category=${encodeURIComponent(category)}`
  );

// ================= DATE =================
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

// ================= SPLIT DESCRIPTION =================
function splitDescription(html = "") {
  const parts = html.split("</p>");

  if (parts.length <= 3) {
    return [html, ""];
  }

  return [
    parts.slice(0, 2).join("</p>") + "</p>",
    parts.slice(2).join("</p>"),
  ];
}

// ================= SIDE HEADING =================
function SideHeading({ title, href }) {
  return (
    <h2 className="border-b-2 border-red-600 pb-2 text-lg font-bold">
      <Link href={href} className="hover:text-red-600">
        {title}
      </Link>
    </h2>
  );
}

// ================= SIDE ITEM =================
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

// ================= SIDE CARD =================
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

  // Get current news
  const newsData = await getJson(
    `/api/news/${encodeURIComponent(id)}`
  );

  const news =
    newsData?.news ||
    newsData?.data?.news ||
    newsData?.data ||
    newsData;

  // News not found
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

  const categoryName =
    news.category || decodeURIComponent(category);

  // Get news lists
  const [all, international, sameCategory] =
    await Promise.all([
      getNewsList("/api/news"),
      getCategory("international"),
      getCategory(categoryName),
    ]);

  // Exclude current news
  const others = (list) =>
    list.filter(
      (n) => idOf(n) && idOf(n) !== String(id)
    );

  // Latest news
  const latest = others(all)
    .sort((a, b) => timeOf(b) - timeOf(a))
    .slice(0, 3);

  // International news
  const world = others(international)
    .filter(
      (n) => !latest.some(
        (l) => idOf(l) === idOf(n)
      )
    )
    .slice(0, 2);

  // Read more
  const readMore = others(sameCategory)[0];

  // Description
  const [firstPart, restPart] = splitDescription(
    news.description || ""
  );

  // Share URL
  const shareUrl = encodeURIComponent(
    `${SITE_URL}/${encodeURIComponent(categoryName)}/${id}`
  );

  const shareLinks = [
    {
      label: "f",
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
    },
    {
      label: "W",
      name: "WhatsApp",
      href: `https://wa.me/?text=${shareUrl}`,
    },
    {
      label: "X",
      name: "X",
      href: `https://twitter.com/intent/tweet?url=${shareUrl}`,
    },
  ];

  return (
    <main className="bg-white text-gray-900">

      {/* ================= TOP ADVERTISEMENT ================= */}
      <div className="border-b-2 border-gray-300 py-4">
        <AdBox
          position="banner"
          className="mx-auto h-[90px] w-[92%] max-w-[1014px] md:h-[126px]"
        />
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-5">

        <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_400px]">

          {/* ================= LEFT: ARTICLE ================= */}
          <article className="min-w-0">

            <p className="mb-2 text-sm font-semibold text-red-600">
              {categoryName}
            </p>

            <h1 className="text-2xl font-bold leading-snug md:text-[32px] md:leading-[1.5]">
              {news.title}
            </h1>

            <div className="mt-4 w-8 border-t-2 border-gray-400" />

            <p className="mt-2 text-sm font-semibold">
              {news.writerName || "নিজস্ব প্রতিবেদক"}
            </p>

            <div className="mt-2 flex items-center justify-between border-b border-gray-200 pb-3">

              <p className="text-sm text-gray-600">
                আপডেট:{" "}
                {formatDate(
                  news.updatedAt ||
                  news.date ||
                  news.createdAt
                )}
              </p>

              <div className="flex gap-2">
                {shareLinks.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.name}-এ শেয়ার করুন`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-700 text-xs font-bold text-white hover:bg-red-600"
                  >
                    {s.label}
                  </a>
                ))}
              </div>

            </div>

            {/* ================= NEWS IMAGE & CONTENT ================= */}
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
                dangerouslySetInnerHTML={{
                  __html: firstPart,
                }}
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

              {/* ================= ARTICLE ADVERTISEMENT ================= */}
              <AdBox
                position="economy"
                className="mx-auto my-6 h-[300px] w-full max-w-[305px]"
              />

              {/* Remaining Content */}
              <div
                className={bodyClass}
                dangerouslySetInnerHTML={{
                  __html: restPart,
                }}
              />

            </div>
          </article>

          {/* ================= RIGHT: SIDEBAR ================= */}
          <aside className="min-w-0">

            <div className="hidden h-[512px] border-l border-gray-200 pl-4 lg:block">
              <div className="h-[255px] w-4/5 border-b border-gray-200" />
            </div>

            {/* Latest News */}
            <div className="lg:mt-16">
              <SideHeading title="সর্বশেষ" href="/" />

              {[0, 1, 2].map((i) => (
                <SideItem
                  key={i}
                  item={latest[i]}
                />
              ))}
            </div>

            {/* ================= SIDEBAR ADVERTISEMENT ================= */}
            <AdBox
              position="sidebar"
              className="mx-auto my-5 h-[300px] w-full max-w-[305px]"
            />

            {/* International News */}
            <SideHeading
              title="আন্তর্জাতিক"
              href="/news/category/international"
            />

            {[0, 1].map((i) => (
              <SideCard
                key={i}
                item={world[i]}
              />
            ))}

            {/* Category Advertisement */}
            <AdBox
              position="category"
              className="mx-auto my-5 h-[250px] w-full max-w-[305px]"
            />

          </aside>
        </div>

        {/* ================= BOTTOM ADVERTISEMENT ================= */}
        <div className="mt-8 border-y border-gray-200 py-2">
          <div className="flex h-[180px] items-center justify-center bg-gray-50 text-xs text-gray-400 md:h-[292px]">
            বিজ্ঞাপন
          </div>
        </div>

      </div>
    </main>
  );
}
