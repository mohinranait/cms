/* eslint-disable @next/next/no-img-element -- images come from any host (uploads, URLs) */
import type { CSSProperties, ReactNode } from "react";
import NextLink from "next/link";
import type { SettingsValues } from "@/features/theme/types";

/** Shared look for content sections; colors come from the store's AMS settings. */
export interface ContentStyle {
  /** Store primary color, for buttons */
  accent: string;
  accentText?: string;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

const HEIGHTS: Record<string, string> = {
  small: "min-h-[240px] md:min-h-[320px]",
  medium: "min-h-[320px] md:min-h-[480px]",
  large: "min-h-[420px] md:min-h-[640px]",
};

const ALIGN: Record<string, string> = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

export function ContentButton({
  text,
  link,
  style,
  variant = "solid",
}: {
  text: string;
  link: string;
  style: ContentStyle;
  variant?: "solid" | "light";
}) {
  if (!text.trim()) return null;
  const css: CSSProperties =
    variant === "solid"
      ? { backgroundColor: style.accent, color: style.accentText || "#fff" }
      : { backgroundColor: "#fff", color: "#111" };
  return (
    <NextLink
      href={link || "#"}
      className="inline-block rounded-md px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90"
      style={css}
    >
      {text}
    </NextLink>
  );
}

/** Picture with an optional mobile source. */
export function ResponsiveImage({
  image,
  mobileImage,
  alt,
  className,
}: {
  image: string;
  mobileImage?: string;
  alt: string;
  className?: string;
}) {
  if (!image && !mobileImage) return null;
  return (
    <picture>
      {mobileImage && <source media="(max-width: 767px)" srcSet={mobileImage} />}
      <img src={image || mobileImage} alt={alt} className={className} loading="lazy" />
    </picture>
  );
}

/** Text over an image; used by the image banner and each slide. */
export function BannerContent({
  settings,
  style,
  overlay = 30,
  children,
}: {
  settings: SettingsValues;
  style: ContentStyle;
  overlay?: number;
  children?: ReactNode;
}) {
  const heading = str(settings.heading);
  const text = str(settings.text);
  return (
    <div className={`relative flex w-full overflow-hidden bg-gray-200 ${HEIGHTS[str(settings.height)] ?? HEIGHTS.medium}`}>
      <ResponsiveImage
        image={str(settings.image)}
        mobileImage={str(settings.mobileImage)}
        alt={heading}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {overlay > 0 && <div className="absolute inset-0 bg-black" style={{ opacity: overlay / 100 }} />}
      <div
        className={`container relative z-10 flex flex-col justify-center gap-4 py-10 ${
          ALIGN[str(settings.align)] ?? ALIGN.center
        } ${overlay > 0 || str(settings.image) ? "text-white" : "text-gray-900"}`}
      >
        {heading && <h2 className="max-w-3xl font-title text-3xl font-semibold md:text-5xl">{heading}</h2>}
        {text && <p className="max-w-2xl whitespace-pre-line text-base md:text-lg">{text}</p>}
        <ContentButton text={str(settings.buttonText)} link={str(settings.buttonLink)} style={style} variant="light" />
        {children}
      </div>
    </div>
  );
}

export function ImageBanner({ settings, style }: { settings: SettingsValues; style: ContentStyle }) {
  return (
    <section className="my-6">
      <BannerContent settings={settings} style={style} overlay={Number(settings.overlay ?? 30)} />
    </section>
  );
}

export function ImageWithText({ settings, style }: { settings: SettingsValues; style: ContentStyle }) {
  const imageRight = settings.imagePosition === "right";
  const bg = str(settings.background);
  return (
    <section className="py-10" style={bg ? { backgroundColor: bg } : undefined}>
      <div className="container grid items-center gap-8 md:grid-cols-2">
        <div className={imageRight ? "md:order-2" : undefined}>
          {str(settings.image) ? (
            <img
              src={str(settings.image)}
              alt={str(settings.heading)}
              className="aspect-[4/3] w-full rounded-lg object-cover"
              loading="lazy"
            />
          ) : (
            <div className="aspect-[4/3] w-full rounded-lg bg-gray-200" />
          )}
        </div>
        <div className="flex flex-col items-start gap-4">
          {str(settings.heading) && (
            <h2 className="font-title text-3xl font-semibold md:text-4xl">{str(settings.heading)}</h2>
          )}
          {str(settings.text) && <p className="whitespace-pre-line text-gray-600">{str(settings.text)}</p>}
          <ContentButton text={str(settings.buttonText)} link={str(settings.buttonLink)} style={style} />
        </div>
      </div>
    </section>
  );
}

export function RichText({ settings, style }: { settings: SettingsValues; style: ContentStyle }) {
  const bg = str(settings.background);
  return (
    <section className="py-12" style={bg ? { backgroundColor: bg } : undefined}>
      <div className={`container flex flex-col gap-4 ${ALIGN[str(settings.align)] ?? ALIGN.center}`}>
        {str(settings.heading) && (
          <h2 className="max-w-3xl font-title text-3xl font-semibold md:text-4xl">{str(settings.heading)}</h2>
        )}
        {str(settings.text) && <p className="max-w-2xl whitespace-pre-line text-gray-600">{str(settings.text)}</p>}
        <ContentButton text={str(settings.buttonText)} link={str(settings.buttonLink)} style={style} />
      </div>
    </section>
  );
}
