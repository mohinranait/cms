import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { compileCss } from "../css";
import { getBuilderSite, getCustomPage, getSystemPage } from "../server/site";
import { productBySlug, productListing } from "../server/ams";
import type { PageKind } from "../types";
import type { Product } from "../commerce";
import { RenderDoc } from "./doc";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function flatParams(sp?: SearchParams): Promise<Record<string, string | undefined>> {
  const raw = sp ? await sp : {};
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
}

/** In the editor a product page shows the first product as a sample. */
async function resolveProduct(slug: string, edit: boolean): Promise<Product | null> {
  if (slug === "__sample") {
    if (!edit) return null;
    const first = (await productListing({ page: 1, perPage: 1 })).products[0];
    return first ? ((await productBySlug(first.slug)) ?? first) : null;
  }
  return productBySlug(slug);
}

/** A built-in page of the store: its sections from the builder, with page data. */
export async function SystemPage({ kind, searchParams, productSlug, categorySlug }: { kind: Exclude<PageKind, "custom">; searchParams?: SearchParams; productSlug?: string; categorySlug?: string }) {
  const site = await getBuilderSite();
  const page = await getSystemPage(kind);
  const product = productSlug ? await resolveProduct(productSlug, site.edit) : null;
  if (productSlug && !product && !site.edit) notFound();
  const sample = categorySlug === "__sample";
  return (
    <>
      <style>{compileCss(page.doc)}</style>
      <RenderDoc doc={page.doc} ctx={{ site, scope: "page", pageKind: kind, product, categorySlug: sample ? undefined : categorySlug, searchParams: await flatParams(searchParams) }} />
    </>
  );
}

export async function CustomPage({ slug, searchParams }: { slug: string; searchParams?: SearchParams }) {
  const site = await getBuilderSite();
  const page = await getCustomPage(slug);
  if (!page) notFound();
  return (
    <>
      <style>{compileCss(page.doc)}</style>
      <RenderDoc doc={page.doc} ctx={{ site, scope: "page", pageKind: "custom", searchParams: await flatParams(searchParams) }} />
    </>
  );
}

/** Title / description / share image: page SEO → theme defaults → store name. */
export async function pageMetadata(page: { title: string; seoTitle: string; seoDescription: string; seoImage: string } | null, override?: { title?: string; description?: string; image?: string | null }): Promise<Metadata> {
  const { store, values } = await getBuilderSite();
  const title = override?.title || page?.seoTitle || (page?.title && page.title !== "Home" ? `${page.title} | ${store.name}` : values.seoTitle || store.name);
  const description = override?.description || page?.seoDescription || values.seoDescription || undefined;
  const image = override?.image || page?.seoImage || values.seoImage || undefined;
  return {
    title,
    description,
    openGraph: { title, description, images: image ? [image] : undefined, siteName: store.name },
    icons: values.favicon ? { icon: values.favicon } : undefined,
    robots: store.preview ? { index: false } : undefined,
  };
}

export async function systemPageMetadata(kind: Exclude<PageKind, "custom">): Promise<Metadata> {
  return pageMetadata(await getSystemPage(kind));
}
