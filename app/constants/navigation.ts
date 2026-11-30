import {
  LayoutDashboard,
  Mountain,
  Users,
  Home,
  Info,
  Trophy,
  Flag,
  Activity,
  type LucideIcon,
} from "lucide-react";

export interface NavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const GUEST_LINKS: NavLink[] = [
  { label: "الرئيسية", href: "/", icon: Home },
  { label: "المسارات", href: "/trails", icon: Mountain },
  { label: "الفعاليات", href: "/events", icon: Flag },
  { label: "المجتمع", href: "/community", icon: Users },
  { label: "من نحن", href: "/about", icon: Info },
];

export const AUTH_LINKS: NavLink[] = [
  { label: "لوحة حسابي", href: "/dashboard", icon: LayoutDashboard },
  { label: "تسجيل النشاط", href: "/log-activity", icon: Activity },
  { label: "التحديات", href: "/challenges", icon: Trophy },
];
