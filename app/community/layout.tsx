import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "مجتمع حَرَاك",
  description:
    "تواصل مع المشاركين وانضم إلى فرق المشي والجري والدراجات في مجتمع حَرَاك.",
};

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
