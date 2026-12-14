import type { IconType } from "react-icons";
import type { ApiResponse, ParamsProps } from "@glossyglow/types/api.type";
import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { InfoTab } from "./_components/InfoTabs";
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
  HiOutlineClock,
  HiOutlineSparkles,
  HiOutlineHeart,
  HiOutlineSun,
  HiOutlineBeaker,
  HiOutlineSwatch,
  HiOutlineFaceSmile,
  HiStar,
  HiPlus,
  HiChevronRight,
} from "react-icons/hi2";
import { fetchData } from "@glossyglow/lib/fetch-data";
import VideoPlayer from "@glossyglow/components/elements/VideoPlayer";

import OrderProvider from "./_components/OrderContext";
import Gallery from "./_components/Gallery";
import BuyPanel from "./_components/BuyPanel";
import InfoTabs from "./_components/InfoTabs";
import Checkout from "./_components/Checkout";
import StickyBar from "./_components/StickyBar";
import Countdown from "./_components/Countdown";
import { extractFeatures, formatTk, toBn } from "./_components/utils";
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

const FEATURE_ICONS = [
  HiOutlineSparkles,
  HiOutlineHeart,
  HiOutlineSun,
  HiOutlineBeaker,
  HiOutlineSwatch,
  HiOutlineFaceSmile,
];

const SectionHead = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold tracking-tight md:text-[1.75rem]">{title}</h2>
    {subtitle && <p className="mt-1.5 text-[color:var(--l4-muted)]">{subtitle}</p>}
  </div>
);

