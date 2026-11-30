"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "ar" | "en";

const ar: Record<string, string> = {
  "Home": "الرئيسية", "Trails": "المسارات", "Events": "الفعاليات", "Community": "المجتمع", "About": "عن حراك",
  "Dashboard": "حسابي", "Challenges": "التحديات", "Navigation": "التنقل", "Sign Up": "إنشاء حساب",
  "Sign Up / Log In": "إنشاء حساب / تسجيل الدخول", "Signed in": "تم تسجيل الدخول",
  "Join to track trails & earn badges": "انضم لتتبع مساراتك وكسب الشارات", "Open navigation menu": "فتح قائمة التنقل",
  "Close navigation menu": "إغلاق قائمة التنقل", "Mobile navigation": "التنقل على الجوال",
  "Explore Trails": "استكشف المسارات", "Trail Directory": "دليل المسارات", "Search by name or location...": "ابحث بالاسم أو الموقع...",
  "Difficulty": "الصعوبة", "Type": "النوع", "Sort": "الترتيب", "Sort:": "الترتيب:", "Rating": "التقييم",
  "Distance": "المسافة", "Name": "الاسم", "All": "الكل", "Easy": "سهل", "Moderate": "متوسط", "Hard": "صعب",
  "Clear search": "مسح البحث", "Clear all filters": "مسح جميع المرشحات", "No trails found": "لم نعثر على مسارات",
  "Try adjusting your search or filters.": "جرّب تعديل البحث أو المرشحات.", "Loading trails...": "جارٍ تحميل المسارات...",
  "Unable to load trails": "تعذر تحميل المسارات", "distance": "المسافة", "time": "الوقت", "elevation": "الارتفاع",
  "Loop": "دائري", "Out & Back": "ذهاب وعودة", "Point to Point": "من نقطة إلى نقطة", "Overview": "نظرة عامة",
  "Stats": "الإحصاءات", "Highlights": "أبرز المحطات", "Trail Features": "مميزات المسار", "Best Season": "أفضل موسم",
  "Avg Pace": "متوسط الوتيرة", "Completed": "مكتمل", "Duration": "المدة", "Elevation": "الارتفاع",
  "Difficulty Score": "درجة الصعوبة", "Elevation Gain": "كسب الارتفاع", "Elevation Profile": "منحنى الارتفاع",
  "Start": "البداية", "Finish": "النهاية", "Trail Type": "نوع المسار",
  "Key waypoints and landmarks along this trail.": "أهم المحطات والمعالم على طول هذا المسار.",
  "Start Activity": "ابدأ النشاط", "Share": "مشاركة", "Save": "حفظ", "Saved": "محفوظ", "Close modal": "إغلاق",
  "Welcome back": "مرحبًا بعودتك", "Create your account": "أنشئ حسابك", "Email": "البريد الإلكتروني",
  "Password": "كلمة المرور", "Full name": "الاسم الكامل", "Log In": "تسجيل الدخول", "Sign In": "تسجيل الدخول",
  "Log Out": "تسجيل الخروج", "Profile": "الملف الشخصي", "My Profile": "ملفي الشخصي", "Forgot password?": "نسيت كلمة المرور؟",
  "Don't have an account?": "ليس لديك حساب؟", "Already have an account?": "لديك حساب بالفعل؟", "Continue": "متابعة",
  "Cancel": "إلغاء", "Close": "إغلاق", "Discover Your Next Adventure": "اكتشف مغامرتك القادمة", "Find Your Trail": "اعثر على مسارك",
  "Explore thousands of trails, track your progress, and connect with fellow hikers.": "اكتشف المسارات، تابع تقدمك، وتواصل مع مجتمع محبي المشي.",
  "Featured Trails": "مسارات مميزة", "View All Trails": "عرض كل المسارات", "Popular Trails": "المسارات الشائعة",
  "Upcoming Events": "الفعاليات القادمة", "View All Events": "عرض كل الفعاليات", "Featured Event": "فعالية مميزة",
  "Join Event": "انضم للفعالية", "Register": "تسجيل", "Registered": "مسجّل", "Cancel Registration": "إلغاء التسجيل",
  "Organizer": "المنظم", "Date": "التاريخ", "Location": "الموقع", "Search events...": "ابحث في الفعاليات...",
  "All Events": "كل الفعاليات", "Discover Events": "اكتشف الفعاليات", "Upcoming": "قادمة", "Past": "سابقة", "Free": "مجانية",
  "Find Your Community": "اعثر على مجتمعك", "Groups": "الفرق", "Members": "الأعضاء", "Join Group": "انضم للفريق",
  "Leave Group": "مغادرة الفريق", "Joined": "منضم", "Create Group": "إنشاء فريق", "Recent Activity": "النشاط الأخير",
  "Leaderboard": "لوحة المتصدرين", "Weekly Goals": "أهداف الأسبوع", "Recent Trails": "المسارات الأخيرة",
  "Your Progress": "تقدمك", "Activities": "الأنشطة", "Total Distance": "إجمالي المسافة", "Hours": "الساعات",
  "Badges": "الشارات", "Points": "النقاط", "Next Adventure": "مغامرتك القادمة", "View Details": "عرض التفاصيل",
  "Challenge Yourself": "تحدَّ نفسك", "Active Challenges": "التحديات النشطة", "Join Challenge": "انضم للتحدي",
  "Leave Challenge": "مغادرة التحدي", "Progress": "التقدم", "Reward": "المكافأة", "Log Activity": "تسجيل نشاط",
  "Activity Type": "نوع النشاط", "Walking": "مشي", "Running": "جري", "Cycling": "دراجات", "Save Activity": "حفظ النشاط",
  "Pause": "إيقاف مؤقت", "Resume": "متابعة", "Reset": "إعادة ضبط", "About TrailQuest": "عن حراك",
  "Our Mission": "رسالتنا", "Our Story": "قصتنا", "Contact Us": "تواصل معنا", "Privacy": "الخصوصية",
  "Terms": "الشروط", "Quick Links": "روابط سريعة", "Follow Us": "تابعنا", "All rights reserved.": "جميع الحقوق محفوظة.",
  "Light mode": "الوضع الفاتح", "Dark mode": "الوضع الداكن", "Settings": "الإعدادات", "Error": "خطأ",
  "Loading...": "جارٍ التحميل...", "Try again": "حاول مجددًا", "Search": "بحث", "View": "عرض", "Back": "رجوع", "Next": "التالي",
};

