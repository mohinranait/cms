import type { ReactNode } from "react";
import type { ApiResponse, ParamsProps } from "@glossyglow/types/api.type";
import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import GoogleFonts from "../../_components/GoogleFonts";
import {
  HiArrowRight,
  HiOutlinePhone,
  HiOutlineEnvelope,
  HiOutlineMapPin,
  HiPlus,
  HiStar,
} from "react-icons/hi2";
import { fetchData } from "@glossyglow/lib/fetch-data";
import VideoPlayer from "@glossyglow/components/elements/VideoPlayer";

import OrderStudio from "./_components/OrderStudio";
import Countdown from "./_components/Countdown";
import MobileOrderBar from "./_components/MobileOrderBar";
import { formatTk, getVariants, shadeColor, toBn, variantLabel } from "./_components/utils";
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

const Eyebrow = ({
  number,
  children,
  light,
}: {
  number: string;
  children: ReactNode;
  light?: boolean;
}) => (
  <div
    className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] ${
      light ? "text-white/60" : "text-[color:var(--l2-muted)]"
    }`}
  >
    <span className="text-[color:var(--l2-primary)]">{number}</span>
    <span className={`h-px w-10 ${light ? "bg-white/30" : "bg-[color:var(--l2-line)]"}`} />
    {children}
  </div>
);

export default async function LandingPageTwo({ params }: ParamsProps<{ slug: string }>) {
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
  const heroImage = photos[0]?.image || product.image;
  const secondImage = photos[1]?.image;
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
  const soldCount = product.total_sale_qty || 0;
  const flashExpire =
    product.flashSale?.expire_time &&
    new Date(product.flashSale.expire_time.replace(" ", "T")) > new Date()
      ? product.flashSale.expire_time
      : null;

  const stats = [
    soldCount > 0 && [`${toBn(soldCount)}+`, "সন্তুষ্ট গ্রাহক"],
    variants.length > 1 && [toBn(variants.length), "এক্সক্লুসিভ শেড"],
    discount > 0 && [`${toBn(discount)}%`, "আজকের ছাড়"],
    ["COD", "ক্যাশ অন ডেলিভারি"],
  ].filter((v): v is [string, string] => Boolean(v));

  const ribbonWords = [
    product.brand?.brand_name,
    "১০০% অরিজিনাল",
    "ক্যাশ অন ডেলিভারি",
    "সারা দেশে হোম ডেলিভারি",
    discount > 0 && `${toBn(discount)}% ছাড়`,
  ].filter((v): v is string => Boolean(v));

  const badgeText = `${discount > 0 ? `${discount}% OFF` : "ORIGINAL"} • 100% AUTHENTIC • COD • `;

  return (
    <main
      className={`${styles.root} min-h-screen`}
    >
      <GoogleFonts families={["Playfair+Display:ital,wght@0,400..700;1,400..700", "Noto+Serif+Bengali:wght@400..700", "Noto+Sans+Bengali:wght@400..700"]} />
      {/* Header */}
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 md:px-8 md:py-7">
        <Link href="/" className="relative block h-9 w-32 md:h-11 md:w-40">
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
        <nav className="flex items-center gap-2 text-sm md:gap-6">
          <a href="#details" className="hidden font-medium hover:text-[color:var(--l2-primary)] md:inline">
            বিস্তারিত
          </a>
          {faqs.length > 0 && (
            <a href="#faq" className="hidden font-medium hover:text-[color:var(--l2-primary)] md:inline">
              প্রশ্নোত্তর
            </a>
          )}
          {phone && (
            <a
              href={`tel:${phone}`}
              className="hidden items-center gap-1.5 font-medium hover:text-[color:var(--l2-primary)] sm:inline-flex"
            >
              <HiOutlinePhone /> {toBn(phone)}
            </a>
          )}
          <a href="#order" className={`${styles.btnDark} rounded-full px-5 py-2.5 font-semibold`}>
            অর্ডার করুন
          </a>
        </nav>
      </header>

      {/* Hero */}
      <section className={`${styles.grain} relative`}>
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-14 px-4 pb-16 pt-6 md:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pb-24 lg:pt-10">
          <div className="order-2 lg:order-1">
            <Eyebrow number="✦">
              {product.sub_category?.category_name || product.category?.category_name || "Exclusive"}
            </Eyebrow>

            <h1
              className={`${styles.serif} mt-6 text-[2.6rem] font-medium leading-[1.02] sm:text-6xl lg:text-[4.6rem]`}
            >
              {product.product_name}
            </h1>

            {product.product_short_description && (
              <div
                className={`${styles.rich} mt-6 line-clamp-3 max-w-xl`}
                dangerouslySetInnerHTML={{ __html: product.product_short_description }}
              />
            )}

            <div className="mt-8 flex flex-wrap items-end gap-x-5 gap-y-2">
              <span className={`${styles.serif} text-5xl text-[color:var(--l2-primary)] sm:text-6xl`}>
                {formatTk(price)}
              </span>
              {oldPrice > price && (
                <span className="pb-2 text-xl text-[color:var(--l2-muted)] line-through">
                  {formatTk(oldPrice)}
                </span>
              )}
            </div>

            {variants.length > 0 && (
              <div className="mt-7 flex items-center gap-4">
                <div className="flex -space-x-2">
                  {variants.slice(0, 7).map((item, index) => (
                    <span
                      key={item.id}
                      title={variantLabel(item)}
                      className="h-8 w-8 rounded-full ring-2 ring-[color:var(--l2-cream)]"
                      style={{
                        background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,.5), transparent 45%), ${shadeColor(item.color, index)}`,
                      }}
                    />
                  ))}
                </div>
                <span className="text-sm text-[color:var(--l2-muted)]">
                  {toBn(variants.length)}টি শেড · একসাথে একাধিক নিতে পারবেন
                </span>
              </div>
            )}

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="#order"
                className={`${styles.btnPrimary} inline-flex items-center justify-center gap-2 rounded-full px-9 py-4 text-lg font-semibold`}
              >
                শেড বেছে অর্ডার করুন <HiArrowRight />
              </a>
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[color:var(--l2-ink)] px-8 py-4 font-semibold transition hover:bg-[color:var(--l2-ink)] hover:text-white"
                >
                  <HiOutlinePhone /> কল করুন
                </a>
              )}
            </div>

            {soldCount > 0 && (
              <div className="mt-8 flex items-center gap-2 text-sm text-[color:var(--l2-muted)]">
                <span className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <HiStar key={i} />
                  ))}
                </span>
                {toBn(soldCount)}+ জন ইতোমধ্যে কিনেছেন
              </div>
            )}
          </div>

          {/* Arch visual */}
          <div className="order-1 mx-auto w-full max-w-[26rem] lg:order-2 lg:max-w-[30rem]">
            <div className="relative pb-10 pl-6 pr-6">
              <div className="relative">
                <div className={styles.archOutline} />
                <div
                  className={`${styles.arch} relative aspect-[4/5] overflow-hidden bg-[color:var(--l2-tint)]`}
                >
                  {heroImage && (
                    <Image
                      src={heroImage}
                      alt={product.image_alt || product.product_name}
                      fill
                      priority
                      sizes="(min-width: 992px) 480px, 90vw"
                      className="object-cover"
                    />
                  )}
                </div>
              </div>

              {secondImage && (
                <div className="absolute -left-2 bottom-0 h-32 w-28 overflow-hidden rounded-2xl border-4 border-[color:var(--l2-cream)] shadow-xl sm:h-40 sm:w-32">
                  <Image src={secondImage} alt="" fill sizes="128px" className="object-cover" />
                </div>
              )}

              {/* Rotating badge */}
              <div className="absolute -right-1 top-6 grid h-28 w-28 place-items-center sm:h-32 sm:w-32">
                <svg viewBox="0 0 100 100" className={`${styles.spin} absolute inset-0 h-full w-full`}>
                  <defs>
                    <path id="l2-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                  </defs>
                  <circle cx="50" cy="50" r="50" fill="var(--l2-dark)" />
                  <text fontSize="7.2" fontWeight="600" fill="var(--l2-on-dark)">
                    <textPath href="#l2-circle" textLength="228" lengthAdjust="spacing">
                      {badgeText}
                    </textPath>
                  </text>
                </svg>
                <span
                  className={`${styles.serif} relative text-2xl text-[color:var(--l2-primary)]`}
                >
                  {discount > 0 ? `-${toBn(discount)}%` : "✦"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-[color:var(--l2-line)] bg-[color:var(--l2-paper)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-4 md:px-8 lg:grid-cols-4">
          {stats.map(([value, label], index) => (
            <div
              key={label}
              className={`py-7 text-center ${index % 2 ? "border-l" : ""} ${
                index > 1 ? "border-t lg:border-t-0" : ""
              } ${index > 0 ? "lg:border-l" : ""} border-[color:var(--l2-line)]`}
            >
              <div className={`${styles.serif} text-3xl sm:text-4xl`}>{value}</div>
              <div className="mt-1 text-sm text-[color:var(--l2-muted)]">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Flash offer */}
      {flashExpire && (
        <section className="bg-[color:var(--l2-primary)] text-[color:var(--l2-on-primary)]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center md:flex-row md:px-8 md:text-left">
            <div>
              <p className={`${styles.serif} text-2xl`}>
                {product.flashSale?.title || "সীমিত সময়ের অফার"}
              </p>
              <p className="text-sm opacity-80">অফার শেষ হওয়ার আগেই অর্ডার করুন</p>
            </div>
            <Countdown expireTime={flashExpire} />
          </div>
        </section>
      )}

      {/* Details */}
      {product.details && (
        <section id="details" className="mx-auto max-w-7xl scroll-mt-6 px-4 py-20 md:px-8 md:py-28">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
            <div className="lg:sticky lg:top-10 lg:self-start">
              <Eyebrow number="০১">কেন বেছে নেবেন</Eyebrow>
              <h2 className={`${styles.serif} mt-5 text-4xl leading-tight md:text-5xl`}>
                প্রতিদিনের সৌন্দর্যে <em className="text-[color:var(--l2-primary)]">নতুন মাত্রা</em>
              </h2>
              {secondImage && (
                <div className="relative mt-8 hidden aspect-[4/5] overflow-hidden rounded-[1.75rem] lg:block">
                  <Image
                    src={photos[2]?.image || secondImage}
                    alt={product.product_name}
                    fill
                    sizes="420px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
            <div>
              <div className={styles.rich} dangerouslySetInnerHTML={{ __html: product.details }} />
              <a
                href="#order"
                className={`${styles.btnDark} mt-8 inline-flex items-center gap-2 rounded-full px-8 py-4 font-semibold`}
              >
                এখনই অর্ডার করুন <HiArrowRight />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Ribbon */}
      <div className="overflow-hidden bg-[color:var(--l2-dark)] py-5 text-[color:var(--l2-on-dark)]">
        <div className={styles.marquee}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {[...ribbonWords, ...ribbonWords].map((word, index) => (
                <span
                  key={index}
                  className={`${styles.serif} flex items-center gap-8 px-8 text-3xl md:text-5xl ${
                    index % 2 ? styles.outlineText : ""
                  }`}
                >
                  {word}
                  <span className="text-xl text-[color:var(--l2-primary)]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Gallery */}
      {photos.length > 2 && (
        <section className="py-20 md:py-28">
          <div className="mx-auto mb-10 flex max-w-7xl items-end justify-between gap-6 px-4 md:px-8">
            <div>
              <Eyebrow number="০২">গ্যালারি</Eyebrow>
              <h2 className={`${styles.serif} mt-5 text-4xl md:text-5xl`}>কাছ থেকে দেখুন</h2>
            </div>
            <span className="hidden text-sm text-[color:var(--l2-muted)] sm:block">স্ক্রল করুন →</span>
          </div>
          <div
            className={`${styles.noScrollbar} flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 md:gap-6 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]`}
          >
            {photos.map((item, index) => (
              <div
                key={index}
                className={`relative shrink-0 snap-start overflow-hidden bg-[color:var(--l2-tint)] ${
                  index % 3 === 0
                    ? `${styles.arch} aspect-[3/4] w-[70%] sm:w-[34%] lg:w-[24%]`
                    : "aspect-[3/4] w-[60%] rounded-[1.5rem] sm:w-[30%] lg:w-[20%]"
                } ${index % 2 ? "mt-10" : ""}`}
              >
                <Image
                  src={item.image}
                  alt={`${product.product_name} ${index + 1}`}
                  fill
                  sizes="(min-width: 992px) 24vw, (min-width: 576px) 34vw, 70vw"
                  className="object-cover transition duration-700 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Video */}
      {videoUrl && (
        <section className="mx-auto max-w-6xl px-4 pb-20 md:px-8 md:pb-28">
          <div className="relative aspect-video overflow-hidden rounded-[1.75rem] bg-black">
            <VideoPlayer url={videoUrl} controls muted loop className="h-full w-full" />
          </div>
        </section>
      )}

      {/* Specification + FAQ */}
      {(product.specification || faqs.length > 0) && (
        <section className="bg-[color:var(--l2-paper)] py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-16 px-4 md:px-8 lg:grid-cols-2 lg:gap-20">
            {product.specification && (
              <div>
                <Eyebrow number="০৩">স্পেসিফিকেশন</Eyebrow>
                <h2 className={`${styles.serif} mb-8 mt-5 text-4xl`}>পণ্যের তথ্য</h2>
                <div className="overflow-x-auto">
                  <div
                    className={styles.spec}
                    dangerouslySetInnerHTML={{ __html: product.specification }}
                  />
                </div>
              </div>
            )}

            {faqs.length > 0 && (
              <div id="faq" className="scroll-mt-6">
                <Eyebrow number="০৪">প্রশ্নোত্তর</Eyebrow>
                <h2 className={`${styles.serif} mb-8 mt-5 text-4xl`}>সাধারণ জিজ্ঞাসা</h2>
                <div className="border-t border-[color:var(--l2-ink)]">
                  {faqs.map((faq, index) => (
                    <details
                      key={faq.id || index}
                      className={`${styles.faq} border-b border-[color:var(--l2-line)]`}
                      open={index === 0}
                    >
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-medium">
                        {faq.question}
                        <HiPlus
                          className={`${styles.faqIcon} mt-1 shrink-0 text-[color:var(--l2-primary)] transition duration-300`}
                        />
                      </summary>
                      <p className="pb-6 pr-10 leading-relaxed text-[color:var(--l2-muted)]">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-28">
          <Eyebrow number="০৫">রিভিউ</Eyebrow>
          <h2 className={`${styles.serif} mb-10 mt-5 text-4xl md:text-5xl`}>গ্রাহকদের ভালোবাসা</h2>
          <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
            {reviews.map((review, index) =>
              review.image ? (
                <div
                  key={review.id || index}
                  className="mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-[color:var(--l2-paper)]"
                >
                  <Image
                    src={review.image}
                    alt={`Customer review ${index + 1}`}
                    width={400}
                    height={500}
                    sizes="(min-width: 992px) 25vw, (min-width: 768px) 33vw, 50vw"
                    className="h-auto w-full"
                  />
                </div>
              ) : null,
            )}
          </div>
        </section>
      )}

      {/* Order */}
      <section id="order" className="scroll-mt-4 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-12 max-w-2xl">
            <Eyebrow number="✦">অর্ডার করুন</Eyebrow>
            <h2 className={`${styles.serif} mt-5 text-4xl leading-tight md:text-6xl`}>
              আপনার পছন্দের <em className="text-[color:var(--l2-primary)]">শেডগুলো</em> বেছে নিন
            </h2>
            <p className="mt-4 text-[color:var(--l2-muted)]">
              একটি অর্ডারেই একাধিক শেড ও পরিমাণ সিলেক্ট করুন। অর্ডার কনফার্মের পর আমরা কল করে নিশ্চিত করব।
            </p>
          </div>
          <OrderStudio product={product} settings={settings} />
        </div>
      </section>

      {/* Delivery & return */}
      {product.delivery_return && (
        <section className="mx-auto max-w-4xl px-4 pb-20 md:px-8">
          <details className={`${styles.faq} rounded-[1.75rem] bg-[color:var(--l2-paper)] px-6 sm:px-8`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6">
              <span className={`${styles.serif} text-2xl`}>ডেলিভারি ও রিটার্ন পলিসি</span>
              <HiPlus className={`${styles.faqIcon} shrink-0 text-xl text-[color:var(--l2-primary)] transition duration-300`} />
            </summary>
            <div
              className={`${styles.rich} pb-8`}
              dangerouslySetInnerHTML={{ __html: product.delivery_return }}
            />
          </details>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-[color:var(--l2-dark)] pb-28 pt-16 text-[color:var(--l2-on-dark)] lg:pb-10">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className={`${styles.serif} max-w-md text-3xl leading-snug md:text-4xl`}>
                সৌন্দর্যের যত্নে, <em className="text-[color:var(--l2-primary)]">{settings?.name}</em>
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center gap-2 border-b border-white/30 pb-1 text-sm font-medium transition hover:border-white"
              >
                আরও পণ্য দেখুন <HiArrowRight />
              </Link>
            </div>
            <div className="space-y-3 text-sm text-white/75">
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-3 hover:text-white">
                  <HiOutlinePhone className="text-base" /> {toBn(phone)}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="flex items-center gap-3 hover:text-white">
                  <HiOutlineEnvelope className="text-base" /> {email}
                </a>
              )}
              {settings?.address && (
                <p className="flex items-start gap-3">
                  <HiOutlineMapPin className="mt-0.5 shrink-0 text-base" /> {settings.address}
                </p>
              )}
            </div>
          </div>
          <div className="mt-12 border-t border-white/10 pt-6 text-xs text-white/50">
            © {new Date().getFullYear()} {settings?.name}. All rights reserved.
          </div>
        </div>
      </footer>

      <MobileOrderBar price={price} shadeCount={variants.length} />
    </main>
  );
}
