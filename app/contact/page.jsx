export const metadata = { title: "যোগাযোগ | ইনফোমেইল বিডি" };

const emails = ["news@infomailbd.com", "editor@infomailbd.com", "ads@infomailbd.com"];

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl bg-white px-4 py-12 text-center text-gray-800">
      <h1 className="border-b border-gray-300 pb-4 text-3xl font-bold text-red-600">যোগাযোগ</h1>

      <address className="space-y-6  py-7 text-lg not-italic leading-8">
        <div>
          <h2 className="text-red-600">সম্পাদকীয় কার্যালয়:</h2>
          <p>বাড়ি নং- ২৩, ব্লক-এফ, রোড নং-৪, রামপুরা বণশ্রী, ঢাকা।</p>
        </div>
        <div>
          <h2 className="text-red-600">ফোন:</h2>
          <a href="tel:+8801788149189" className="hover:underline">+৮৮০ ১৭৮৮১৪৯১৮৯</a>
        </div>
        <div>
          <h2 className="text-red-600">ই-মেইল:</h2>
          {emails.map((e) => (
            <a key={e} href={`mailto:${e}`} className="block break-all hover:underline">{e}</a>
          ))}
        </div>
      </address>
    </main>
  );
}