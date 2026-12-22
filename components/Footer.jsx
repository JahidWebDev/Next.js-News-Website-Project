import Image from "next/image";
import Link from "next/link";
import logofooter from "../images/InfomailIcon.png";
import { FaFacebookF, FaYoutube, FaInstagram, FaXTwitter } from "react-icons/fa6";

// ================= SOCIAL =================
const socialLinks = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    Icon: FaFacebookF,
    className: "bg-[#1877F2] text-white",
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    Icon: FaYoutube,
    className: "bg-[#d90000] text-white",
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    Icon: FaInstagram,
    className: "bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-white",
  },
  {
    name: "X",
    href: "https://x.com",
    Icon: FaXTwitter,
    className: "bg-white text-black",
  },
];

// ================= FOOTER LINKS =================
const footerLinks = [
  { name: "আমাদের সম্পর্কে", href: "/about" },
  { name: "বিজ্ঞাপন", href: "/advertisement" },
  { name: "নীতি ও শর্ত", href: "/terms-condition" },
  { name: "যোগাযোগ", href: "/contact" },
];

const Footer = () => {
  return (
    <footer className="mt-16 w-full bg-[#f6f6f6] text-black">
      <div className="mx-auto grid max-w-[1054px] grid-cols-1 px-4 py-12 lg:grid-cols-[375px_1fr] lg:pb-[118px] lg:pt-16">
        {/* LEFT: LOGO + SOCIAL */}
        <div className="flex flex-col items-center justify-center border-b border-gray-300 pb-8 lg:items-start lg:border-b-0 lg:border-r lg:pb-0">
          <div className="flex w-[270px] flex-col items-center">
            <Link href="/">
              <Image
                src={logofooter}
                alt="শব্দপথ"
                priority
                className="h-auto max-h-[90px] w-[270px] object-contain"
              />
            </Link>

            <div className="mt-6 flex items-center gap-4">
              {socialLinks.map(({ name, href, Icon, className }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className={`flex h-[30px] w-[30px] items-center justify-center rounded-full text-[16px] transition-transform hover:scale-110 ${className}`}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: INFO */}
        <div className="pt-8 text-center text-[16px] leading-[23px] lg:pl-[119px] lg:pt-0 lg:text-left">
          <address className="not-italic">
            <p>
              প্রধান সম্পাদক: <strong>সৈয়দ আসিফ রহমান</strong>
            </p>
            <p>
              সম্পাদকীয় কার্যালয়: ২০২ কাজী নজরুল ইসলাম এভিনিউ, কারওয়ান বাজার, ঢাকা-১২১৫।
            </p>
            <p>
              একটি <strong>বেঙ্গল মিডিয়া কর্পোরেশন লিমিটেড</strong>-এর প্রতিষ্ঠান
            </p>
            <p>ফোন: +৮৮০-২-৫৫০১৩১১১-১৫, ই-মেইল: news@rtvbd.tv</p>
            <p>নিউজ রুম: +৮৮০-১৭৮৮-৮৪৬১৬১-৭৩</p>
            <p>বিজ্ঞাপন: rtvdigitalad@gmail.com</p>
          </address>

          <p className="mt-9 max-w-[528px] max-lg:mx-auto">
            এই ওয়েব সাইটের সকল কনটেন্টের স্বত্ব সংরক্ষিত। পূর্বানুমতি ব্যতীত কোনো
            লেখা, ছবি বা তথ্য কপি, বিতরণ বা পুনঃপ্রকাশ করা সম্পূর্ণরূপে নিষিদ্ধ।
          </p>

          <nav className="mt-6 flex max-w-[528px] flex-wrap justify-center gap-3 max-lg:mx-auto lg:justify-between">
            {footerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="min-w-[96px] border border-[#4da3ff] px-1 text-center leading-[22px] transition-colors hover:bg-[#4da3ff] hover:text-white"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <p className="mt-6 text-[12px]">স্বত্ব: শব্দপথ</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;