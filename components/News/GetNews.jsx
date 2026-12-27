import Image from "next/image";
import Link from "next/link";
import { base_api_url } from "@/config/config";
import NewsSlider from "@/app/NewsSlider";;

const PLACEHOLDER = "https://placehold.co/600x400/png";

// আপনার database-এর category slug আলাদা হলে শুধু এখানে বদলাবেন
const CATEGORIES = {
  opinion: "opinion",             // মতামত
  entertainment: "entertainment", // বিনোদন
  rural: "rural",                 // পল্লী বাংলা
  sports: "sports",               // খেলাধুলা
  mixed: "miscellaneous",         // পাঁচমিশালী
  economy: "economy",             // বাণিজ্য-অর্থনীতি
  development: "development",     // উন্নয়ন ও সংগঠন
  literature: "literature",       // শিল্প-সাহিত্য
  education: "education",         // শিক্ষা ও স্বাস্থ্য
};

// ================= FETCH =================
async function getNews(path) {
  try {
    const res = await fetch(`${base_api_url}${path}`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.news) ? data.news.filter(Boolean) : [];
  } catch (error) {
    console.log(error);
    return [];
  }
}
// ==============================
const MoreNews = ({ news, start = 0 }) => {
  const items = news.slice(start, start + 8);

  if (!items.length) return null;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item, i) => (
          <ExcerptCard
            key={key(item, start + i)}
            item={item}
          />
        ))}
      </div>

      {start + 8 < news.length && (
        <details className="mt-6">
          <summary className="list-none cursor-pointer text-center">
            <span className="inline-block px-6 py-2 border border-gray-400 text-[#111] font-bold hover:bg-[#BB131A] hover:text-white hover:border-[#BB131A] transition cursor-pointer">
              আরও খবর দেখুন
            </span>
          </summary>

          <div className="mt-6">
            <MoreNews news={news} start={start + 8} />
          </div>
        </details>
      )}
    </>
  );
};
// ================= LOAD MORE NEWS =================

const getCategory = (category) =>
  getNews(`/api/news/category?category=${encodeURIComponent(category)}`);

async function getAd(position) {
  try {
    const res = await fetch(`${base_api_url}/api/ads?position=${position}`, { cache: "no-store" });
    if (!res.ok) {
      console.log("AD API ERROR:", position, res.status);
      return null;
    }
    const data = await res.json();
    return data?.ads?.find((a) => a.position === position) || null;
  } catch (error) {
    console.log(error);
    return null;
  }
}

// ================= HELPERS =================
const getImage = (img) => {
  const first = Array.isArray(img) ? img[0] : img;
  const path =
    typeof first === "string"
      ? first
      : first?.url || first?.secure_url || first?.image || first?.imageUrl || first?.thumbnail || first?.path;
  if (typeof path !== "string" || !path) return PLACEHOLDER;
  return path.startsWith("http") ? path : `${base_api_url}/${path.replace(/^\/+/, "")}`;
};

const cleanText = (html) =>
  typeof html === "string" ? html.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ") : "";

const formatDate = (value) => {
  const d = new Date(value);
  if (!value || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
};

const href = (item) => `/news/${item?.slug || item?._id}`;
const key = (item, i) => item._id || i;

// ================= SMALL PARTS =================
const Thumb = ({ item, className }) => (
  <div className={`relative shrink-0 overflow-hidden bg-gray-100 ${className}`}>
    <Image
      src={getImage(item?.image)}
      alt={item?.title || "news"}
      fill
      unoptimized
      className="object-fill duration-500 group-hover:scale-105"
    />
  </div>
);

const Title = ({ children, className = "text-[16px] leading-[1.55]" }) => (
  <h3 className={`font-bold text-[#111] break-words duration-300 group-hover:text-[#BB131A] ${className}`}>
    {children}
  </h3>
);

const Heading = ({ title, slug, right }) => (
  <div className={`border-t border-gray-400 pt-2 mb-4 flex ${right ? "justify-end" : ""}`}>
    <h2 className="text-[20px] leading-[1.4] font-bold text-[#111]">
      {slug ? <Link href={`/category/${slug}`} className="hover:text-[#BB131A]">{title}</Link> : title}
    </h2>
  </div>
);

const AdBox = async ({ position, className }) => {
  const ad = await getAd(position);
  const image = ad && <Image src={getImage(ad.image)} alt={ad.title || "ad"} fill unoptimized className="object-fill" />;

  return (
    <div className={`relative overflow-hidden border border-gray-300 flex items-center justify-center text-gray-400 ${className}`}>
      {!ad ? (
        "বিজ্ঞাপন"
      ) : /^https?:\/\//.test(ad.link) ? (
        <a href={ad.link} target="_blank" rel="noopener noreferrer sponsored" className="absolute inset-0">
          {image}
        </a>
      ) : (
        image
      )}
    </div>
  );
};

