import { getStorefront, themeSetting } from "@/themes/shared/store-config";
import type { IconType } from "react-icons";
import type { ApiResponse, ParamsProps } from "@glossyglow/types/api.type";
import type { Outlet } from "@glossyglow/types/outlet.type";
import type { ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  HiOutlineTruck,
  HiOutlineShieldCheck,
  HiOutlineArrowPath,
  HiOutlinePhone,
  HiOutlineEnvelope,
  HiOutlineGlobeAlt,
  HiOutlineMapPin,
  HiOutlineClock,
  HiOutlineBuildingStorefront,
} from "react-icons/hi2";
import { TbHeadset } from "react-icons/tb";
import { fetchData } from "@glossyglow/lib/fetch-data";
import VideoPlayer from "@glossyglow/components/elements/VideoPlayer";
import GoogleFonts from "../../_components/GoogleFonts";

import OrderProvider from "./_components/OrderContext";
import HeroGallery from "./_components/HeroGallery";
import VariantCards from "./_components/VariantCards";
import Countdown from "./_components/Countdown";
import HeroCta from "./_components/HeroCta";
import OrderForm from "./_components/OrderForm";
import StickyBar from "./_components/StickyBar";
import Accordions from "./_components/Accordions";
import { WhatsAppIcon } from "./_components/WhatsAppLink";
import { extractFeatures, formatTk, toBn, whatsappNumber, whatsappUrl } from "./_components/utils";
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

const stripHtml = (html: unknown) =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "★";

const hostOf = (url?: string | null) => {
  try {
    return url ? new URL(url).host : "";
  } catch {
    return "";
  }
};

const TRUST: Array<[IconType, string, string]> = [
  [HiOutlineTruck, "ক্যাশ অন ডেলিভারি", "পণ্য হাতে পেয়ে টাকা দিন"],
  [HiOutlineShieldCheck, "১০০% আসল পণ্য", "গ্যারান্টিযুক্ত অরিজিনাল"],
  [HiOutlineArrowPath, "সহজ রিটার্ন পলিসি", "পছন্দ না হলে সাথে সাথে ফেরত"],
  [TbHeadset, "২৪/৭ কাস্টমার সাপোর্ট", "যেকোনো প্রয়োজনে কল করুন"],
];

const DEFAULT_TICKS = [
  "১০০% অরিজিনাল ও অথেনটিক পণ্য",
  "ডেলিভারি ম্যানের সামনে পণ্য দেখে চেক করে নিতে পারবেন",
  "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি",
  "অর্ডারের পর কল করে অর্ডার কনফার্ম করা হয়",
];

