import { siteConfig } from "@/config/site";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <p className="mb-6 text-lg font-semibold">{siteConfig.name}</p>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
