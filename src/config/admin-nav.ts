import { CreditCard, GalleryHorizontal, Globe, House, Menu, Paintbrush, Plug, Settings, type LucideIcon } from "lucide-react";

export interface StoreNavItem {
  title: string;
  /** Path relative to /admin/[store], "" for the store home */
  path: string;
  icon: LucideIcon;
}

/** Sidebar links inside a store. Add new modules here. */
export const storeNav: StoreNavItem[] = [
  { title: "Home", path: "", icon: House },
  { title: "Theme", path: "/theme", icon: Paintbrush },
  { title: "Sliders", path: "/sliders", icon: GalleryHorizontal },
  { title: "Menus", path: "/menus", icon: Menu },
  { title: "Domains", path: "/domains", icon: Globe },
  { title: "AMS connection", path: "/ams", icon: Plug },
  { title: "Payments", path: "/payments", icon: CreditCard },
  { title: "Settings", path: "/settings", icon: Settings },
];