export default async function LandingPageSix({ params }: ParamsProps<{ slug: string }>) {
  const [settingsRes, productRes, outletsRes] = await Promise.allSettled([
    fetchData<ApiResponse<Settings>>({ api: `info/basic` }),
    getProduct((await params).slug),
    fetchData<ApiResponse<Outlet[]>>({ api: `outlets`, revalidate: 3600 * 24 }),
  ]);

  const settings =
    settingsRes.status === "fulfilled"
      ? settingsRes.value?.data || ({} as Partial<Settings>)
      : ({} as Partial<Settings>);
  const product =
    productRes.status === "fulfilled" ? productRes.value?.data : null;
  const outlets =
    outletsRes.status === "fulfilled" ? outletsRes.value?.data || [] : [];

  if (!product) return notFound();

  const storeName = settings?.name || "";
  const phone = settings?.phone?.[0];
  const email = settings?.email?.[0];
  const whatsapp = whatsappNumber(settings);
  const website = (await getStorefront()).siteUrl || settings?.website_link;

  const photos = product.photos?.length
    ? product.photos
    : product.image
      ? [{ image: product.image }]
      : [];
  const brandName = product.brand?.brand_name || "";
  // Highlight the brand when the product name starts with it, like the reference headline
  const brandFirst = brandName && product.product_name?.startsWith(brandName);
  const firstBarcode = product.barcodes?.[0];
  const price = product.new_price || firstBarcode?.discount_selling_price || 0;
  const oldPrice = product.old_price || firstBarcode?.selling_price || 0;
  const discount =
    oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const inStock = product.stock_qty > 0;
  const soldCount = product.total_sale_qty || 0;
  const rating = Number(product.average_rating) || 0;
  const reviewCount = product.reviews_count || 0;
  const reviewImages =
    product.product_review_sses?.filter((review) => review.image) || [];
  const videoUrl = product.video_link || product.review_video || product.short_video_link;
  const faqs = product.faqs || [];
  const features = extractFeatures(product.details, 6);
  const ticks = features.length
    ? features.map(({ title, text }) => (text ? `${title}: ${text}` : title))
    : DEFAULT_TICKS;
  const flashExpire =
    product.flashSale?.expire_time &&
    new Date(product.flashSale.expire_time.replace(" ", "T")) > new Date()
      ? product.flashSale.expire_time
      : null;

  const ratingLine =
    rating > 0 ? (
      <>
        <span className={styles.stars}>★★★★★</span>{" "}
        <span className={styles.r}>
          ({toBn(rating.toFixed(1))}/৫{reviewCount > 0 && ` - ${toBn(reviewCount)}+ রিভিউ`})
        </span>
      </>
    ) : soldCount > 0 ? (
      <span className={styles.r}>🔥 {toBn(soldCount)}+ বার বিক্রি হয়েছে</span>
    ) : null;

  const accordions = [
    product.details && { title: "পণ্যের বিবরণ", html: product.details },
    product.specification && { title: "স্পেসিফিকেশন", html: product.specification },
    {
      title: "ডেলিভারি ও রিটার্ন",
      html:
        product.delivery_return ||
        `<ul><li>সারা বাংলাদেশে ক্যাশ অন ডেলিভারি। পণ্য হাতে পেয়ে টাকা দিন।</li><li>২-৩ দিনের মধ্যে হোম ডেলিভারি।</li><li>ডেলিভারি চার্জ: ঢাকার ভেতরে ${formatTk(settings?.inside_dhaka_delivery_charges)}, ঢাকার বাইরে ${formatTk(settings?.outside_dhaka_delivery_charges)}।</li><li>ডেলিভারি ম্যানের সামনে পণ্য দেখে নিন। পছন্দ না হলে সাথে সাথে ফেরত দিন।</li></ul>`,
    },
    product.disclaimer && { title: "সতর্কতা", html: product.disclaimer },
  ].filter((v): v is { title: string; html: string } => Boolean(v));

  const faqList: Array<[string, string]> = faqs.length
    ? faqs.map((faq) => [faq.question, faq.answer])
    : [
        ["আগে টাকা দিতে হবে কি?", "না। পেমেন্ট ক্যাশ অন ডেলিভারি, পণ্য হাতে পেয়ে টাকা দেবেন।"],
        ["পণ্য কি আসল?", "হ্যাঁ, ১০০% অরিজিনাল এবং গ্যারান্টিযুক্ত।"],
        ["অর্ডারের পর পরিবর্তন করা যাবে?", "হ্যাঁ। কনফার্মেশন কলে অথবা হোয়াটসঅ্যাপে আমাদের টিমকে জানান।"],
        ["কীভাবে যোগাযোগ করব?", "হোয়াটসঅ্যাপে মেসেজ করুন অথবা হটলাইনে কল করুন।"],
      ];

  const socials = [
    ["ফেসবুক", settings?.facebook_link],
    ["ইনস্টাগ্রাম", settings?.instagram_link],
    ["ইউটিউব", settings?.youtube_link],
    ["টিকটক", settings?.tiktok_link],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <main className={styles.root}>
      <GoogleFonts families={["Hind+Siliguri:wght@400;500;600;700"]} />
      <OrderProvider product={product} settings={settings}>
        <div className={styles.page}>
          <div className={styles.topbar}>🔥 ক্যাশ অন ডেলিভারি সারা বাংলাদেশে | ২-৩ দিনে হোম ডেলিভারি!</div>

          {/* Header */}
          <header className={styles.header}>
            <div className={styles.headerIn}>
              <Link href="/" className={styles.brand} aria-label={`${storeName} হোম`}>
                {settings?.logo ? (
                  <span className={styles.logoImg}>
                    <Image src={settings.logo} alt={storeName || "logo"} fill sizes="160px" className="object-contain object-left" priority />
                  </span>
                ) : (
                  <>
                    <span className={`${styles.logo} ${styles.dm}`}>{initials(storeName)}</span>
                    <span className={styles.dm}>
                      <b>{storeName}</b>
                      {settings?.motto && <small>{settings.motto}</small>}
                    </span>
                  </>
                )}
              </Link>
              <Link href="/" className={styles.call}>
                <HiOutlineGlobeAlt size={16} />
                <span>আরও প্রোডাক্ট দেখুন</span>
              </Link>
            </div>
          </header>

          {/* Hero */}
          <div className={styles.hero} id="top">
            <div className={`${styles.wrap} ${styles.heroGrid}`}>
              <div className={styles.intro}>
                <span className={styles.chip}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
                  </svg>
                  100% Authentic Product
                </span>
                <h1 className={styles.h1}>
                  {brandFirst ? (
                    <>
                      <em>{brandName}</em>
                      {product.product_name.slice(brandName.length)}
                    </>
                  ) : (
                    product.product_name
                  )}
                </h1>
                {product.product_short_description && (
                  <p className={styles.sub}>{stripHtml(product.product_short_description)}</p>
                )}
              </div>

              <div className={styles.gal}>
                <HeroGallery
                  images={photos}
                  alt={product.image_alt || product.product_name}
                  stockLabel={!inStock ? "স্টক শেষ" : product.stock_qty <= 50 ? "স্টক সীমিত!" : null}
                  offLabel={discount > 0 ? `-${toBn(discount)}%` : null}
                  rating={ratingLine}
                  caption={[product.brand?.brand_name, product.sub_category?.category_name || product.category?.category_name]
                    .filter(Boolean)
                    .join(" · ")}
                />
              </div>

              <div className={styles.buy}>
                <VariantCards />
                {flashExpire && <Countdown expireTime={flashExpire} />}
                <HeroCta price={price} oldPrice={oldPrice} whatsapp={whatsapp} storeName={storeName} />
              </div>
            </div>
          </div>

          {/* Trust */}
          <div className={styles.trust}>
            <div className={`${styles.wrap} ${styles.trustIn}`}>
              {TRUST.map(([Icon, title, text]) => (
                <div key={title} className={styles.tcard}>
                  <span className={styles.ico}>
                    <Icon />
                  </span>
                  <div>
                    <b>{title}</b>
                    <span>{text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Product video */}
          {videoUrl && (
            <section className={styles.section}>
              <div className={`${styles.wrap} ${styles.videoWrap}`}>
                <div className={styles.eyebrow}>ভিডিও</div>
                <h2 className={`${styles.h2} ${styles.u}`}>ভিডিওতে দেখুন</h2>
                <div className={styles.video}>
                  <VideoPlayer url={videoUrl} controls muted loop className="h-full w-full" />
                </div>
              </div>
            </section>
          )}

          <div className={`${styles.wrap} ${styles.bodyGrid}`}>
            <div className="min-w-0">
              {/* Reviews */}
              {(reviewImages.length > 0 || rating > 0) && (
                <section className={`${styles.section} ${styles.reviews}`}>
                  <h2 className={styles.h2}>সম্মানিত গ্রাহকদের প্রতিক্রিয়া</h2>
                  <p className={styles.rsub}>{storeName} থেকে কেনা গ্রাহকদের অভিজ্ঞতা</p>
                  {rating > 0 && (
                    <div className={styles.rsum}>
                      <span className={styles.big}>{toBn(rating.toFixed(1))}</span>
                      <div>
                        <span className={styles.stars}>★★★★★</span>
                        {reviewCount > 0 && <small>{toBn(reviewCount)}+ গ্রাহকের রিভিউ</small>}
                      </div>
                    </div>
                  )}
                  {reviewImages.length > 0 && (
                    <div className={styles.rgal}>
                      {reviewImages.map((review, index) =>
                        review.image ? (
                          <div key={review.id || index} className={styles.rimg}>
                            <Image src={review.image} alt="গ্রাহকের ছবি" fill sizes="140px" className="object-cover" />
                          </div>
                        ) : null,
                      )}
                    </div>
                  )}
                </section>
              )}

              {/* Why */}
              <section className={`${styles.section} ${styles.why}`}>
                <h2 className={styles.h2}>কেন {storeName} বেছে নেবেন?</h2>
                <div className={styles.ticks}>
                  {ticks.map((text) => (
                    <div key={text} className={styles.tick}>
                      <i>✓</i>
                      {text}
                    </div>
                  ))}
                </div>
              </section>

              {/* Accordions */}
              <Accordions accordions={accordions} faqList={faqList} />
            </div>

            <OrderForm phone={phone} whatsapp={whatsapp} storeName={storeName} />
          </div>

          {/* Store locations */}
          {outlets.length > 0 && (
            <section className={`${styles.section} ${styles.stores}`} id="stores">
              <div className={styles.wrap}>
                <div className={styles.eyebrow}>সরাসরি শোরুমে ভিজিট করুন</div>
                <h2 className={`${styles.h2} ${styles.u} ${styles.dm}`}>Our Store Locations</h2>
                <p className={`${styles.rsub} ${styles.dm}`}>Visit. Explore. Shop with Confidence.</p>

                <div className={styles.storeList}>
                  {outlets.map((outlet) => (
                    <article key={outlet.id} className={styles.storeCard}>
                      <div className={styles.storeImg}>
                        {outlet.image ? (
                          <Image src={outlet.image} alt={outlet.title} fill sizes="(min-width: 992px) 380px, 480px" className="object-cover" />
                        ) : (
                          <HiOutlineBuildingStorefront />
                        )}
                      </div>
                      <div className={styles.storeBody}>
                        <h3 className={styles.dm}>{outlet.title}</h3>
                        <div className={`${styles.storeMeta} ${styles.dm}`}>
                          {outlet.address && (
                            <div className={styles.storeRow}>
                              <HiOutlineMapPin size={15} />
                              {outlet.map_location_link ? (
                                <a href={outlet.map_location_link} target="_blank" rel="noopener noreferrer">
                                  {outlet.address}
                                </a>
                              ) : (
                                <span>{outlet.address}</span>
                              )}
                            </div>
                          )}
                          {outlet.phone && (
                            <div className={styles.storeRow}>
                              <HiOutlinePhone size={15} />
                              <a href={`tel:${outlet.phone}`}>{outlet.phone}</a>
                            </div>
                          )}
                          {outlet.open_close_time && (
                            <div className={styles.storeRow}>
                              <HiOutlineClock size={15} />
                              <span>Open: {outlet.open_close_time}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Footer */}
          <footer className={styles.footer}>
            <span className={`${styles.spark} ${styles.s1}`}>✦</span>
            <span className={`${styles.spark} ${styles.s2}`}>✦</span>
            <span className={`${styles.spark} ${styles.s3}`}>✦</span>
            <div className={`${styles.flogo} ${styles.dm}`}>{initials(storeName)}</div>
            <div className={`${styles.fname} ${styles.dm}`}>{storeName}</div>
            {settings?.motto && <p className={`${styles.ftag} ${styles.dm}`}>{settings.motto}</p>}

            <div className={styles.fchips}>
              <span>✓ ১০০% অরিজিনাল</span>
              <span>🚚 ক্যাশ অন ডেলিভারি</span>
              <span>↩ সহজ রিটার্ন</span>
            </div>

            <div className={styles.fgrid}>
              {phone && (
                <a className={styles.fcard} href={`tel:${phone}`}>
                  <i>
                    <HiOutlinePhone />
                  </i>
                  <span>
                    <small>হটলাইন</small>
                    <b>{toBn(phone)}</b>
                  </span>
                </a>
              )}
              {whatsapp && (
                <a className={`${styles.fcard} ${styles.fwa}`} href={whatsappUrl(whatsapp)} target="_blank" rel="noopener noreferrer">
                  <i>
                    <WhatsAppIcon size={19} color="#fff" />
                  </i>
                  <span>
                    <small>হোয়াটসঅ্যাপ</small>
                    <b>মেসেজ করুন</b>
                  </span>
                </a>
              )}
              {email && (
                <a className={`${styles.fcard} ${styles.wide}`} href={`mailto:${email}`}>
                  <i>
                    <HiOutlineEnvelope />
                  </i>
                  <span>
                    <small>ই-মেইল</small>
                    <b>{email}</b>
                  </span>
                </a>
              )}
              <Link className={`${styles.fcard} ${styles.wide}`} href="/">
                <i>
                  <HiOutlineGlobeAlt />
                </i>
                <span>
                  <small>ওয়েবসাইট</small>
                  <b>{hostOf(website) || "আরও প্রোডাক্ট দেখুন"}</b>
                </span>
              </Link>
            </div>

            {socials.length > 0 && (
              <div className={styles.social}>
                {socials.map(([label, link]) => (
                  <a key={label} href={link} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                ))}
              </div>
            )}

            <a className={styles.ftop} href="#top">
              ↑ ওপরে যান
            </a>
            <div className={styles.fline} />
            <p className={styles.fcopy}>
              © {toBn(new Date().getFullYear())} {storeName}। সর্বস্বত্ব সংরক্ষিত।
            </p>
          </footer>
        </div>

        <StickyBar />
      </OrderProvider>
    </main>
  );
}
