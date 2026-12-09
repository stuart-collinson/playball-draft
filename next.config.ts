import type { NextConfig } from "next"
import { RETIRED_STAT_SLUGS } from "./src/lib/constants/Stats"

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
