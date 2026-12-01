import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "التحديات والنقاط",
  description: "تابع تحديات حَرَاك الأسبوعية وتقدمك ونقاطك المكتسبة من الأنشطة والحضور المؤكد.",
  robots: { index: false },
};

export default function ChallengesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
