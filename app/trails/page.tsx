import type { Metadata } from "next";
import { Suspense } from "react";
import TrailsPage from "./TrailsPage";

export const metadata: Metadata = {
  title: "دليل المسارات السعودية",
  description:
    "اكتشف مسارات المشي والجري والدراجات في السعودية وفلترها حسب النشاط والصعوبة والموقع.",
};

export default function Trails() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <TrailsPage />
    </Suspense>
  );
}
