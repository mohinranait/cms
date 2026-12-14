import type { ReactNode } from "react";
import type { ApiResponse, ParamsProps } from "@glossyglow/types/api.type";
import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import GoogleFonts from "../../_components/GoogleFonts";
import {
  HiOutlineTruck,
  HiOutlineBanknotes,
  HiOutlineCheckBadge,
  HiOutlineArrowPath,
  HiOutlinePhone,
  HiOutlineEnvelope,
  HiOutlineMapPin,
  HiPlus,
  HiStar,
  HiOutlineSparkles,
  HiArrowRight,
} from "react-icons/hi2";
import { fetchData } from "@glossyglow/lib/fetch-data";
import VideoPlayer from "@glossyglow/components/elements/VideoPlayer";

import ProductGallery from "./_components/ProductGallery";
import Countdown from "./_components/Countdown";
import LandingCheckout from "./_components/LandingCheckout";
import StickyOrderBar from "./_components/StickyOrderBar";
import { formatTk, getVariants, toBn } from "./_components/utils";
import styles from "./landing.module.css";

const getProduct = (slug: string) =>
  fetchData<ApiResponse<ProductDetails>>({ api: `products/landing-page-show/${slug}` });

export const generateMetadata = async ({ params }: ParamsProps<{ slug: string }>) => {
  const product = (await getProduct((await params).slug))?.data;
  if (!product) return {};

  const title = product.meta_title || product.product_name;
  const description =
    product.meta_description || `${product.product_name} - order now`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.image ? [product.image] : [],
      type: "website",
    },
    alternates: { canonical: `/products/${product.slug}` },
  };
};

const trustItems = [
  { icon: HiOutlineBanknotes, title: "ক্যাশ অন ডেলিভারি", text: "পণ্য হাতে পেয়ে টাকা দিন" },
  { icon: HiOutlineTruck, title: "দ্রুত ডেলিভারি", text: "সারা দেশে হোম ডেলিভারি" },
  { icon: HiOutlineCheckBadge, title: "১০০% অরিজিনাল", text: "অথেনটিক পণ্যের নিশ্চয়তা" },
  { icon: HiOutlineArrowPath, title: "চেক করে নিন", text: "ডেলিভারির সময় দেখে নিন" },
];