export const dictionaries: Record<Locale, Record<string, string>> = { ar, en: {} };
const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void }>({ locale: "ar", setLocale: () => undefined });
const originals = new WeakMap<Node, string>();
const attributeOriginals = new WeakMap<Element, Map<string, string>>();

function translated(value: string, locale: Locale) {
  if (locale === "en") return value;
  const trimmed = value.trim();
  const direct = dictionaries[locale][trimmed];
  if (direct) return value.replace(trimmed, direct);
  return value.replace(/(\d+) trails (?:nationwide|available|found)/g, "$1 مسارات متاحة")
    .replace(/(\d+) trail found/g, "$1 مسار").replace(/(\d+) spots left/g, "$1 مقاعد متبقية")
    .replace(/(\d+) participants/g, "$1 مشاركين").replace(/(\d+) days left/g, "$1 أيام متبقية");
}

function localize(root: Node, locale: Locale) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = root.nodeType === Node.TEXT_NODE ? [root as Text] : [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    if (!node.parentElement || ["SCRIPT", "STYLE", "CODE"].includes(node.parentElement.tagName)) continue;
    if (!originals.has(node)) originals.set(node, node.nodeValue ?? "");
    node.nodeValue = translated(originals.get(node) ?? "", locale);
  }
  const elements = root.nodeType === Node.ELEMENT_NODE ? [root as Element, ...(root as Element).querySelectorAll("*")] : [...document.querySelectorAll("*")];
  for (const element of elements) {
    let saved = attributeOriginals.get(element);
    if (!saved) { saved = new Map(); attributeOriginals.set(element, saved); }
    for (const attr of ["placeholder", "aria-label", "title", "alt"]) {
      const current = element.getAttribute(attr); if (current === null) continue;
      if (!saved.has(attr)) saved.set(attr, current);
      element.setAttribute(attr, translated(saved.get(attr) ?? current, locale));
    }
  }
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, updateLocale] = useState<Locale>("ar");
  const setLocale = useCallback((next: Locale) => { updateLocale(next); localStorage.setItem("hrak-locale", next); }, []);
  useEffect(() => { const saved = localStorage.getItem("hrak-locale"); if (saved === "ar" || saved === "en") updateLocale(saved); }, []);
  useEffect(() => {
    document.documentElement.lang = locale; document.documentElement.dir = locale === "ar" ? "rtl" : "ltr"; localize(document, locale);
    const observer = new MutationObserver((items) => { for (const item of items) for (const node of item.addedNodes) localize(node, locale); });
    observer.observe(document.body, { childList: true, subtree: true }); return () => observer.disconnect();
  }, [locale]);
  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() { return useContext(LocaleContext); }
