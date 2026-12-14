import type { IconType } from "react-icons";
import type { ApiResponse, ParamsProps } from "@glossyglow/types/api.type";
import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import GoogleFonts from "../../_components/GoogleFonts";
import {
  HiOutlineBanknotes,
  HiOutlineTruck,
  HiOutlineCheckBadge,
  HiOutlineArrowPath,
  HiOutlinePhone,
  HiOutlineEnvelope,
  HiOutlineMapPin,
  HiOutlineSwatch,
  HiOutlineClipboardDocumentList,
  HiOutlineHandThumbUp,
  HiCheckCircle,
  HiChevronDown,
  HiArrowRight,
  HiStar,
} from "react-icons/hi2";
import { fetchData } from "@glossyglow/lib/fetch-data";
import VideoPlayer from "@glossyglow/components/elements/VideoPlayer";

import OrderProvider from "./_components/OrderContext";
import ShadeGrid from "./_components/ShadeGrid";
import Checkout from "./_components/Checkout";
import StickyBar from "./_components/StickyBar";
import Countdown from "./_components/Countdown";
import { extractFeatures, formatTk, getVariants, toBn } from "./_components/utils";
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

const SectionHead = ({
  kicker,
  title,
  subtitle,
  center = true,
}: {
  kicker?: string;
  title: string;
  subtitle?: string | null;
  center?: boolean;
}) => (
  <div className={`mb-10 ${center ? "mx-auto max-w-2xl text-center" : ""}`}>
    {kicker && <p className="text-sm font-semibold text-[color:var(--l5-accent)]">{kicker}</p>}
    <h2 className="mt-1.5 text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
    {subtitle && <p className="mt-2 text-[color:var(--l5-muted)]">{subtitle}</p>}
  </div>
);

