import type { ReactNode } from "react";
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
  HiOutlineSparkles,
  HiOutlineHeart,
  HiOutlineSun,
  HiOutlineBeaker,
  HiOutlineSwatch,
  HiOutlineFaceSmile,
  HiOutlineCursorArrowRays,
  HiOutlineClipboardDocumentCheck,
  HiOutlineHandThumbUp,
  HiChevronDown,
  HiStar,
  HiArrowRight,
} from "react-icons/hi2";
import { fetchData } from "@glossyglow/lib/fetch-data";
import VideoPlayer from "@glossyglow/components/elements/VideoPlayer";

import OrderProvider from "./_components/OrderContext";
import HeroGallery from "./_components/HeroGallery";
import BuyBox from "./_components/BuyBox";
import SectionTabs from "./_components/SectionTabs";
import ReadMore from "./_components/ReadMore";
import Checkout from "./_components/Checkout";
import CartBar from "./_components/CartBar";
import HeaderCart from "./_components/HeaderCart";
import Countdown from "./_components/Countdown";
import { extractFeatures, extractSpecRows, formatTk, toBn } from "./_components/utils";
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

const SectionTitle = ({
  kicker,
  title,
  action,
}: {
  kicker?: string;
  title: string;
  action?: ReactNode;
}) => (
  <div className="mb-6 flex items-end justify-between gap-4">
    <div>
      {kicker && (
        <p className="mb-1 text-sm font-bold text-[color:var(--l3-primary)]">{kicker}</p>
      )}
      <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
    </div>
    {action}
  </div>
);

