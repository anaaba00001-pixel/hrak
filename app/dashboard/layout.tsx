import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "لوحة حسابك في حَرَاك لمتابعة الأنشطة والنقاط والتخطيط للمغامرة القادمة.",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
