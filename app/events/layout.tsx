import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "الفعاليات الرياضية",
  description:
    "اكتشف فعاليات حَرَاك القادمة واحجز مكانك في المغامرات السعودية.",
};

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