export default async function LandingPageFour({ params }: ParamsProps<{ slug: string }>) {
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
  const features = extractFeatures(product.details);
  const phone = settings?.phone?.[0];
  const email = settings?.email?.[0];
  const soldCount = product.total_sale_qty || 0;
  const inStock = product.stock_qty > 0;
  const flashExpire =
    product.flashSale?.expire_time &&
    new Date(product.flashSale.expire_time.replace(" ", "T")) > new Date()
      ? product.flashSale.expire_time
      : null;

  const infoTabs: InfoTab[] = [
    product.details && { id: "desc", label: "বিবরণ", html: product.details },
    product.specification && {
      id: "spec",
      label: "স্পেসিফিকেশন",
      html: product.specification,
      className: styles.spec,
    },
    product.delivery_return && {
      id: "delivery",
      label: "ডেলিভারি ও রিটার্ন",
      html: product.delivery_return,
    },
  ].filter(Boolean) as InfoTab[];

  const trust: Array<[IconType, string, string]> = [
    [HiOutlineBanknotes, "ক্যাশ অন ডেলিভারি", "পণ্য হাতে পেয়ে মূল্য পরিশোধ"],
    [HiOutlineTruck, "দ্রুত হোম ডেলিভারি", "সারা বাংলাদেশে ১-৩ দিনে"],
    [HiOutlineCheckBadge, "১০০% অরিজিনাল", "সরাসরি অথরাইজড সোর্স থেকে"],
    [HiOutlineArrowPath, "চেক করে নিন", "ডেলিভারির সময় পণ্য দেখে নিন"],
  ];

  return (
    <main className={`${styles.root} min-h-screen`}>
      <GoogleFonts families={["Hind+Siliguri:wght@400;500;600;700"]} />
      <OrderProvider product={product} settings={settings}>
        {/* Announcement bar */}
        <div className="bg-[color:var(--l4-dark)] px-4 py-2 text-center text-xs text-[color:var(--l4-on-dark)] sm:text-sm">
          {flashExpire ? (
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2">
              {product.flashSale?.title || "সীমিত সময়ের অফার"} · শেষ হতে বাকি
              <Countdown expireTime={flashExpire} />
            </span>
          ) : (
            "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি"
          )}
        </div>

        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-[color:var(--l4-line)] bg-white/95 backdrop-blur">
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
            <nav className="hidden items-center gap-7 text-sm font-medium text-[color:var(--l4-muted)] md:flex">
              <a href="#features" className="hover:text-[color:var(--l4-ink)]">বৈশিষ্ট্য</a>
              <a href="#info" className="hover:text-[color:var(--l4-ink)]">বিস্তারিত</a>
              {faqs.length > 0 && <a href="#faq" className="hover:text-[color:var(--l4-ink)]">প্রশ্নোত্তর</a>}
            </nav>
            <div className="flex items-center gap-3">
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="hidden items-center gap-1.5 text-sm font-medium sm:inline-flex"
                >
                  <HiOutlinePhone className="text-[color:var(--l4-accent)]" /> {toBn(phone)}
                </a>
              )}
              <a href="#order" className={`${styles.btn} rounded-lg px-4 py-2 text-sm font-semibold`}>
                অর্ডার করুন
              </a>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 md:px-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 py-4 text-xs text-[color:var(--l4-muted)]">
            <Link href="/" className="hover:text-[color:var(--l4-ink)]">হোম</Link>
            {product.category?.category_name && (
              <>
                <HiChevronRight /> <span>{product.category.category_name}</span>
              </>
            )}
            {product.sub_category?.category_name && (
              <>
                <HiChevronRight /> <span>{product.sub_category.category_name}</span>
              </>
            )}
          </nav>

          {/* Product hero */}
          <section className="grid grid-cols-[minmax(0,1fr)] gap-8 pb-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <Gallery
                images={photos}
                alt={product.image_alt || product.product_name}
                badge={discount > 0 ? `-${toBn(discount)}%` : null}
              />
            </div>

            <div id="buy-panel" className="scroll-mt-24">
              {product.brand?.brand_name && (
                <p className="text-sm font-semibold text-[color:var(--l4-accent)]">
                  {product.brand.brand_name}
                </p>
              )}
              <h1 className="mt-1.5 text-2xl font-bold leading-snug tracking-tight md:text-[2rem]">
                {product.product_name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                {soldCount > 0 && (
                  <span className="flex items-center gap-1.5">
                    <span className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <HiStar key={i} />
                      ))}
                    </span>
                    <span className="text-[color:var(--l4-muted)]">{toBn(soldCount)}+ বিক্রি</span>
                  </span>
                )}
                <span className={inStock ? "text-emerald-600" : "text-red-500"}>
                  ● {inStock ? "স্টকে আছে" : "স্টক শেষ"}
                </span>
              </div>

              {/* Price */}
              <div className="mt-5 rounded-xl bg-[color:var(--l4-soft)] px-5 py-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-3xl font-bold">{formatTk(price)}</span>
                  {oldPrice > price && (
                    <>
                      <span className="text-[color:var(--l4-muted)] line-through">{formatTk(oldPrice)}</span>
                      <span className="rounded bg-[color:var(--l4-accent)] px-1.5 py-0.5 text-xs font-bold text-[color:var(--l4-on-accent)]">
                        {toBn(discount)}% ছাড়
                      </span>
                    </>
                  )}
                </div>
                {oldPrice > price && (
                  <p className="mt-1 text-sm text-emerald-700">
                    প্রতি পিসে {formatTk(oldPrice - price)} সাশ্রয় করুন
                  </p>
                )}
                {flashExpire && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[color:var(--l4-tint)] pt-3 text-sm">
                    <span className="flex items-center gap-1.5 font-medium">
                      <HiOutlineClock /> অফার শেষ হবে
                    </span>
                    <Countdown expireTime={flashExpire} boxed />
                  </div>
                )}
              </div>

              {product.product_short_description && (
                <div
                  className={`${styles.rich} mt-5 line-clamp-4`}
                  dangerouslySetInnerHTML={{ __html: product.product_short_description }}
                />
              )}

              <BuyPanel phone={phone} />

              {/* Delivery info */}
              <div className="mt-6 divide-y divide-[color:var(--l4-line)] rounded-xl border border-[color:var(--l4-line)] text-sm">
                <div className="flex items-start gap-3 p-4">
                  <HiOutlineTruck className="mt-0.5 shrink-0 text-xl" />
                  <div>
                    <p className="font-semibold">হোম ডেলিভারি</p>
                    <p className="text-[color:var(--l4-muted)]">
                      ঢাকার ভিতরে {formatTk(settings?.inside_dhaka_delivery_charges)} (১-২ দিন) · ঢাকার বাইরে{" "}
                      {formatTk(settings?.outside_dhaka_delivery_charges)} (২-৩ দিন)
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4">
                  <HiOutlineBanknotes className="mt-0.5 shrink-0 text-xl" />
                  <div>
                    <p className="font-semibold">ক্যাশ অন ডেলিভারি</p>
                    <p className="text-[color:var(--l4-muted)]">অগ্রিম পেমেন্ট ছাড়াই অর্ডার করুন</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Trust strip */}
        <section className="border-y border-[color:var(--l4-line)] bg-[color:var(--l4-subtle)]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-4 md:grid-cols-4 md:px-6">
            {trust.map(([Icon, title, text]) => (
              <div key={title} className="flex flex-col items-center gap-2 px-2 py-6 text-center md:flex-row md:text-left">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-xl shadow-sm">
                  <Icon />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-[color:var(--l4-muted)]">{text}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-16 px-4 py-16 md:space-y-20 md:px-6 md:py-20">
          {/* Features */}
          {features.length > 0 && (
            <section id="features" className="scroll-mt-24">
              <SectionHead title="কেন এই পণ্যটি বেছে নেবেন" subtitle="এক নজরে পণ্যের মূল সুবিধাগুলো" />
              <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center">
                {photos[1] && (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[color:var(--l4-subtle)] lg:aspect-[4/5]">
                    <Image src={photos[1].image} alt={product.product_name} fill sizes="(min-width: 992px) 440px, 100vw" className="object-cover" />
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  {features.map(({ title, text }, index) => {
                    const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length];
                    return (
                      <div key={title} className={`${styles.card} p-5`}>
                        <span className="grid h-10 w-10 place-items-center rounded-lg bg-[color:var(--l4-soft)] text-xl text-[color:var(--l4-accent)]">
                          <Icon />
                        </span>
                        <p className="mt-4 font-semibold">{title}</p>
                        {text && <p className="mt-1 text-sm leading-relaxed text-[color:var(--l4-muted)]">{text}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Video */}
          {videoUrl && (
            <section>
              <SectionHead title="ভিডিওতে দেখুন" />
              <div className="aspect-video overflow-hidden rounded-2xl bg-black">
                <VideoPlayer url={videoUrl} controls muted loop className="h-full w-full" />
              </div>
            </section>
          )}

          {/* Info tabs */}
          {infoTabs.length > 0 && (
            <section id="info" className="scroll-mt-24">
              <SectionHead title="পণ্যের বিস্তারিত তথ্য" />
              <div className={`${styles.card} p-5 sm:p-8`}>
                <InfoTabs tabs={infoTabs} />
              </div>
            </section>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <section>
              <SectionHead title="গ্রাহকদের রিভিউ" subtitle="আমাদের সন্তুষ্ট গ্রাহকদের অভিজ্ঞতা" />
              <div className={`${styles.noScrollbar} -mx-4 flex snap-x gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0`}>
                {reviews.map((review, index) =>
                  review.image ? (
                    <div key={review.id || index} className="relative aspect-[4/5] w-[70%] shrink-0 snap-start overflow-hidden rounded-xl bg-[color:var(--l4-subtle)] md:w-auto">
                      <Image
                        src={review.image}
                        alt={`Customer review ${index + 1}`}
                        fill
                        sizes="(min-width: 768px) 25vw, 70vw"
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
            <section id="faq" className="scroll-mt-24">
              <SectionHead title="সাধারণ প্রশ্নোত্তর" />
              <div className="grid gap-3 md:grid-cols-2">
                {faqs.map((faq, index) => (
                  <details key={faq.id || index} className={`${styles.faq} ${styles.card} self-start`}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium">
                      {faq.question}
                      <HiPlus className={`${styles.faqIcon} shrink-0 text-[color:var(--l4-muted)] transition`} />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-relaxed text-[color:var(--l4-muted)]">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Checkout */}
          <section id="order" className="scroll-mt-24">
            <SectionHead title="অর্ডার সম্পন্ন করুন" subtitle="নিচের তথ্যগুলো দিয়ে অর্ডার কনফার্ম করুন" />
            <Checkout />
          </section>
        </div>

        {/* Footer */}
        <footer className="border-t border-[color:var(--l4-line)] bg-[color:var(--l4-subtle)] pb-24 pt-12">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-3 md:px-6">
            <div>
              <div className="relative h-8 w-32">
                {settings?.logo && (
                  <Image src={settings.logo} alt={settings?.name || "logo"} fill sizes="128px" className="object-contain object-left" />
                )}
              </div>
              <Link href="/" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[color:var(--l4-accent)]">
                সব পণ্য দেখুন <HiChevronRight />
              </Link>
            </div>
            <div className="space-y-2 text-sm text-[color:var(--l4-muted)]">
              <p className="mb-3 font-semibold text-[color:var(--l4-ink)]">যোগাযোগ</p>
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-2 hover:text-[color:var(--l4-ink)]">
                  <HiOutlinePhone /> {toBn(phone)}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-[color:var(--l4-ink)]">
                  <HiOutlineEnvelope /> {email}
                </a>
              )}
            </div>
            {settings?.address && (
              <div className="text-sm text-[color:var(--l4-muted)]">
                <p className="mb-3 font-semibold text-[color:var(--l4-ink)]">ঠিকানা</p>
                <p className="flex items-start gap-2">
                  <HiOutlineMapPin className="mt-0.5 shrink-0" /> {settings.address}
                </p>
              </div>
            )}
          </div>
          <p className="mx-auto mt-10 max-w-6xl border-t border-[color:var(--l4-line)] px-4 pt-6 text-xs text-[color:var(--l4-muted)] md:px-6">
            © {new Date().getFullYear()} {settings?.name}. All rights reserved.
          </p>
        </footer>

        <StickyBar />
      </OrderProvider>
    </main>
  );
}
