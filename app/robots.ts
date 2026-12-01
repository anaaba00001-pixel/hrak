import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hrak.vercel.app";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/log-activity", "/events/manage"] }, sitemap: `${base}/sitemap.xml`, host: base };
}
