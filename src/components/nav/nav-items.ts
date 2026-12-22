import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bookmark,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutDashboard,
  Library,
  Search,
  Settings,
  User,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const dashboardItem: NavItem = {
  href: "/",
  label: "Dashboard",
  icon: LayoutDashboard,
  exact: true,
};

export const sidebarGroups: NavGroup[] = [
  {
    label: "Lernen & Entdecken",
    items: [
      { href: "/lernen", label: "Lernbereich", icon: GraduationCap },
      { href: "/vergleichen", label: "ETF-Vergleich", icon: BarChart3 },
      { href: "/lexikon", label: "Finanzlexikon", icon: Library },
      { href: "/quiz", label: "Quiz", icon: HelpCircle },
      { href: "/suchen", label: "Suche", icon: Search },
    ],
  },
  {
    label: "Dein Bereich",
    items: [
      { href: "/watchlist", label: "Watchlist", icon: Bookmark },
      { href: "/profil", label: "Profil & Einstellungen", icon: Settings },
    ],
  },
];

export const mobileMenuGroups: NavGroup[] = [
  { label: "Übersicht", items: [dashboardItem] },
  ...sidebarGroups,
];

export const bottomNavItems: NavItem[] = [
  { href: "/", label: "Start", icon: Home, exact: true },
  { href: "/lernen", label: "Lernen", icon: GraduationCap },
  { href: "/suchen", label: "Suchen", icon: Search },
  { href: "/vergleichen", label: "Vergleichen", icon: BarChart3 },
  { href: "/profil", label: "Profil", icon: User },
];

export function isNavActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

