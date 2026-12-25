export const metadata = { title: "বিজ্ঞাপন | ইনফোমেইল বিডি" };

const paragraphs = [
  "Infomail BD একটি অনলাইন সংবাদমাধ্যম, যেখানে প্রতিদিন পাঠকরা দেশ-বিদেশের বিভিন্ন খবর, তথ্য ও সমসাময়িক বিষয় সম্পর্কে জানতে পারেন। আপনার পণ্য, সেবা কিংবা প্রতিষ্ঠানের প্রচারের জন্য আমাদের ওয়েবসাইটে রয়েছে বিজ্ঞাপন প্রকাশের সুযোগ।",
  "আমাদের ওয়েবসাইটের হোমপেজ, নিউজ আর্টিকেল পেজ, ক্যাটাগরি পেজসহ বিভিন্ন স্থানে বিজ্ঞাপন প্রদানের ব্যবস্থা রয়েছে।",
  "বিজ্ঞাপনের রেট, স্পনসরশিপ প্যাকেজ কিংবা ক্যাম্পেইন-সংক্রান্ত যেকোনো তথ্যের জন্য আমাদের বিজ্ঞাপন বিভাগের সঙ্গে যোগাযোগ করুন।",
];

export default function AdvertisementPage() {
  return (
    <main className="mx-auto max-w-6xl bg-white px-4 py-10 text-gray-800">
      <header className="border-b border-gray-300 pb-6 text-center">
        <p className="text-4xl font-extrabold text-gray-900">ইনফোমেইল <span className="text-red-600">বিডি</span></p>
        <p className="mt-2 text-sm font-semibold">জ্ঞানসমৃদ্ধ, সচেতন ও মানবিক জাতি গঠনের প্রত্যয়</p>
      </header>

      <article className="mx-auto max-w-2xl  border-gray-300 py-6 leading-8">
        <h1 className="text-3xl font-bold text-sky-600">বিজ্ঞাপন</h1>
        <p className="mb-6 text-sm text-gray-600">আপনার ব্র্যান্ড পৌঁছে দিন InfoMailBD-এর পাঠকদের কাছে।</p>

        {paragraphs.map((t) => <p key={t} className="mb-5 text-lg">{t}</p>)}

        <p className="mt-6 text-red-600">ফোন:</p>
        <a href="tel:+8801788149189" className="text-lg hover:underline">+৮৮০ ১৭৮৮১৪৯১৮৯</a>

        <p className="mt-5 text-red-600">ই-মেইল:</p>
        <a href="mailto:ads@infomailbd.com" className="break-all text-lg hover:underline">ads@infomailbd.com</a>
      </article>
    </main>
  );
}