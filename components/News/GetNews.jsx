
import Image from "next/image";
import Link from "next/link";
import { base_api_url } from "@/config/config";

const PLACEHOLDER = "https://placehold.co/600x400/png";

// Dashboard-এর category value-র সাথে হুবহু মিল থাকতে হবে
const CATEGORIES = {
  opinion: "opinion",
  entertainment: "entertainment",
  rural: "country",
  sports: "sports",
  mixed: "miscellaneous",
  economy: "economy",
  development: "development",
  literature: "culture",
  educationHealth: "education-health",
  politics: "politics",
  international: "international",
  pressclub: "pressclub",
  lifestyle: "lifestyle",
};

// ================= FETCH =================
async function getNews(path) {
  try {
    const res = await fetch(`${base_api_url}${path}`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) return [];

    const data = await res.json();

    return Array.isArray(data?.news)
      ? data.news.filter(Boolean)
      : [];
  } catch (error) {
    console.log("GET NEWS ERROR:", error);
    return [];
  }
}

// ================= FEATURED NEWS =================
async function getFeaturedNews() {
  try {
    const res = await fetch(`${base_api_url}/api/news/featured`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) return null;

    const data = await res.json();

    return data?.success && data?.news
      ? data.news
      : null;
  } catch (error) {
    console.log("FEATURED NEWS ERROR:", error);
    return null;
  }
}

const getCategory = (category) =>
  getNews(
    `/api/news/category?category=${encodeURIComponent(category)}`
  );

// নাম অনুযায়ী data ফেরত দেয়
async function getAllCategories() {
  const entries = await Promise.all(
    Object.entries(CATEGORIES).map(async ([name, slug]) => [
      name,
      await getCategory(slug),
    ])
  );

  return Object.fromEntries(entries);
}

async function getAd(position) {
  try {
    const res = await fetch(
      `${base_api_url}/api/ads?position=${position}`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) return null;

    const data = await res.json();

    return (
      data?.ads?.find((a) => a.position === position) || null
    );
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
      : first?.url ||
        first?.secure_url ||
        first?.image ||
        first?.imageUrl ||
        first?.thumbnail ||
        first?.path;

  if (typeof path !== "string" || !path) return PLACEHOLDER;

  return path.startsWith("http")
    ? path
    : `${base_api_url}/${path.replace(/^\/+/, "")}`;
};

const cleanText = (html) =>
  typeof html === "string"
    ? html.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ")
    : "";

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

// ================= REMOVE DUPLICATE NEWS =================
const removeNewsById = (news, excludedId) => {
  if (!Array.isArray(news)) return [];

  if (!excludedId) return news;

  return news.filter(
    (item) => String(item?._id) !== String(excludedId)
  );
};

// ================= SMALL PARTS =================
const Thumb = ({ item, className }) => (
  <div
    className={`relative shrink-0 overflow-hidden bg-gray-100 ${className}`}
  >
    <Image
      src={getImage(item?.image)}
      alt={item?.title || "news"}
      fill
      unoptimized
      className="object-cover duration-500 group-hover:scale-105"
    />
  </div>
);

const Title = ({
  children,
  className = "text-[16px] leading-[1.55]",
}) => (
  <h3
    className={`font-bold text-[#111] break-words duration-300 group-hover:text-[#BB131A] ${className}`}
  >
    {children}
  </h3>
);

const Heading = ({ title, slug, right }) => (
  <div
    className={`border-t border-gray-400 pt-2 mb-4 flex ${
      right ? "justify-end" : ""
    }`}
  >
    <h2 className="text-[20px] leading-[1.4] font-bold text-[#111]">
      {slug ? (
        <Link
          href={`/category/${slug}`}
          className="hover:text-[#BB131A]"
        >
          {title}
        </Link>
      ) : (
        title
      )}
    </h2>
  </div>
);

const AdBox = async ({ position, className }) => {
  const ad = await getAd(position);

  const image = ad && (
    <Image
      src={getImage(ad.image)}
      alt={ad.title || "ad"}
      fill
      unoptimized
      className="object-fill"
    />
  );

  return (
    <div
      className={`relative overflow-hidden border border-gray-300 flex items-center justify-center text-gray-400 ${className}`}
    >
      {!ad ? (
        "বিজ্ঞাপন"
      ) : /^https?:\/\//.test(ad.link) ? (
        <a
          href={ad.link}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="absolute inset-0"
        >
          {image}
        </a>
      ) : (
        image
      )}
    </div>
  );
};

