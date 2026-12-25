// আপনার YouTube Channel ID (UC দিয়ে শুরু হয়)
const CHANNEL_ID = "https://www.youtube.com/@infomailbd";

export const metadata = {
  title: "Live TV",
  description: "Watch our live news broadcast",
};

export default function LivePage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="border-b-2 border-red-600 pb-3 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Live TV
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Watch our live news broadcast
          </p>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="bg-red-600 text-white px-3 py-1 rounded text-sm font-semibold animate-pulse">
            ● LIVE
          </span>
          <span className="text-gray-600 text-sm">Live News Streaming</span>
        </div>

        <div className="w-full aspect-video bg-black rounded-lg overflow-hidden">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/live_stream?channel=${CHANNEL_ID}&autoplay=1&mute=1`}
            title="Live News TV"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </div>
    </main>
  );
}