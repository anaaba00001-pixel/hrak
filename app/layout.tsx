import type { Metadata, Viewport } from "next";
import "./app.css";
import Providers from "~/components/Providers";
import { Tajawal } from "next/font/google";
import CookieConsent from "~/components/privacy/CookieConsent";
import ConsentAnalytics from "~/components/privacy/ConsentAnalytics";

const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700", "800"], display: "swap", variable: "--font-tajawal" });

export const metadata: Metadata = {
  title: {
    default: "حراك – اكتشف مغامرتك القادمة",
    template: "%s | حراك",
  },
  description:
    "اكتشف المسارات والفعاليات، تابع تقدمك، وتواصل مع مجتمع محبي الرياضة والمشي.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://hrak.vercel.app"),
  openGraph: {
    type: "website",
    siteName: "حراك",
    locale: "ar_SA",
    title: "حَرَاك — فعاليات ومسارات سعودية",
    description: "احجز فعاليتك الرياضية، اكتشف المسارات السعودية، وسجّل إنجازك مع مجتمع حَرَاك.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "حَرَاك — اكتشف مغامرتك القادمة" }],
  },
  twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        {/* Apply theme before first paint to prevent flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('hrak-theme');if(t==='dark'||(t===null&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
      </head>
      <body className={tajawal.className}>
        <Providers>{children}<CookieConsent /><ConsentAnalytics /></Providers>
      </body>
    </html>
  );
}
