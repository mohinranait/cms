import Link from "next/link";
import { Globe, LayoutTemplate, Store } from "lucide-react";
import { siteConfig } from "@/config/site";

const highlights = [
  { icon: Store, title: "Many stores, one account", text: "Create and run every shop from one dashboard." },
  { icon: LayoutTemplate, title: "Themes you can shape", text: "Pick a theme and customise every section." },
  { icon: Globe, title: "Your own domain", text: "Free subdomain, or connect your domain with SSL." },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-zinc-950 p-10 text-zinc-50 lg:flex">
        <Link href="/admin" className="text-lg font-semibold">
          {siteConfig.name}
        </Link>
        <div className="space-y-8">
          <h2 className="max-w-md text-3xl font-semibold tracking-tight text-balance">
            Build and run your ecommerce stores, powered by AMS.
          </h2>
          <ul className="space-y-5">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium">{title}</span>
                  <span className="block text-sm text-zinc-400">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-zinc-500">© {siteConfig.name}</p>
      </aside>
      <main className="flex flex-col items-center justify-center bg-muted/40 px-4 py-10">
        <Link href="/admin" className="mb-6 text-lg font-semibold lg:hidden">
          {siteConfig.name}
        </Link>
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
