import type { NextConfig } from "next"

const RETIRED_STAT_SLUGS = ["luck", "form", "pace", "round-robin", "streaks", "consistency"]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    staleTimes: {
      dynamic: 30,
    },
  },
  redirects: async () => [
    {
      source: `/stats/:league/:stat(${RETIRED_STAT_SLUGS.join("|")})`,
      destination: "/extra",
      permanent: false,
    },
  ],
}

export default nextConfig