const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  light,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) => (
  <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
    {eyebrow && (
      <span
        className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] ${
          light
            ? "bg-white/10 text-white"
            : "bg-[color:var(--lp-tint)] text-[color:var(--lp-primary)]"
        }`}
      >
        <HiOutlineSparkles className="text-sm" />
        {eyebrow}
      </span>
    )}
    <h2
      className={`${styles.display} text-3xl font-bold leading-tight md:text-[2.6rem] ${
        light ? "text-white" : ""
      }`}
    >
      {title}
    </h2>
    {subtitle && (
      <p
        className={`mt-3 text-base md:text-lg ${
          light ? "text-white/70" : "text-[color:var(--lp-muted)]"
        }`}
      >
        {subtitle}
      </p>
    )}
  </div>
);

const OrderButton = ({
  children = "এখনই অর্ডার করুন",
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) => (
  <a
    href="#order-now"
    className={`${styles.cta} inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-semibold ${className}`}
  >
    {children}
    <HiArrowRight className="relative z-10" />
  </a>
);

export default async function LandingPage({ params }: ParamsProps<{ slug: string }>) {
  const [settingsRes, productRes] = await Promise.allSettled([
    fetchData<ApiResponse<Settings>>({ api: `info/basic` }),
    getProduct((await params).slug),
  ]);

  const settings =
    settingsRes.status === "fulfilled"
      ? settingsRes.value?.data || ({} as Partial<Settings>)
      : ({} as Partial<Settings>);
  const product =
    productRes.status === "fulfilled" ? productRes.value?.data : null;

  if (!product) return notFound();

  const photos = product.photos?.length
    ? product.photos
    : product.image
      ? [{ image: product.image }]
      : [];
  const variants = getVariants(product);
  const firstBarcode = product.barcodes?.[0];
  const price = product.new_price || firstBarcode?.discount_selling_price || 0;
  const oldPrice = product.old_price || firstBarcode?.selling_price || 0;
  const discount =
    oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const videoUrl =
    product.video_link || product.review_video || settings?.review_video_link;
  const reviews =
    product.product_review_sses?.filter((review) => review.image) || [];
  const faqs = product.faqs || [];
  const phone = settings?.phone?.[0];
  const email = settings?.email?.[0];
  const flashExpire =
    product.flashSale?.expire_time &&
    new Date(product.flashSale.expire_time.replace(" ", "T")) > new Date()
      ? product.flashSale.expire_time
      : null;
  const soldCount = product.total_sale_qty || 0;

  const marqueeItems = [
    discount > 0 && `${toBn(discount)}% ছাড়ে অর্ডার করুন`,
    "ক্যাশ অন ডেলিভারি",
    "১০০% অরিজিনাল পণ্য",
    "সারা বাংলাদেশে হোম ডেলিভারি",
    `ঢাকার ভিতরে ডেলিভারি চার্জ ${formatTk(settings?.inside_dhaka_delivery_charges)}`,
  ].filter((v): v is string => Boolean(v));

  return (
    <main className={`${styles.root} min-h-screen`}>
      <GoogleFonts families={["Hind+Siliguri:wght@400;500;600;700"]} />
      {/* Announcement marquee */}
      <div className="overflow-hidden bg-[color:var(--lp-dark)] py-2.5 text-sm text-white">
        <div className={styles.marquee}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {[...marqueeItems, ...marqueeItems].map((text, index) => (
                <span key={index} className="flex items-center gap-6 px-6">
                  <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--lp-primary)]" />
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Header */}
      <header
        className={`${styles.glass} sticky top-0 z-30 border-b border-[color:var(--lp-line)]`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20 md:px-6">
          <Link href="/" className="relative block h-10 w-32 md:h-12 md:w-40">
            {settings?.logo && (
              <Image
                src={settings.logo}
                alt={settings?.name || "logo"}
                fill
                sizes="160px"
                className="object-contain object-left"
                priority
              />
            )}
          </Link>
          <div className="flex items-center gap-2 md:gap-3">
            {phone && (
              <a
                href={`tel:${phone}`}
                className="hidden items-center gap-2 rounded-full border border-[color:var(--lp-line)] bg-white px-4 py-2.5 text-sm font-medium transition hover:border-[color:var(--lp-primary)] sm:inline-flex"
              >
                <HiOutlinePhone className="text-[color:var(--lp-primary)]" />
                {toBn(phone)}
              </a>
            )}
            <a
              href="#order-now"
              className={`${styles.cta} rounded-full px-5 py-2.5 text-sm font-semibold`}
            >
              অর্ডার করুন
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className={`${styles.heroBg} relative`}>
        <div className={`${styles.blob} -right-24 top-10 h-72 w-72`} />
        <div className={`${styles.blob} -left-32 bottom-0 h-64 w-64 opacity-20`} />

        <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 pb-16 pt-8 md:px-6 md:pt-14 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0 lg:pb-24">
          <ProductGallery
            images={photos}
            alt={product.image_alt || product.product_name}
            badge={discount > 0 ? `${toBn(discount)}% ছাড়` : null}
          />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.brand?.brand_name && (
                <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider shadow-sm ring-1 ring-black/5">
                  {product.brand.brand_name}
                </span>
              )}
              {product.sub_category?.category_name && (
                <span className="rounded-full bg-[color:var(--lp-tint)] px-3.5 py-1.5 text-xs font-semibold text-[color:var(--lp-primary)]">
                  {product.sub_category.category_name}
                </span>
              )}
            </div>

            <h1
              className={`${styles.display} mt-5 text-[2rem] font-extrabold leading-[1.1] sm:text-5xl lg:text-[3.4rem]`}
            >
              {product.product_name}
            </h1>

            {soldCount > 0 && (
              <div className="mt-5 flex items-center gap-3">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <HiStar key={i} />
                  ))}
                </div>
                <span className="text-sm text-[color:var(--lp-muted)]">
                  <b className="text-[color:var(--lp-ink)]">{toBn(soldCount)}+</b>{" "}
                  জন সন্তুষ্ট গ্রাহক
                </span>
              </div>
            )}

            {product.product_short_description && (
              <div
                className={`${styles.rich} mt-5 line-clamp-4 text-base md:text-lg`}
                dangerouslySetInnerHTML={{
                  __html: product.product_short_description,
                }}
              />
            )}

            {/* Price card */}
            <div className="mt-7 rounded-3xl bg-white p-5 shadow-[0_20px_50px_-30px_rgba(80,10,50,0.35)] ring-1 ring-black/5 sm:p-6">
              <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
                <span className="text-4xl font-bold text-[color:var(--lp-primary)] sm:text-5xl">
                  {formatTk(price)}
                </span>
                {oldPrice > price && (
                  <span className="pb-1 text-xl text-[color:var(--lp-muted)] line-through">
                    {formatTk(oldPrice)}
                  </span>
                )}
                {oldPrice > price && (
                  <span className="mb-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-600">
                    {formatTk(oldPrice - price)} সাশ্রয়
                  </span>
                )}
              </div>

              {flashExpire && (
                <div className="mt-5 flex flex-col gap-3 border-t border-dashed border-[color:var(--lp-line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <span
                      className={`${styles.pulseDot} h-2 w-2 rounded-full bg-[color:var(--lp-primary)]`}
                    />
                    অফার শেষ হতে বাকি
                  </span>
                  <Countdown expireTime={flashExpire} />
                </div>
              )}
            </div>

            {variants.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-semibold">
                  {toBn(variants.length)}টি শেড / ভ্যারিয়েন্ট পাওয়া যাচ্ছে
                </p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((item) => (
                    <span
                      key={item.id}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                        item.stock_qty > 0
                          ? "border-[color:var(--lp-line)] bg-white"
                          : "border-transparent bg-slate-100 text-slate-400 line-through"
                      }`}
                    >
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <OrderButton className="sm:flex-1" />
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[color:var(--lp-ink)] px-7 py-3.5 font-semibold transition hover:bg-[color:var(--lp-ink)] hover:text-white"
                >
                  <HiOutlinePhone />
                  কল করুন
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 md:px-6">
        <div className="grid grid-cols-2 gap-3 rounded-[2rem] bg-white p-3 shadow-[0_20px_60px_-30px_rgba(80,10,50,0.3)] ring-1 ring-black/5 md:grid-cols-4 md:gap-0 md:p-2">
          {trustItems.map(({ icon: Icon, title, text }, index) => (
            <div
              key={title}
              className={`flex flex-col items-center gap-2 rounded-2xl p-4 text-center md:flex-row md:text-left ${
                index > 0 ? "md:border-l md:border-[color:var(--lp-line)] md:rounded-none" : ""
              }`}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[color:var(--lp-tint)] text-2xl text-[color:var(--lp-primary)]">
                <Icon />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-[color:var(--lp-muted)]">
                  {text}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Video */}
      {videoUrl && (
        <section className="mx-auto max-w-5xl px-4 pt-20 md:px-6 md:pt-28">
          <SectionHeading
            eyebrow="ভিডিও দেখুন"
            title="নিজের চোখেই দেখে নিন"
            subtitle="পণ্যটি কেমন, ব্যবহারের আগে ভিডিওতে দেখে নিন"
          />
          <div className="relative">
            <div className={`${styles.blob} -left-10 -top-10 h-48 w-48 opacity-25`} />
            <div className="relative aspect-video overflow-hidden rounded-[2rem] bg-black shadow-[0_40px_80px_-40px_rgba(80,10,50,0.55)] ring-8 ring-white">
              <VideoPlayer
                url={videoUrl}
                controls
                muted
                loop
                className="h-full w-full"
              />
            </div>
          </div>
        </section>
      )}

      {/* Details / benefits */}
      {product.details && (
        <section className="mx-auto max-w-7xl px-4 pt-20 md:px-6 md:pt-28">
          <SectionHeading
            eyebrow="কেন বেছে নেবেন"
            title="কেন এটি আপনার জন্য সেরা"
            subtitle="যে কারণে হাজারো গ্রাহক এটি বারবার কিনছেন"
          />
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
            <div className="relative lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-white ring-1 ring-black/5">
                {(photos[1]?.image || product.image) && (
                  <Image
                    src={photos[1]?.image || product.image || ""}
                    alt={product.product_name}
                    fill
                    sizes="(min-width: 992px) 520px, 100vw"
                    className="object-cover"
                  />
                )}
              </div>
              <div
                className={`${styles.glass} absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 rounded-2xl p-4 shadow-lg`}
              >
                <div>
                  <p className="text-xs text-[color:var(--lp-muted)]">অফার মূল্য</p>
                  <p className="text-2xl font-bold text-[color:var(--lp-primary)]">
                    {formatTk(price)}
                  </p>
                </div>
                <a
                  href="#order-now"
                  className={`${styles.cta} rounded-full px-5 py-3 text-sm font-semibold`}
                >
                  অর্ডার করুন
                </a>
              </div>
            </div>

            <div className="rounded-[2rem] bg-white p-6 shadow-[0_20px_60px_-35px_rgba(80,10,50,0.3)] ring-1 ring-black/5 sm:p-10">
              <div
                className={styles.rich}
                dangerouslySetInnerHTML={{ __html: product.details }}
              />
              <OrderButton className="mt-8 w-full sm:w-auto" />
            </div>
          </div>
        </section>
      )}

      {/* Photo gallery */}
      {photos.length > 2 && (
        <section className="mx-auto max-w-7xl px-4 pt-20 md:px-6 md:pt-28">
          <SectionHeading
            eyebrow="গ্যালারি"
            title="প্রতিটি ডিটেইলস কাছ থেকে দেখুন"
          />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {photos.slice(0, 8).map((item, index) => (
              <div
                key={index}
                className={`group relative overflow-hidden rounded-3xl bg-white ring-1 ring-black/5 ${
                  index === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"
                }`}
              >
                <Image
                  src={item.image}
                  alt={`${product.product_name} ${index + 1}`}
                  fill
                  sizes={index === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Specification */}
      {product.specification && (
        <section className="mx-auto max-w-4xl px-4 pt-20 md:px-6 md:pt-28">
          <SectionHeading eyebrow="স্পেসিফিকেশন" title="পণ্যের বিস্তারিত তথ্য" />
          <div className="overflow-x-auto rounded-[1.25rem] bg-white shadow-[0_20px_60px_-35px_rgba(80,10,50,0.3)] ring-1 ring-black/5">
            <div
              className={styles.spec}
              dangerouslySetInnerHTML={{ __html: product.specification }}
            />
          </div>
        </section>
      )}

      {/* Customer reviews */}
      {reviews.length > 0 && (
        <section className="pt-20 md:pt-28">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <SectionHeading
              eyebrow="রিভিউ"
              title="আমাদের গ্রাহকরা যা বলছেন"
              subtitle="সত্যিকারের গ্রাহকদের সত্যিকারের অভিজ্ঞতা"
            />
          </div>
          <div
            className={`${styles.noScrollbar} flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]`}
          >
            {reviews.map((review, index) =>
              review.image ? (
                <div
                  key={review.id || index}
                  className="relative aspect-[4/5] w-[78%] shrink-0 snap-center overflow-hidden rounded-3xl bg-white shadow-md ring-1 ring-black/5 sm:w-[45%] lg:w-[23%]"
                >
                  <Image
                    src={review.image}
                    alt={`Customer review ${index + 1}`}
                    fill
                    sizes="(min-width: 992px) 23vw, (min-width: 576px) 45vw, 78vw"
                    className="object-cover"
                  />
                </div>
              ) : null,
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 pt-20 md:px-6 md:pt-28">
          <SectionHeading eyebrow="প্রশ্ন ও উত্তর" title="সাধারণ জিজ্ঞাসা" />
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <details
                key={faq.id || index}
                className={`${styles.faq} group rounded-2xl bg-white ring-1 ring-black/5 transition open:shadow-[0_20px_50px_-30px_rgba(80,10,50,0.35)]`}
                open={index === 0}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold sm:px-6 sm:py-5">
                  {faq.question}
                  <span
                    className={`${styles.faqIcon} grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[color:var(--lp-tint)] text-[color:var(--lp-primary)] transition duration-300`}
                  >
                    <HiPlus />
                  </span>
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-[color:var(--lp-muted)] sm:px-6">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Checkout */}
      <section
        id="order-now"
        className="relative mt-20 scroll-mt-20 bg-[color:var(--lp-dark)] pb-20 pt-16 md:mt-28 md:pb-28 md:pt-24"
      >
        <div className={`${styles.blob} left-1/4 top-0 h-72 w-72 opacity-30`} />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <SectionHeading
            light
            eyebrow="অর্ডার করুন"
            title="তাই আর দেরি না করে আজই অর্ডার করুন"
            subtitle="নিচের ফর্মটি পূরণ করে অর্ডার কনফার্ম করুন, আমরা কল করে নিশ্চিত করব"
          />
          {flashExpire && (
            <div className="-mt-4 mb-10 flex justify-center">
              <Countdown expireTime={flashExpire} variant="dark" />
            </div>
          )}
          <LandingCheckout product={product} settings={settings} />

          {phone && (
            <p className="mt-10 text-center text-white/70">
              সরাসরি অর্ডার করতে বা যেকোনো প্রশ্নে কল করুন{" "}
              <a
                href={`tel:${phone}`}
                className="font-semibold text-white underline decoration-[color:var(--lp-primary)] decoration-2 underline-offset-4"
              >
                {toBn(phone)}
              </a>
            </p>
          )}
        </div>
      </section>

      {/* Delivery & return */}
      {product.delivery_return && (
        <section className="mx-auto max-w-4xl px-4 pt-20 md:px-6 md:pt-24">
          <SectionHeading eyebrow="ডেলিভারি" title="ডেলিভারি ও রিটার্ন পলিসি" />
          <div className="rounded-[2rem] bg-white p-6 ring-1 ring-black/5 sm:p-10">
            <div
              className={styles.rich}
              dangerouslySetInnerHTML={{ __html: product.delivery_return }}
            />
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-20 border-t border-[color:var(--lp-line)] bg-white pb-28 pt-12 md:mt-24 lg:pb-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
            <div className="max-w-sm">
              <Link href="/" className="relative mx-auto block h-12 w-40 md:mx-0">
                {settings?.logo && (
                  <Image
                    src={settings.logo}
                    alt={settings?.name || "logo"}
                    fill
                    sizes="160px"
                    className="object-contain md:object-left"
                  />
                )}
              </Link>
              {settings?.address && (
                <p className="mt-4 flex items-start justify-center gap-2 text-sm text-[color:var(--lp-muted)] md:justify-start">
                  <HiOutlineMapPin className="mt-0.5 shrink-0 text-base text-[color:var(--lp-primary)]" />
                  {settings.address}
                </p>
              )}
            </div>
            <div className="flex flex-col items-center gap-3 text-sm md:items-end">
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-2 font-medium">
                  <HiOutlinePhone className="text-[color:var(--lp-primary)]" />
                  {toBn(phone)}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="flex items-center gap-2 font-medium">
                  <HiOutlineEnvelope className="text-[color:var(--lp-primary)]" />
                  {email}
                </a>
              )}
              <Link
                href="/"
                className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[color:var(--lp-primary)]"
              >
                আরও পণ্য দেখুন <HiArrowRight />
              </Link>
            </div>
          </div>
          <div className="mt-10 border-t border-[color:var(--lp-line)] pt-6 text-center text-xs text-[color:var(--lp-muted)]">
            © {new Date().getFullYear()} {settings?.name}. All rights reserved.
          </div>
        </div>
      </footer>

      <StickyOrderBar price={price} oldPrice={oldPrice} />
    </main>
  );
}
