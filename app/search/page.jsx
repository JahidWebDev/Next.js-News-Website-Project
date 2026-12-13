import { base_api_url } from "@/config/config";

async function getNews(search) {
  const res = await fetch(
    `${base_api_url}/api/news/search?q=${search}`,
    {
      cache: "no-store",
    }
  );

  return res.json();
}

export default async function Page({ searchParams }) {
  const q = searchParams.q || "";

  const data = await getNews(q);

  return (
    <div className="max-w-6xl mx-auto p-5">
      <h2 className="text-2xl font-bold mb-5">
        Search: {q}
      </h2>

      {data.news?.map((item) => (
        <div key={item._id}>
          <a href={`/news/${item.slug}`}>
            {item.title}
          </a>
        </div>
      ))}
    </div>
  );
}