import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hrak.vercel.app";
  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/events/trails`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/events`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/community`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/community/teams`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/challenges`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/challenges/leaderboard`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.5 },
    { url: `${base}/impact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/privacy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.2 },
  ];
}