const ExcerptCard = ({ item, className = "" }) => (
  <Link
    href={href(item)}
    className={`group block ${className}`}
  >
    <Thumb
      item={item}
      className="w-full aspect-[16/10]"
    />

    <div className="px-1">
      <Title className="mt-3 text-[17px] leading-[1.55] line-clamp-2">
        {item.title}
      </Title>

      <p className="mt-2 text-[14px] leading-[1.7] text-gray-600 line-clamp-3">
        {cleanText(item.description)}
      </p>

      <p className="mt-2 text-[13px] text-gray-500">
        ◷ {formatDate(item.date || item.createdAt)}
      </p>
    </div>
  </Link>
);

const SmallCard = ({ item }) => (
  <Link href={href(item)} className="group block">
    <div className="relative">
      <Thumb
        item={item}
        className="w-full aspect-[16/10]"
      />

      {(item.video || item.videoUrl) && (
        <span className="absolute left-2 bottom-2 w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-sm">
          ▶
        </span>
      )}
    </div>

    <Title className="mt-2 text-[15px] leading-[1.55] line-clamp-2">
      {item.title}
    </Title>
  </Link>
);

// বামে ৪টা title box, ডানে ২টা বড় ছবি
const FeatureBlock = ({ news }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div className="flex flex-col gap-4">
      {news.slice(2, 6).map((item, i) => (
        <Link
          key={key(item, i)}
          href={href(item)}
          className="group flex flex-1 items-center border border-gray-300 p-3"
        >
          <Title className="line-clamp-3">
            {item.title}
          </Title>
        </Link>
      ))}
    </div>

    <div className="md:col-span-2 grid content-start gap-2">
      {news.slice(0, 2).map((item, i) => (
        <Link
          key={key(item, i)}
          href={href(item)}
          className="group relative block aspect-[16/10] overflow-hidden"
        >
          <Thumb
            item={item}
            className="!absolute inset-0"
          />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
            <h3 className="text-center text-white font-bold text-[18px] leading-[1.55] line-clamp-2">
              {item.title}
            </h3>
          </div>
        </Link>
      ))}
    </div>
  </div>
);

// বামে title, ডানে ছোট ছবি
const SideList = ({ news, className = "" }) => (
  <div className={`divide-y divide-gray-200 ${className}`}>
    {news.map((item, i) => (
      <Link
        key={key(item, i)}
        href={href(item)}
        className="group flex justify-between items-center gap-3 py-4 first:pt-0"
      >
        <div className="min-w-0">
          <Title className="text-[16px] leading-[1.55] line-clamp-3">
            {item.title}
          </Title>
        </div>

        <Thumb
          item={item}
          className="w-[112px] aspect-[16/10]"
        />
      </Link>
    ))}
  </div>
);

// বামে ছবি, ডানে title ও বিবরণ
const RowList = ({ news }) => (
  <div className="flex flex-col gap-5">
    {news.slice(0, 3).map((item, i) => (
      <Link
        key={key(item, i)}
        href={href(item)}
        className="group flex gap-5"
      >
        <Thumb
          item={item}
          className="w-[calc(50%-10px)] aspect-[16/10] self-start"
        />

        <div className="flex-1 min-w-0">
          <Title className="text-[17px] leading-[1.55] line-clamp-2">
            {item.title}
          </Title>

          <p className="mt-1 text-[14px] leading-[1.7] text-gray-600 line-clamp-3">
            {cleanText(item.description)}
          </p>

          <p className="mt-1 text-[13px] text-gray-500">
            ◷ {formatDate(item.date || item.createdAt)}
          </p>
        </div>
      </Link>
    ))}
  </div>
);

// বামে list, ডানে বড় ছবি
const ListWithPoster = ({ news }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
    <SideList news={news.slice(1, 5)} />

    {news[0] && (
      <Link
        href={href(news[0])}
        className="group relative block self-start aspect-[16/10] overflow-hidden"
      >
        <Thumb
          item={news[0]}
          className="!absolute inset-0"
        />

        <h3 className="absolute inset-x-0 bottom-0 bg-black/40 backdrop-blur-md p-3 text-center text-[18px] leading-[1.55] font-bold text-white line-clamp-2">
          {news[0].title}
        </h3>
      </Link>
    )}
  </div>
);

const MoreButton = () => (
  <summary className="list-none cursor-pointer text-center">
    <span className="inline-block px-6 py-2 border border-gray-400 text-[#111] font-bold hover:bg-[#BB131A] hover:text-white hover:border-[#BB131A] transition">
      আরও খবর দেখুন
    </span>
  </summary>
);

