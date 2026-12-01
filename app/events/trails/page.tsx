import type { Metadata } from "next";
import { Suspense } from "react";
import TrailsPage from "~/trails/TrailsPage";

export const metadata: Metadata = { title: "دليل المسارات المحلية", description: "اكتشف المسارات المحلية والفعاليات الرياضية المقامة عليها." };
export default function EventTrailsPage() { return <Suspense fallback={<div className="min-h-screen bg-background" />}><TrailsPage /></Suspense>; }