export default async function LandingPageFive({ params }: ParamsProps<{ slug: string }>) {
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
  const features = extractFeatures(product.details, 6);
  const showcase = features.slice(0, 3);
  const phone = settings?.phone?.[0];
  const email = settings?.email?.[0];
  const soldCount = product.total_sale_qty || 0;
  const flashExpire =
    product.flashSale?.expire_time &&
    new Date(product.flashSale.expire_time.replace(" ", "T")) > new Date()
      ? product.flashSale.expire_time
      : null;

  const benefits: Array<[IconType, string]> = [
    [HiOutlineBanknotes, "ক্যাশ অন ডেলিভারি"],
    [HiOutlineTruck, "সারা দেশে ডেলিভারি"],
    [HiOutlineCheckBadge, "১০০% অরিজিনাল"],
    [HiOutlineArrowPath, "দেখে নিয়ে পেমেন্ট"],
  ];

  const steps: Array<[IconType, string, string]> = [
    [HiOutlineSwatch, "শেড বেছে নিন", "এক বা একাধিক শেড ও পরিমাণ সিলেক্ট করুন"],
    [HiOutlineClipboardDocumentList, "তথ্য দিন", "নাম, মোবাইল ও ঠিকানা দিয়ে অর্ডার কনফার্ম করুন"],
    [HiOutlineHandThumbUp, "হাতে পেয়ে পেমেন্ট", "পণ্য বুঝে পেয়ে ডেলিভারি ম্যানকে মূল্য দিন"],
  ];

  return (
    <main className={`${styles.root} min-h-screen`}>
      <GoogleFonts families={["Noto+Sans+Bengali:wght@400..700"]} />
      <OrderProvider product={product} settings={settings}>
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-[color:var(--l5-line)] bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
            <Link href="/" className="relative block h-8 w-28 md:w-32">
              {settings?.logo && (
                <Image
                  src={settings.logo}
                  alt={settings?.name || "logo"}
                  fill
                  sizes="128px"
                  className="object-contain object-left"
                  priority
                />
              )}
            </Link>
            <div className="flex items-center gap-3">
              {phone && (
                <a href={`tel:${phone}`} className="hidden items-center gap-1.5 text-sm font-medium sm:inline-flex">
                  <HiOutlinePhone className="text-[color:var(--l5-accent)]" /> {toBn(phone)}
                </a>
              )}
              <a href="#shades" className={`${styles.btnDark} rounded-lg px-4 py-2 text-sm font-semibold`}>
                অর্ডার করুন
              </a>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section id="hero" className={styles.hero}>
          <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 pb-24 pt-10 md:px-6 md:pt-16 lg:grid-cols-2 lg:gap-14">
            <div className="order-2 lg:order-1">
              <div className="flex flex-wrap gap-2">
                {discount > 0 && (
                  <span className={`${styles.btn} rounded-full px-3 py-1 text-xs font-bold`}>
                    {toBn(discount)}% ছাড়
                  </span>
                )}
                {product.brand?.brand_name && (
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm">
                    {product.brand.brand_name}
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
                {product.product_name}
              </h1>

              {product.product_short_description && (
                <div
                  className={`${styles.rich} mt-4 line-clamp-3`}
                  dangerouslySetInnerHTML={{ __html: product.product_short_description }}
                />
              )}

              <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-4xl font-bold">{formatTk(price)}</span>
                {oldPrice > price && (
                  <>
                    <span className="text-lg text-[color:var(--l5-muted)] line-through">{formatTk(oldPrice)}</span>
                    <span className="text-sm font-semibold text-emerald-600">
                      {formatTk(oldPrice - price)} সাশ্রয়
                    </span>
                  </>
                )}
              </div>

              {flashExpire && (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="text-sm font-medium">অফার শেষ হবে:</span>
                  <Countdown expireTime={flashExpire} boxed />
                </div>
              )}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#shades"
                  className={`${styles.btn} inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 font-semibold`}
                >
                  শেড বেছে অর্ডার করুন <HiArrowRight />
                </a>
                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[color:var(--l5-line)] bg-white px-6 py-3.5 font-semibold transition hover:border-[color:var(--l5-ink)]"
                  >
                    <HiOutlinePhone /> কল করে অর্ডার
                  </a>
                )}
              </div>

              <dl className="mt-8 grid max-w-md grid-cols-3 divide-x divide-[color:var(--l5-line)] text-center">
                {[
                  soldCount > 0 ? [`${toBn(soldCount)}+`, "বিক্রি"] : ["COD", "পেমেন্ট"],
                  [toBn(variants.length || 1), variants.length ? "শেড" : "ভ্যারিয়েন্ট"],
                  ["১-৩", "দিনে ডেলিভারি"],
                ].map(([value, label]) => (
                  <div key={label} className="px-2">
                    <dt className="text-xl font-bold">{value}</dt>
                    <dd className="text-xs text-[color:var(--l5-muted)]">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
              <div className={`${styles.shadow} relative aspect-square overflow-hidden rounded-3xl bg-white`}>
                {photos[0] && (
                  <Image
                    src={photos[0].image}
                    alt={product.image_alt || product.product_name}
                    fill
                    priority
                    sizes="(min-width: 992px) 520px, 90vw"
                    className="object-cover"
                  />
                )}
              </div>
              {soldCount > 0 && (
                <div className={`${styles.card} ${styles.shadow} absolute -bottom-5 left-4 flex items-center gap-3 px-4 py-3 sm:-left-6`}>
                  <span className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <HiStar key={i} />
                    ))}
                  </span>
                  <span className="text-sm">
                    <b>{toBn(soldCount)}+</b> সন্তুষ্ট গ্রাহক
                  </span>
                </div>
              )}
              {photos[1] && (
                <div className="absolute -right-2 -top-4 hidden h-28 w-28 overflow-hidden rounded-2xl border-4 border-white shadow-lg sm:block">
                  <Image src={photos[1].image} alt="" fill sizes="112px" className="object-cover" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Benefits overlapping the hero */}
        <div className="relative z-10 mx-auto -mt-12 max-w-5xl px-4 md:px-6">
          <div className={`${styles.card} ${styles.shadow} grid grid-cols-2 md:grid-cols-4`}>
            {benefits.map(([Icon, label], index) => (
              <div
                key={label}
                className={`flex items-center justify-center gap-2.5 px-3 py-5 text-sm font-semibold ${
                  index % 2 ? "border-l" : ""
                } ${index > 1 ? "border-t md:border-t-0" : ""} ${index === 2 ? "md:border-l" : ""} border-[color:var(--l5-line)]`}
              >
                <Icon className="shrink-0 text-xl text-[color:var(--l5-accent)]" />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Shades */}
        <section id="shades" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20 md:px-6 md:pt-24">
          <SectionHead
            kicker="শপ নাউ"
            title={variants.length ? "আপনার পছন্দের শেড বেছে নিন" : "পরিমাণ সিলেক্ট করুন"}
            subtitle={variants.length ? "একসাথে একাধিক শেড যোগ করতে পারবেন, প্রতিটির পরিমাণ আলাদা" : null}
          />
          <ShadeGrid />
        </section>

        {/* Feature showcase */}
        {showcase.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-20 md:px-6 md:pt-28">
            <SectionHead kicker="কেন বেছে নেবেন" title="যা একে আলাদা করে" />
            <div className="space-y-12 md:space-y-16">
              {showcase.map(({ title, text }, index) => {
                const photo = photos[(index + 2) % photos.length];
                return (
                  <div
                    key={title}
                    className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 md:grid-cols-2 md:gap-14"
                  >
                    <div
                      className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-[color:var(--l5-bg)] ${
                        index % 2 ? "md:order-2" : ""
                      }`}
                    >
                      {photo && (
                        <Image src={photo.image} alt={title} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                      )}
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[color:var(--l5-muted)]">
                        {toBn(String(index + 1).padStart(2, "0"))}
                      </span>
                      <h3 className="mt-2 text-2xl font-bold">{title}</h3>
                      {text && <p className="mt-3 text-lg leading-relaxed text-[color:var(--l5-muted)]">{text}</p>}
                    </div>
                  </div>
                );
              })}
            </div>

            {features.length > showcase.length && (
              <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {features.slice(showcase.length).map(({ title, text }) => (
                  <li key={title} className={`${styles.card} flex gap-3 p-5`}>
                    <HiCheckCircle className="mt-0.5 shrink-0 text-xl text-[color:var(--l5-accent)]" />
                    <div>
                      <p className="font-semibold">{title}</p>
                      {text && <p className="mt-0.5 text-sm text-[color:var(--l5-muted)]">{text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Video */}
        {videoUrl && (
          <section className="mx-auto max-w-4xl px-4 pt-20 md:px-6 md:pt-28">
            <SectionHead kicker="ভিডিও" title="ব্যবহার করে দেখুন" />
            <div className={`${styles.shadow} aspect-video overflow-hidden rounded-2xl bg-black`}>
              <VideoPlayer url={videoUrl} controls muted loop className="h-full w-full" />
            </div>
          </section>
        )}

        {/* Details + spec */}
        {(product.details || product.specification) && (
          <section className="bg-[color:var(--l5-bg)] py-20 md:py-24 mt-20 md:mt-28">
            <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 px-4 md:px-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              {product.details && (
                <div className={`${styles.card} p-6 sm:p-8`}>
                  <h2 className="mb-5 text-xl font-bold">পণ্যের বিস্তারিত</h2>
                  <div className={styles.rich} dangerouslySetInnerHTML={{ __html: product.details }} />
                </div>
              )}
              {product.specification && (
                <div className={`${styles.card} self-start p-6 sm:p-8 lg:sticky lg:top-24`}>
                  <h2 className="mb-3 text-xl font-bold">স্পেসিফিকেশন</h2>
                  <div className="overflow-x-auto">
                    <div className={styles.spec} dangerouslySetInnerHTML={{ __html: product.specification }} />
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Reviews */}
        {reviews.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-20 md:px-6 md:pt-24">
            <SectionHead kicker="রিভিউ" title="গ্রাহকরা যা বলছেন" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {reviews.map((review, index) =>
                review.image ? (
                  <div key={review.id || index} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[color:var(--l5-bg)]">
                    <Image src={review.image} alt={`Customer review ${index + 1}`} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
                  </div>
                ) : null,
              )}
            </div>
          </section>
        )}

        {/* How to order */}
        <section className="mx-auto max-w-6xl px-4 pt-20 md:px-6 md:pt-24">
          <SectionHead kicker="সহজ অর্ডার" title="মাত্র ৩টি ধাপে অর্ডার করুন" />
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(([Icon, title, text], index) => (
              <li key={title} className={`${styles.card} relative p-6 text-center`}>
                <span className="absolute right-4 top-3 text-4xl font-bold text-[color:var(--l5-line)]">
                  {toBn(index + 1)}
                </span>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[color:var(--l5-soft)] text-2xl text-[color:var(--l5-accent)]">
                  <Icon />
                </span>
                <p className="mt-4 font-semibold">{title}</p>
                <p className="mt-1 text-sm text-[color:var(--l5-muted)]">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        {faqs.length > 0 && (
          <section className="mx-auto max-w-3xl px-4 pt-20 md:px-6 md:pt-24">
            <SectionHead kicker="প্রশ্নোত্তর" title="আপনার প্রশ্নের উত্তর" />
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <details
                  key={faq.id || index}
                  className={`${styles.faq} rounded-xl border border-[color:var(--l5-line)] bg-white transition`}
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold">
                    {faq.question}
                    <HiChevronDown className={`${styles.faqIcon} shrink-0 transition`} />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-[color:var(--l5-muted)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Checkout */}
        <section id="order" className="mt-20 scroll-mt-20 bg-[color:var(--l5-bg)] py-16 md:mt-24 md:py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <SectionHead kicker="চেকআউট" title="অর্ডার কনফার্ম করুন" subtitle="শেড পরিবর্তন করতে চাইলে সামারি থেকেই পরিমাণ বদলাতে পারবেন" />
            <Checkout />

            {product.delivery_return && (
              <details className={`${styles.faq} ${styles.card} mt-6`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold">
                  <span className="flex items-center gap-2">
                    <HiOutlineTruck className="text-xl" /> ডেলিভারি ও রিটার্ন পলিসি
                  </span>
                  <HiChevronDown className={`${styles.faqIcon} shrink-0 transition`} />
                </summary>
                <div className={`${styles.rich} px-5 pb-5 text-sm`} dangerouslySetInnerHTML={{ __html: product.delivery_return }} />
              </details>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-[color:var(--l5-dark)] pb-24 pt-12 text-[color:var(--l5-on-dark)] lg:pb-12">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-3 md:px-6">
            <div>
              <p className="text-lg font-bold">{settings?.name}</p>
              <Link href="/" className="mt-3 inline-flex items-center gap-1.5 text-sm opacity-75 hover:opacity-100">
                সব পণ্য দেখুন <HiArrowRight />
              </Link>
            </div>
            <div className="space-y-2 text-sm opacity-80">
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-2">
                  <HiOutlinePhone /> {toBn(phone)}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="flex items-center gap-2">
                  <HiOutlineEnvelope /> {email}
                </a>
              )}
            </div>
            {settings?.address && (
              <p className="flex items-start gap-2 text-sm opacity-80">
                <HiOutlineMapPin className="mt-0.5 shrink-0" /> {settings.address}
              </p>
            )}
          </div>
          <p className="mx-auto mt-10 max-w-6xl border-t border-white/10 px-4 pt-6 text-xs opacity-50 md:px-6">
            © {new Date().getFullYear()} {settings?.name}. All rights reserved.
          </p>
        </footer>

        <StickyBar />
      </OrderProvider>
    </main>
  );
}
