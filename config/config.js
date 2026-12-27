const local_api_url = "http://localhost:5000";
const production_api_url = "https://infomailbd.com";

// npm run dev hole local, npm run build hole live
const base_api_url =
  process.env.NODE_ENV === "production" ? production_api_url : local_api_url;

export { base_api_url };