const MoreNews = ({ news, start }) => (
  <details className="mt-6">
    <MoreButton />

    <div className="mt-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {news.slice(start, start + 8).map((item, i) => (
          <ExcerptCard
            key={key(item, i)}
            item={item}
          />
        ))}
      </div>

      {start + 8 < news.length && (
        <MoreNews
          news={news}
          start={start + 8}
        />
      )}
    </div>
  </details>
);

// ================= MAIN PAGE =================
const HomePage = async () => {
  // Featured, All News এবং Category একসাথে Fetch
  const [all, c, featured] = await Promise.all([
    getNews("/api/news"),
    getAllCategories(),
    getFeaturedNews(),
  ]);

  // Pin করা News থাকলে সেটিই Hero হবে
  // না থাকলে Latest News প্রথমে দেখাবে
  const hero = featured || all[0] || null;

  // Hero News ID
  const heroId = hero?._id?.toString();

  // Hero News বাদ দিয়ে বাকি News
  const remainingNews = removeNewsById(all, heroId);

  // Featured News যেন Category Section-এও Duplicate না হয়
  const filteredCategories = Object.fromEntries(
    Object.entries(c).map(([name, news]) => [
      name,
      removeNewsById(news, heroId),
    ])
  );

  // ================= MAIN PAGE =================
  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-4 py-5">

        {/* HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-[5.5fr_4fr_2.5fr] gap-6">

          {/* Featured / Pinned News */}
          {hero && (
            <Link
              href={href(hero)}
              className="group block min-w-0"
            >
              <Thumb
                item={hero}
                className="w-full aspect-[16/10]"
              />

              <Title className="mt-3 text-[22px] lg:text-[28px] leading-[1.45] line-clamp-3">
                {hero.title}
              </Title>

              <p className="mt-2 text-[15px] leading-[1.7] text-gray-700 line-clamp-2">
                {cleanText(hero.description)}
              </p>
            </Link>
          )}

          {/* Latest News List */}
          <div className="min-w-0 divide-y divide-gray-200 lg:border-r lg:border-gray-200 lg:pr-6">

            {remainingNews.slice(0, 3).map((item, i) => (
              <Link
                key={key(item, i)}
                href={href(item)}
                className="group flex gap-4 py-4 first:pt-0"
              >
                <Thumb
                  item={item}
                  className="w-[44%] aspect-[16/10]"
                />

                <Title className="self-center text-[18px] leading-[1.55] line-clamp-3">
                  {item.title}
                </Title>
              </Link>
            ))}

          </div>

          {/* Advertisement */}
          <AdBox
            position="sidebar"
            className="w-full max-w-[323px] mx-auto aspect-[4/7] lg:max-w-none lg:self-start"
          />

        </section>

        <AdBox
          position="banner"
          className="my-8 w-full aspect-[38/5]"
        />

        {/* মতামত + বিনোদন */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">

          <div className="lg:col-span-7 lg:border-r lg:border-gray-200 lg:pr-6 min-w-0">
            <Heading
              title="মতামত"
              slug={CATEGORIES.opinion}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredCategories.opinion.slice(0, 6).map((item, i) => (
                <Link
                  key={key(item, i)}
                  href={href(item)}
                  className="group flex items-center gap-3"
                >
                  <Thumb
                    item={item}
                    className="w-[96px] aspect-[16/10]"
                  />

                  <Title className="text-[15px] leading-[1.55] line-clamp-3">
                    {item.title}
                  </Title>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Heading
              title="বিনোদন"
              slug={CATEGORIES.entertainment}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {filteredCategories.entertainment.slice(0, 3).map((item, i) => (
                <SmallCard
                  key={key(item, i)}
                  item={item}
                />
              ))}
            </div>
          </div>

        </section>

        {/* পল্লী বাংলা + খেলাধুলা + পাঁচমিশালী */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">

          <div className="lg:col-span-7">
            <Heading
              title="পল্লী বাংলা"
              slug={CATEGORIES.rural}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredCategories.rural.slice(0, 4).map((item, i) => (
                <Link
                  key={key(item, i)}
                  href={href(item)}
                  className="group relative block aspect-[16/10] overflow-hidden"
                >
                  <Thumb
                    item={item}
                    className="!absolute inset-0"
                  />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12">
                    <h3 className="text-center text-white font-bold text-[18px] leading-[1.55] line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <Heading
              title="খেলাধুলা"
              slug={CATEGORIES.sports}
            />

            <div className="flex flex-col gap-4">
              {filteredCategories.sports.slice(0, 2).map((item, i) => (
                <SmallCard
                  key={key(item, i)}
                  item={item}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <Heading
              title="পাঁচমিশালী"
              slug={CATEGORIES.mixed}
              right
            />

            <SideList
              news={filteredCategories.mixed.slice(0, 4)}
            />
          </div>

        </section>

        {/* বাণিজ্য-অর্থনীতি */}
        <section className="mb-8">

          <Heading
            title="বাণিজ্য-অর্থনীতি"
            slug={CATEGORIES.economy}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {filteredCategories.economy.slice(0, 3).map((item, i) => (
              <ExcerptCard
                key={key(item, i)}
                item={item}
              />
            ))}

            <AdBox
              position="economy"
              className="w-full aspect-[7/8] self-start lg:col-start-4"
            />

          </div>
        </section>

        {/* রাজনীতি + আন্তর্জাতিক */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">

          <div className="lg:col-span-8 min-w-0">

            <Heading
              title="রাজনীতি"
              slug={CATEGORIES.politics}
            />

            <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-2">

              {filteredCategories.politics.slice(0, 3).map((item, i) => {

                const total = Math.min(
                  filteredCategories.politics.length,
                  3
                );

                const isBig = i === 0;

                let position = "md:col-start-1";

                if (isBig && total === 3) {
                  position = "md:col-start-2 md:row-start-1 md:row-span-2 md:aspect-auto md:h-full";
                }

                if (isBig && total === 2) {
                  position = "md:col-start-2 md:row-start-1";
                }

                if (isBig && total === 1) {
                  position = "md:col-span-2";
                }

                return (
                  <Link
                    key={key(item, i)}
                    href={href(item)}
                    className={`group relative block self-start overflow-hidden aspect-[16/10] ${position}`}
                  >

                    <Thumb
                      item={item}
                      className="!absolute inset-0"
                    />

                    <div
                      className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent ${
                        isBig ? "p-4 pt-16" : "p-2 pt-8"
                      }`}
                    >
                      <h3
                        className={`text-center text-white font-bold leading-[1.55] line-clamp-2 ${
                          isBig ? "text-[22px]" : "text-[14px]"
                        }`}
                      >
                        {item.title}
                      </h3>
                    </div>

                  </Link>
                );
              })}

            </div>
          </div>

          <div className="lg:col-span-4 min-w-0">

            <Heading
              title="আন্তর্জাতিক"
              slug={CATEGORIES.international}
            />

            <SideList
              news={filteredCategories.international.slice(0, 4)}
            />

          </div>

        </section>

      </div>

      {/* প্রেসক্লাব + লাইফস্টাইল */}
      <div className="bg-[#eef8f7] pt-6">

        <div className="max-w-[1400px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">

          <div className="flex flex-col lg:col-span-6">

            <Heading
              title="প্রেসক্লাব"
              slug={CATEGORIES.pressclub}
            />

            <RowList
              news={filteredCategories.pressclub}
            />

          </div>

          <div className="flex flex-col lg:col-span-6">

            <Heading
              title="লাইফস্টাইল"
              slug={CATEGORIES.lifestyle}
            />

            <ListWithPoster
              news={filteredCategories.lifestyle}
            />

          </div>

        </div>
      </div>

      {/* উন্নয়ন ও সংগঠন + শিল্প-সাহিত্য */}
      <div className="bg-[#eef8f7] pt-6">

        <div className="max-w-[1400px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">

          <div className="flex flex-col lg:col-span-6">

            <Heading
              title="উন্নয়ন ও সংগঠন"
              slug={CATEGORIES.development}
            />

            <RowList
              news={filteredCategories.development}
            />

          </div>

          <div className="flex flex-col lg:col-span-6">

            <Heading
              title="শিল্প-সাহিত্য"
              slug={CATEGORIES.literature}
            />

            <ListWithPoster
              news={filteredCategories.literature}
            />

          </div>

        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4">

        {/* শিক্ষা ও স্বাস্থ্য */}
        <section>

          <Heading
            title="শিক্ষা ও স্বাস্থ্য"
            slug={CATEGORIES.educationHealth}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {filteredCategories.educationHealth.slice(0, 8).map((item, i) => (
              <ExcerptCard
                key={key(item, i)}
                item={item}
              />
            ))}

          </div>
        </section>

        {/* আরও খবর */}
        <section className="mt-8 mb-16">

          <Heading title="আরও খবর" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {remainingNews.slice(3, 11).map((item, i) => (
              <ExcerptCard
                key={key(item, i)}
                item={item}
              />
            ))}

          </div>

          {remainingNews.length > 11 && (
            <MoreNews
              news={remainingNews}
              start={11}
            />
          )}

        </section>

      </div>
    </main>
  );
};

export default HomePage;
