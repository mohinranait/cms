import type { Metadata } from "next";
import { compileCss, compileVars } from "@/builder/css";
import { RenderDoc } from "@/builder/render/doc";
import { getBuilderSite } from "@/builder/server/site";
import { fontsInUse, googleFontsHref, siteVars } from "@/builder/site-settings";
import { BuilderBridge } from "@/builder/client/bridge";
import { StoreProvider } from "@/builder/client/store-context";
import "@/builder/storefront.css";

export async function generateMetadata(): Promise<Metadata> {
  const { store, values } = await getBuilderSite();
  return {
    title: { default: values.seoTitle || store.name, template: `%s` },
    description: values.seoDescription || undefined,
    icons: values.favicon ? { icon: values.favicon } : undefined,
  };
}

/** Root layout of every builder-theme store: theme variables, fonts, header and footer. */
export default async function BuilderStoreLayout({ children }: { children: React.ReactNode }) {
  const site = await getBuilderSite();
  const { header, footer, settings } = site.site;
  const fonts = googleFontsHref(fontsInUse(settings, header, footer));
  const css = compileVars(siteVars(settings)) + compileCss(header, footer);

  return (
    <html lang="en">
      <head>
        {fonts && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link rel="stylesheet" href={fonts} />
          </>
        )}
        <style>{css}</style>
      </head>
      <body className={`theme-${site.theme.key}${site.edit ? " is-builder" : ""}`}>
        <StoreProvider value={{ slug: site.store.slug, name: site.store.name, currencySymbol: site.values.currencySymbol, edit: site.edit }}>
          <header className="site-header">
            <RenderDoc doc={header} ctx={{ site, scope: "header", pageKind: "header" }} />
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            <RenderDoc doc={footer} ctx={{ site, scope: "footer", pageKind: "footer" }} />
          </footer>
        </StoreProvider>
        {site.edit && <BuilderBridge />}
      </body>
    </html>
  );
}
