/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = {
  // As texturas do globo mudam de nome de versão (?v=) quando mudam: podem ficar um ano no cache.
  async headers() {
    return [{ source: "/globe/:arquivo*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
      },
      { hostname: "icons.duckduckgo.com" },
      { hostname: "res.cloudinary.com" },
      { hostname: "www.google.com" },
      { hostname: "images.unsplash.com" },
    ],
  },
};
