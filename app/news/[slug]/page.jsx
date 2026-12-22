import Image from "next/image";
import Link from "next/link";
import { base_api_url } from "@/config/config";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// ================= GET NEWS =================
async function getNews(slug) {
  const res = await fetch(`${base_api_url}/api/news/slug/${slug}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

// ডান পাশের খবর
async function getSidebarNews(id) {
  if (!id) return [];
  const res = await fetch(`${base_api_url}/api/news/${id}`, { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  const list = data?.relatedNews || data?.news || data;
  return (Array.isArray(list) ? list : [list]).filter((n) => n?.slug && n._id !== id);
}

// ================= HELPERS =================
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

// প্রথম ২টি প্যারাগ্রাফের পরে "আরও পড়ুন" ও বিজ্ঞাপন বসানোর জন্য
function splitDescription(html = "") {
  const parts = html.split("</p>");
  if (parts.length <= 3) return [html, ""];
  return [parts.slice(0, 2).join("</p>") + "</p>", parts.slice(2).join("</p>")];
}

// ================= SMALL COMPONENTS =================
function AdBox({ className = "" }) {
  return (
    <div
      className={`flex items-center justify-center border border-gray-300 text-xs text-gray-400 ${className}`}
    >
      বিজ্ঞাপন
    </div>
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
      href={`/news/${item.slug}`}
      className="group flex items-center gap-3 border-b border-gray-200 py-4"
    >
      <div className="relative h-[94px] w-[128px] xl:h-[141px] xl:w-[193px] shrink-0 bg-gray-100">
        {item.image && (
          <Image src={item.image} alt={item.title} fill sizes="193px" className="object-cover" />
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
    <Link href={`/news/${item.slug}`} className="group block border-b border-gray-200 py-4">
      <h3 className="text-xl font-bold leading-snug group-hover:text-red-600">{item.title}</h3>
      <div className="relative ml-auto mt-2 h-[70px] w-[105px] bg-gray-100">
        {item.image && (
          <Image src={item.image} alt={item.title} fill sizes="105px" className="object-cover" />
        )}
      </div>
    </Link>
  );
}

const bodyClass =
  "text-[17px] leading-8 text-gray-800 [&_p]:mb-5 [&_img]:h-auto [&_img]:max-w-full " +
  "[&_blockquote]:my-6 [&_blockquote]:bg-sky-50 [&_blockquote]:p-5 [&_blockquote]:font-semibold " +
  "[&_blockquote]:before:block [&_blockquote]:before:text-5xl [&_blockquote]:before:leading-none " +
  "[&_blockquote]:before:text-red-600 [&_blockquote]:before:content-['“']";

// ================= PAGE =================
export default async function NewsDetails({ params }) {
  const { slug } = await params;
  const newsData = await getNews(slug);
  const news = newsData?.news || newsData;

  if (!news) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <h1 className="text-3xl font-bold text-red-600">News Not Found</h1>
      </div>
    );
  }

  const related = await getSidebarNews(news._id);
  const [firstPart, restPart] = splitDescription(news.description);
  const shareUrl = encodeURIComponent(`${SITE_URL}/news/${slug}`);
  const shareLinks = [
    { label: "f", name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}` },
    { label: "W", name: "WhatsApp", href: `https://wa.me/?text=${shareUrl}` },
    { label: "X", name: "X", href: `https://twitter.com/intent/tweet?url=${shareUrl}` },
  ];

  return (
    <main className="bg-white text-gray-900">
      {/* ===== Top Ad ===== */}
      <div className="border-b-2 border-gray-300 py-4">
        <AdBox className="mx-auto h-[90px] w-[92%] max-w-[1014px] md:h-[126px]" />
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-5">
        <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_400px]">
          {/* ===== Left: Article ===== */}
          <article className="min-w-0">
            <p className="mb-2 text-sm font-semibold text-red-600">{news.category}</p>

            <h1 className="text-2xl font-bold leading-snug md:text-[32px] md:leading-[1.5]">{news.title}</h1>

            <div className="mt-4 w-8 border-t-2 border-gray-400" />
            <p className="mt-2 text-sm font-semibold">
              {news.writerName || "নিজস্ব প্রতিবেদক"}
            </p>

            <div className="mt-2 flex items-center justify-between border-b border-gray-200 pb-3">
              <p className="text-sm text-gray-600">
                আপডেট: {formatDate(news.updatedAt || news.date)}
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

            {/* ছবি ও লেখা মাঝখানে, একটু সরু কলামে */}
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

              <div className={`mt-5 ${bodyClass}`} dangerouslySetInnerHTML={{ __html: firstPart }} />

              {related[0] && (
                <p className="text-sm">
                  আরও পড়ুন:{" "}
                  <Link href={`/news/${related[0].slug}`} className="font-semibold text-red-600">
                    {related[0].title}
                  </Link>
                </p>
              )}

              <AdBox className="mx-auto my-6 h-[300px] w-full max-w-[305px]" />

              <div className={bodyClass} dangerouslySetInnerHTML={{ __html: restPart }} />
            </div>
          </article>

          {/* ===== Right: Sidebar ===== */}
          <aside className="min-w-0">
            {/* উপরের ফাঁকা অংশ: বামে খাড়া দাগ, মাঝে আড়াআড়ি দাগ */}
            <div className="hidden h-[512px] border-l border-gray-200 pl-4 lg:block">
              <div className="h-[255px] w-4/5 border-b border-gray-200" />
            </div>

            <div className="lg:mt-16">
              {[0, 1, 2].map((i) => (
                <SideItem key={i} item={related[i]} />
              ))}
            </div>

            <AdBox className="mx-auto my-5 h-[300px] w-full max-w-[305px]" />

            {[3, 4].map((i) => (
              <SideCard key={i} item={related[i]} />
            ))}
          </aside>
        </div>

        {/* ===== Bottom Ad ===== */}
        <div className="mt-8 border-y border-gray-200 py-2">
          <AdBox className="h-[180px] bg-gray-50 md:h-[292px]" />
        </div>
      </div>
    </main>
  );
}