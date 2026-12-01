import {
  LayoutDashboard,
  Users,
  Home,
  Trophy,
  Flag,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

export interface NavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const GUEST_LINKS: NavLink[] = [
  { label: "الرئيسية", href: "/", icon: Home },
  { label: "الفعاليات", href: "/events", icon: Flag },
  { label: "المجتمع", href: "/community", icon: Users },
  { label: "التحديات", href: "/challenges", icon: Trophy },
  { label: "أثر حَرَاك", href: "/impact", icon: BarChart3 },
];

export const AUTH_LINKS: NavLink[] = [
  { label: "حسابي", href: "/account", icon: LayoutDashboard },
  { label: "التحديات", href: "/challenges", icon: Trophy },
];
