import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "تعرّف على حَرَاك ورسالته في اكتشاف المغامرات السعودية وبناء مجتمع نشط.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
