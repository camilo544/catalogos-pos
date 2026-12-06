import type { NextConfig } from "next";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.flystock.com.co/api";

const nextConfig: NextConfig = {
  // Enlaces compartibles: el backend responde con las etiquetas de vista previa (WhatsApp, etc.)
  // a los bots y redirige a las personas al catálogo. Así el enlace sale de este mismo dominio.
  async rewrites() {
    return [{ source: "/share/:id", destination: `${API_URL}/share/:id` }];
  },
  images: {
    minimumCacheTTL: 2592000, // 30 días
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.flystock.com.co",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "flystock-product-images.s3.us-east-2.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "effierp.s3.us-east-2.amazonaws.com",
        pathname: "/public/images/**",
      },
    ],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [48, 96, 192, 384],
  },
};

export default nextConfig;