export default async function LandingPageThree({ params }: ParamsProps<{ slug: string }>) {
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
  const specRows = extractSpecRows(product.specification);
  const phone = settings?.phone?.[0];
  const email = settings?.email?.[0];
  const soldCount = product.total_sale_qty || 0;
  const flashExpire =
    product.flashSale?.expire_time &&
    new Date(product.flashSale.expire_time.replace(" ", "T")) > new Date()
      ? product.flashSale.expire_time
      : null;

  const tabs = [
    { id: "features", label: "হাইলাইটস" },
    product.details && { id: "details", label: "বিস্তারিত" },
    (specRows.length > 0 || product.specification) && { id: "specs", label: "স্পেসিফিকেশন" },
    reviews.length > 0 && { id: "reviews", label: "রিভিউ" },
    faqs.length > 0 && { id: "faq", label: "প্রশ্নোত্তর" },
    { id: "order", label: "অর্ডার" },
  ].filter((v): v is { id: string; label: string } => Boolean(v));

  const trust: Array<[IconType, string]> = [
    [HiOutlineBanknotes, "ক্যাশ অন ডেলিভারি"],
    [HiOutlineTruck, "সারা দেশে ডেলিভারি"],
    [HiOutlineCheckBadge, "১০০% অরিজিনাল"],
    [HiOutlineArrowPath, "দেখে নিয়ে পেমেন্ট"],
  ];

  const orderSteps: Array<[IconType, string, string]> = [
    [HiOutlineCursorArrowRays, "শেড বেছে নিন", "এক বা একাধিক শেড ও পরিমাণ সিলেক্ট করুন"],
    [HiOutlineClipboardDocumentCheck, "তথ্য দিন", "নাম, মোবাইল নম্বর ও ঠিকানা লিখে কনফার্ম করুন"],
    [HiOutlineHandThumbUp, "হাতে পেয়ে পেমেন্ট", "আমরা কল করে নিশ্চিত করব, পণ্য পেয়ে টাকা দিন"],
  ];

  return (
    <main className={`${styles.root} min-h-screen`}>
      <GoogleFonts families={["Anek+Bangla:wght@400..800"]} />
      <OrderProvider product={product} settings={settings}>
        {/* Promo strip */}
        <div className={`${styles.gradientCard} px-4 py-2.5 text-center text-sm`}>
          {flashExpire ? (
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2">
              <span className={`${styles.live} h-2 w-2 rounded-full bg-white`} />
              {discount > 0 ? `${toBn(discount)}% ছাড় শেষ হবে` : "অফার শেষ হবে"}
              <Countdown expireTime={flashExpire} /> পরে
            </span>
          ) : (
            <span>ক্যাশ অন ডেলিভারি · সারা বাংলাদেশে হোম ডেলিভারি</span>
          )}
        </div>

        {/* Header */}
        <header className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 md:px-6">
          <Link href="/" className="relative block h-9 w-32 md:h-10 md:w-36">
            {settings?.logo && (
              <Image
                src={settings.logo}
                alt={settings?.name || "logo"}
                fill
                sizes="144px"
                className="object-contain object-left"
                priority
              />
            )}
          </Link>
          <div className="flex items-center gap-2">
            {phone && (
              <a
                href={`tel:${phone}`}
                aria-label="কল করুন"
                className={`${styles.focusRing} inline-flex items-center gap-2 rounded-full bg-[color:var(--l3-card)] px-3.5 py-2.5 text-sm font-bold ring-1 ring-[color:var(--l3-line)]`}
              >
                <HiOutlinePhone className="text-lg text-[color:var(--l3-primary)]" />
                <span className="hidden sm:inline">{toBn(phone)}</span>
              </a>
            )}
            <HeaderCart />
          </div>
        </header>

        {/* Hero */}
        <section className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-5 px-4 md:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="lg:sticky lg:top-6 lg:self-start">
            <HeroGallery
              images={photos}
              alt={product.image_alt || product.product_name}
              badge={discount > 0 ? `−${toBn(discount)}%` : null}
            />
          </div>

          <div className={`${styles.card} p-5 sm:p-7`}>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              {product.brand?.brand_name && (
                <span className="rounded-full bg-[color:var(--l3-bg)] px-3 py-1.5">
                  {product.brand.brand_name}
                </span>
              )}
              {product.sub_category?.category_name && (
                <span className="rounded-full bg-[color:var(--l3-soft)] px-3 py-1.5 text-[color:var(--l3-primary)]">
                  {product.sub_category.category_name}
                </span>
              )}
              {product.stock_qty > 0 && (
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
                  স্টকে আছে
                </span>
              )}
            </div>

            <h1 className="mt-4 text-[1.85rem] font-extrabold leading-[1.12] tracking-tight sm:text-4xl">
              {product.product_name}
            </h1>

            {soldCount > 0 && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[color:var(--l3-muted)]">
                <span className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <HiStar key={i} />
                  ))}
                </span>
                <span>
                  <b className="text-[color:var(--l3-ink)]">{toBn(soldCount)}+</b> বার বিক্রি হয়েছে
                </span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-[color:var(--l3-bg)] px-4 py-3">
              <span className="text-4xl font-extrabold text-[color:var(--l3-primary)]">
                {formatTk(price)}
              </span>
              {oldPrice > price && (
                <>
                  <span className="text-lg text-[color:var(--l3-muted)] line-through">
                    {formatTk(oldPrice)}
                  </span>
                  <span className="rounded-lg bg-emerald-600 px-2 py-1 text-xs font-bold text-white">
                    {formatTk(oldPrice - price)} কম
                  </span>
                </>
              )}
            </div>

            {product.product_short_description && (
              <div
                className={`${styles.rich} mt-4 line-clamp-3 text-[15px]`}
                dangerouslySetInnerHTML={{ __html: product.product_short_description }}
              />
            )}

            <BuyBox />

            <ul className="mt-5 grid grid-cols-2 gap-2 text-xs font-semibold text-[color:var(--l3-muted)]">
              {trust.map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="shrink-0 text-lg text-[color:var(--l3-primary)]" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Sticky section tabs */}
        <div className="sticky top-3 z-30 mx-auto mt-10 max-w-7xl px-4 md:px-6">
          <SectionTabs tabs={tabs} />
        </div>

        <div className="mx-auto max-w-7xl space-y-14 px-4 pt-10 md:space-y-20 md:px-6">
          {/* Highlights bento */}
          <section id="features" className="scroll-mt-24">
            <SectionTitle kicker="কেন এটি স্পেশাল" title="এক নজরে হাইলাইটস" />
            <div className="grid auto-rows-[minmax(10rem,auto)] grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {soldCount > 0 && (
                <div className={`${styles.gradientCard} col-span-2 flex flex-col justify-between rounded-[1.75rem] p-6 md:row-span-2`}>
                  <HiOutlineFaceSmile className="text-4xl opacity-80" />
                  <div>
                    <p className="text-6xl font-extrabold tracking-tight md:text-7xl">{toBn(soldCount)}+</p>
                    <p className="mt-2 text-lg opacity-90">জন গ্রাহক ইতোমধ্যে কিনেছেন</p>
                  </div>
                </div>
              )}

              {photos[1] && (
                <div className="relative col-span-1 overflow-hidden rounded-[1.75rem] bg-white md:row-span-2">
                  <Image
                    src={photos[1].image}
                    alt={product.product_name}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover"
                  />
                </div>
              )}

              {features.map(({ title, text }, index) => {
                const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length];
                return (
                  <div key={index} className={`${styles.card} flex flex-col p-5`}>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--l3-soft)] text-2xl text-[color:var(--l3-primary)]">
                      <Icon />
                    </span>
                    <p className="mt-4 font-extrabold leading-snug">{title}</p>
                    {text && (
                      <p className="mt-1 text-sm leading-relaxed text-[color:var(--l3-muted)]">{text}</p>
                    )}
                  </div>
                );
              })}

              {videoUrl && (
                <div className="col-span-2 overflow-hidden rounded-[1.75rem] bg-black md:col-span-4">
                  <div className="aspect-video">
                    <VideoPlayer url={videoUrl} controls muted loop className="h-full w-full" />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Full details */}
          {product.details && (
            <section id="details" className="scroll-mt-24">
              <div className={`${styles.card} grid grid-cols-[minmax(0,1fr)] gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_20rem]`}>
                <div>
                  <SectionTitle kicker="সম্পূর্ণ তথ্য" title="পণ্যের বিস্তারিত" />
                  <ReadMore html={product.details} />
                </div>
                {photos[2] && (
                  <div className="relative hidden aspect-[3/4] overflow-hidden rounded-3xl lg:block">
                    <Image src={photos[2].image} alt="" fill sizes="320px" className="object-cover" />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Specification */}
          {(specRows.length > 0 || product.specification) && (
            <section id="specs" className="scroll-mt-24">
              <SectionTitle kicker="টেকনিক্যাল তথ্য" title="স্পেসিফিকেশন" />
              {product.specification && (specRows.length > 0 ? (
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {specRows.map(({ label, value }) => (
                    <div key={label} className={`${styles.card} rounded-2xl px-5 py-4`}>
                      <dt className="text-xs font-bold uppercase tracking-wider text-[color:var(--l3-muted)]">{label}</dt>
                      <dd className="mt-1 font-bold">{value || "—"}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <div
                  className={`${styles.card} ${styles.rich} overflow-x-auto p-6`}
                  dangerouslySetInnerHTML={{ __html: product.specification }}
                />
              ))}
            </section>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <section id="reviews" className="scroll-mt-24">
              <SectionTitle kicker="রিয়েল কাস্টমার" title="গ্রাহকদের রিভিউ" />
              <div className={`${styles.noScrollbar} -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 md:mx-0 md:px-0`}>
                {reviews.map((review, index) =>
                  review.image ? (
                    <div
                      key={review.id || index}
                      className="relative aspect-[4/5] w-[72%] shrink-0 snap-start overflow-hidden rounded-[1.5rem] bg-white sm:w-[40%] lg:w-[23%]"
                    >
                      <Image
                        src={review.image}
                        alt={`Customer review ${index + 1}`}
                        fill
                        sizes="(min-width: 992px) 23vw, (min-width: 576px) 40vw, 72vw"
                        className="object-cover"
                      />
                    </div>
                  ) : null,
                )}
              </div>
            </section>
          )}

          {/* How to order */}
          <section>
            <SectionTitle kicker="খুব সহজ" title="৩ ধাপে অর্ডার করুন" />
            <ol className="grid gap-3 md:grid-cols-3">
              {orderSteps.map(([Icon, title, text], index) => (
                <li key={title} className={`${styles.card} relative flex gap-4 p-5`}>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[color:var(--l3-dark)] text-2xl text-[color:var(--l3-on-dark)]">
                    <Icon />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[color:var(--l3-primary)]">ধাপ {toBn(index + 1)}</p>
                    <p className="font-extrabold">{title}</p>
                    <p className="mt-1 text-sm text-[color:var(--l3-muted)]">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* FAQ */}
          {faqs.length > 0 && (
            <section id="faq" className="scroll-mt-24">
              <SectionTitle
                kicker="জানতে চান?"
                title="সাধারণ প্রশ্নোত্তর"
                action={
                  phone && (
                    <a
                      href={`tel:${phone}`}
                      className="hidden items-center gap-1.5 text-sm font-bold text-[color:var(--l3-primary)] sm:inline-flex"
                    >
                      আরও প্রশ্ন? কল করুন <HiArrowRight />
                    </a>
                  )
                }
              />
              <div className="grid gap-3 md:grid-cols-2">
                {faqs.map((faq, index) => (
                  <details
                    key={faq.id || index}
                    className={`${styles.faq} ${styles.card} self-start rounded-2xl`}
                  >
                    <summary className={`${styles.focusRing} flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 font-bold`}>
                      {faq.question}
                      <HiChevronDown className={`${styles.faqIcon} shrink-0 text-[color:var(--l3-primary)] transition`} />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-relaxed text-[color:var(--l3-muted)]">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Checkout */}
          <section id="order" className="scroll-mt-24">
            <SectionTitle kicker="শেষ ধাপ" title="অর্ডার কনফার্ম করুন" />
            <Checkout />

            {product.delivery_return && (
              <details className={`${styles.faq} ${styles.card} mt-5 rounded-2xl`}>
                <summary className={`${styles.focusRing} flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 font-bold`}>
                  <span className="flex items-center gap-2">
                    <HiOutlineTruck className="text-xl text-[color:var(--l3-primary)]" />
                    ডেলিভারি ও রিটার্ন পলিসি
                  </span>
                  <HiChevronDown className={`${styles.faqIcon} shrink-0 transition`} />
                </summary>
                <div
                  className={`${styles.rich} px-5 pb-5 text-sm`}
                  dangerouslySetInnerHTML={{ __html: product.delivery_return }}
                />
              </details>
            )}
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-16 bg-[color:var(--l3-dark)] pb-28 pt-12 text-[color:var(--l3-on-dark)] lg:pb-10">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-3 md:px-6">
            <div>
              <p className="text-xl font-extrabold">{settings?.name}</p>
              <Link href="/" className="mt-3 inline-flex items-center gap-1.5 text-sm opacity-75 hover:opacity-100">
                আরও পণ্য দেখুন <HiArrowRight />
              </Link>
            </div>
            <div className="space-y-2 text-sm opacity-80">
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-2 hover:opacity-100">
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
          <p className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-4 pt-6 text-xs opacity-50 md:px-6">
            © {new Date().getFullYear()} {settings?.name}. All rights reserved.
          </p>
        </footer>

        <CartBar />
      </OrderProvider>
    </main>
  );
}