// ছবি উপরে, নিচে title, বিবরণ ও তারিখ
const ExcerptCard = ({ item, className = "", titleClass = "" }) => (
  <Link href={href(item)} className={`group block ${className}`}>
    <Thumb item={item} className="w-full aspect-[7/4]" />
    <div className="px-1">
      <Title className={`mt-3 text-[17px] leading-[1.55] line-clamp-2 ${titleClass}`}>{item.title}</Title>
      <p className="mt-2 text-[14px] leading-[1.7] text-gray-600 line-clamp-3">{cleanText(item.description)}</p>
      <p className="mt-2 text-[13px] text-gray-500">◷ {formatDate(item.date || item.createdAt)}</p>
    </div>
  </Link>
);

// ছবি উপরে, নিচে ছোট title (বিনোদন ও খেলাধুলা)
const SmallCard = ({ item }) => (
  <Link href={href(item)} className="group block">
    <div className="relative">
      <Thumb item={item} className="w-full aspect-[6/5]" />
      {(item.video || item.videoUrl) && (
        <span className="absolute left-2 bottom-2 w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-sm">▶</span>
      )}
    </div>
    <Title className="mt-2 text-[15px] leading-[1.55] line-clamp-2">{item.title}</Title>
  </Link>
);

// ================= MAIN PAGE =================
const HomePage = async () => {
  const [all, opinion, entertainment, rural, sports, mixed, economy, development, literature, education, national, politics, international, pressclub, lifestyle] =
    await Promise.all([
      getNews("/api/news"), ...Object.values(CATEGORIES).map(getCategory),
      ...["national", "politics", "international", "pressclub", "lifestyle"].map(getCategory),
    ]);

  const hero = all[0];

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-4 py-5">
        {/* HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {hero && (
            <Link href={href(hero)} className="group block lg:col-span-5">
              <Thumb item={hero} className="w-full aspect-[16/10]" />
              <Title className="mt-3 text-[22px] lg:text-[28px] leading-[1.45] line-clamp-3">{hero.title}</Title>
              <p className="mt-2 text-[15px] leading-[1.7] text-gray-700 line-clamp-2">{cleanText(hero.description)}</p>
            </Link>
          )}
          <div className="lg:col-span-4 divide-y divide-gray-200 lg:border-r lg:border-gray-200 lg:pr-6">
            {all.slice(1, 4).map((item, i) => (
              <Link key={key(item, i)} href={href(item)} className="group flex gap-4 py-4 first:pt-0">
                <Thumb item={item} className="w-[44%] aspect-[4/3]" />
                <Title className="self-center text-[18px] leading-[1.55] line-clamp-3">{item.title}</Title>
              </Link>
            ))}
          </div>
          <AdBox position="sidebar" className="w-full max-w-[323px] mx-auto aspect-[4/7] lg:max-w-none lg:col-span-3 lg:self-start" />
        </section>

        {/* BANNER AD */}
        <AdBox position="banner" className="my-8 w-full aspect-[38/5]" />

       
      <div className="max-w-[1400px] mx-auto px-4 py-6">
        {/* screenshot design শুরু */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-7 lg:border-r lg:border-gray-200 lg:pr-6 min-w-0">
            <Heading title="মতামত" slug={CATEGORIES.opinion} />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {opinion.slice(0, 6).map((item, i) => (
                <Link key={key(item, i)} href={href(item)} className="group flex items-center gap-3">
                  <Thumb item={item} className="w-[64px] h-[64px]" />
                  <Title className="text-[15px] leading-[1.55] line-clamp-3">{item.title}</Title>
                </Link>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <Heading title="বিনোদন" slug={CATEGORIES.entertainment} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {entertainment.slice(0, 3).map((item, i) => (
                <SmallCard key={key(item, i)} item={item} />
              ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-7">
            <Heading title="পল্লী বাংলা" slug={CATEGORIES.rural} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-4">
                {rural.slice(2, 6).map((item, i) => (
                  <Link key={key(item, i)} href={href(item)} className="group flex flex-1 items-center border border-gray-300 p-3">
                    <Title className="line-clamp-3">{item.title}</Title>
                  </Link>
                ))}
              </div>
              <div className="md:col-span-2 grid grid-rows-2 gap-2">
                {rural.slice(0, 2).map((item, i) => (
                  <Link key={key(item, i)} href={href(item)} className="group relative block min-h-[200px] overflow-hidden">
                    <Thumb item={item} className="!absolute inset-0" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
                      <h3 className="text-center text-white font-bold text-[18px] leading-[1.55] line-clamp-2">{item.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <Heading title="খেলাধুলা" slug={CATEGORIES.sports} />
            <div className="flex flex-col gap-4">
              {sports.slice(0, 2).map((item, i) => (
                <SmallCard key={key(item, i)} item={item} />
              ))}
            </div>
          </div>
          <div className="lg:col-span-3">
            <Heading title="পাঁচমিশালী" slug={CATEGORIES.mixed} right />
            <div className="divide-y divide-gray-200">
              {mixed.slice(0, 4).map((item, i) => (
                <Link key={key(item, i)} href={href(item)} className="group flex justify-between gap-3 py-4 first:pt-0">
                  <Title className="line-clamp-3">{item.title}</Title>
                  <Thumb item={item} className="w-[90px] h-[80px]" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* বাণিজ্য-অর্থনীতি + AD */}
        <section className="mb-6">
          <Heading title="বাণিজ্য-অর্থনীতি" slug={CATEGORIES.economy} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {economy.slice(0, 3).map((item, i) => (
              <ExcerptCard key={key(item, i)} item={item} />
            ))}
            <AdBox position="economy" className="w-full aspect-[7/8] self-start lg:col-start-4" />
          </div>
        </section>
      </div>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          <div className="lg:col-span-8 min-w-0">
            <Heading title="রাজনীতি" slug={"politics"} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-4">
                {politics.slice(2, 6).map((item, i) => (
                  <Link key={key(item, i)} href={href(item)} className="group flex flex-1 items-center border border-gray-300 p-3">
                    <Title className="line-clamp-3">{item.title}</Title>
                  </Link>
                ))}
              </div>
              <div className="md:col-span-2 grid grid-rows-2 gap-2">
                {politics.slice(0, 2).map((item, i) => (
                  <Link key={key(item, i)} href={href(item)} className="group relative block min-h-[200px] overflow-hidden">
                    <Thumb item={item} className="!absolute inset-0" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
                      <h3 className="text-center text-white font-bold text-[18px] leading-[1.55] line-clamp-2">{item.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 min-w-0">
            <Heading title="আন্তর্জাতিক" slug={"international"} />
            <div className="divide-y divide-gray-200">
              {international.slice(0, 4).map((item, i) => (
                <Link key={key(item, i)} href={href(item)} className="group flex justify-between gap-3 py-4 first:pt-0">
                  <Title className="line-clamp-3">{item.title}</Title>
                  <Thumb item={item} className="w-[90px] h-[80px]" />
                </Link>
              ))}
            </div>
          </div>
        </section>

      </div>

      {/* প্রেসক্লাব + লাইফস্টাইল */}
      <div className="bg-[#eef8f7] py-6">
        <div className="max-w-[1400px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <Heading title="প্রেসক্লাব" slug="pressclub" />
            <div className="flex flex-col gap-5">
              {pressclub.slice(0, 3).map((item, i) => (
                <Link key={key(item, i)} href={href(item)} className="group flex gap-4">
                  <Thumb item={item} className="w-[36%] aspect-[16/10] self-start" />
                  <div className="min-w-0">
                    <Title className="text-[18px] leading-[1.55] line-clamp-2">{item.title}</Title>
                    <p className="mt-1 text-[15px] leading-[1.7] text-gray-600 line-clamp-3">{cleanText(item.description)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6">
            <Heading title="লাইফস্টাইল" slug="lifestyle" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="divide-y divide-gray-200">
                {lifestyle.slice(1, 5).map((item, i) => (
                  <Link key={key(item, i)} href={href(item)} className="group flex justify-between gap-3 py-4 first:pt-0">
                    <div>
                      {item.writerName && <p className="text-[14px] font-bold text-blue-600">{item.writerName}</p>}
                      <Title className="text-[16px] leading-[1.55] line-clamp-2">{item.title}</Title>
                    </div>
                    <Thumb item={item} className="w-[76px] h-[76px]" />
                  </Link>
                ))}
              </div>
              {lifestyle[0] && (
                <Link href={href(lifestyle[0])} className="group relative block min-h-[420px] overflow-hidden">
                  <Thumb item={lifestyle[0]} className="!absolute inset-0" />
                  <h3 className="absolute inset-x-4 bottom-4 bg-black/60 p-3 text-center text-[18px] leading-[1.55] font-bold text-white line-clamp-2">
                    {lifestyle[0].title}
                  </h3>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      

      {/* উন্নয়ন ও সংগঠন + শিল্প-সাহিত্য */}
      <div className="bg-[#eef8f7] py-5">
        <div className="max-w-[1400px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <Heading title="উন্নয়ন ও সংগঠন" slug={CATEGORIES.development} />
            <div className="flex flex-col gap-5">
              {development.slice(0, 3).map((item, i) => (
                <Link key={key(item, i)} href={href(item)} className="group flex gap-4">
                  <Thumb item={item} className="w-[36%] aspect-[16/10] self-start" />
                  <div className="min-w-0">
                    <Title className="text-[17px] leading-[1.55] line-clamp-2">{item.title}</Title>
                    <p className="mt-1 text-[14px] leading-[1.7] text-gray-600 line-clamp-3">{cleanText(item.description)}</p>
                    <p className="mt-1 text-[13px] text-gray-500">◷ {formatDate(item.date || item.createdAt)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6">
            <Heading title="শিল্প-সাহিত্য" slug={CATEGORIES.literature} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="divide-y divide-gray-200">
                {literature.slice(1, 5).map((item, i) => (
                  <Link key={key(item, i)} href={href(item)} className="group flex justify-between items-center gap-3 py-4 first:pt-0">
                    <div>
                      <p className="text-[16px] font-bold text-blue-600">{item.writerName}</p>
                      <Title className="text-[15px] leading-[1.55] line-clamp-2">{item.title}</Title>
                    </div>
                    <Thumb item={item} className="w-[70px] h-[70px] border border-gray-400" />
                  </Link>
                ))}
              </div>
              {literature[0] && (
                <Link href={href(literature[0])} className="group relative block min-h-[420px] overflow-hidden">
                  <Thumb item={literature[0]} className="!absolute inset-0" />
                  <h3 className="absolute inset-x-6 bottom-4 bg-black/50 p-2 text-center text-[17px] leading-[1.55] font-bold text-white line-clamp-2">
                    {literature[0].title}
                  </h3>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-6">
        {/* শিক্ষা ও স্বাস্থ্য - grid */}
     

        {/* শিক্ষা ও স্বাস্থ্য - slider */}
        <section>
          <Heading title="শিক্ষা ও স্বাস্থ্য" slug={CATEGORIES.education} />
          <NewsSlider>
            {(education.length > 4 ? education.slice(4, 12) : education).map((item, i) => (
              <ExcerptCard
                key={key(item, i)}
                item={item}
                className="shrink-0 snap-start w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)] bg-[#eef6fb] pb-3 text-center"
              />
            ))}
          </NewsSlider>
        </section>
        {/* আরও খবর */}
       {/* আরও খবর */}
{/* আরও খবর */}
<section className="mt-8">
  <Heading title="আরও খবর" />

  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    {all.slice(4, 12).map((item, i) => (
      <ExcerptCard key={key(item, i)} item={item} />
    ))}
  </div>

  {all.length > 12 && (
    <details className="mt-6">
      <summary className="list-none cursor-pointer text-center">
        <span className="inline-block px-6 py-2 border border-gray-400 text-[#111] font-bold hover:bg-[#BB131A] hover:text-white hover:border-[#BB131A] transition cursor-pointer">
          আরও খবর দেখুন
        </span>
      </summary>

      <div className="mt-6">
        <MoreNews news={all} start={12} />
      </div>
    </details>
  )}
</section>
      </div>
    </main>
  );
};

export default HomePage;