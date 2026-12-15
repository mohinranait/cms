/* eslint-disable @next/next/no-img-element -- images come from AMS and uploads on many hosts */
import Link from "next/link";
import type { ReactNode } from "react";
import { bool, list, num, str } from "../../fields";
import type { Settings } from "../../types";
import { Slider } from "../../client/collection";
import { getStoreProfile } from "../../server/store-profile";
import type { WidgetProps } from "./types";

/** Internal links use client navigation; others are plain anchors. */
export function SmartLink({ href, newTab, className, children }: { href: string; newTab?: boolean; className?: string; children: ReactNode }) {
  if (!href) return <span className={className}>{children}</span>;
  if (href.startsWith("/") && !newTab) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined}>
      {children}
    </a>
  );
}

/** Grid, slider or marquee of items, following the widget's layout settings. */
export function Collection({ s, items, className = "" }: { s: Settings; items: ReactNode[]; className?: string }) {
  const layout = str(s.layout, "grid");
  if (items.length === 0) return null;
  if (layout === "slider") {
    return <Slider items={items} autoplay={bool(s.autoplay)} interval={num(s.interval, 4)} arrows={bool(s.arrows, true)} dots={bool(s.dots)} loop={bool(s.loop, true)} className={className} />;
  }
  if (layout === "marquee") {
    const seconds = Math.max(15, items.length * 4);
    return (
      <div className={`b-marquee ${className}`}>
        <div className="b-marquee-track" style={{ animationDuration: `${seconds}s` }}>
          {[...items, ...items].map((item, i) => (
            <div key={i} className="b-marquee-item" aria-hidden={i >= items.length || undefined}>
              {item}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={`b-grid ${className}`}>
      {items.map((item, i) => (
        <div key={i} className="b-grid-item">
          {item}
        </div>
      ))}
    </div>
  );
}

export function ButtonView({ text, href, newTab, s, className = "" }: { text: string; href: string; newTab?: boolean; s: Settings; className?: string }) {
  const cls = `w-btn w-btn-${str(s.variant, "solid")} w-btn-${str(s.size, "md")} ${className}`;
  return (
    <SmartLink href={href} newTab={newTab} className={cls}>
      {text}
    </SmartLink>
  );
}

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p"]);

function Heading({ s }: WidgetProps) {
  const tag = str(s.tag, "h2");
  const Tag = (HEADING_TAGS.has(tag) ? tag : "h2") as "h2";
  const text = str(s.text);
  const link = str(s.link);
  return (
    <Tag className="w-el w-heading-text">
      {link ? (
        <SmartLink href={link} newTab={bool(s.newTab)}>
          {text}
        </SmartLink>
      ) : (
        text
      )}
    </Tag>
  );
}

function Text({ s }: WidgetProps) {
  return <div className="w-el w-text-body">{str(s.text)}</div>;
}

function Button({ s }: WidgetProps) {
  return (
    <div className="w-align">
      <ButtonView text={str(s.text, "Button")} href={str(s.link)} newTab={bool(s.newTab)} s={s} />
    </div>
  );
}

function ImageWidget({ s, ctx }: WidgetProps) {
  const src = str(s.src);
  if (!src) return ctx.site.edit ? <div className="b-placeholder-img">Choose an image</div> : null;
  const img = <img src={src} alt={str(s.alt)} loading="lazy" className="w-img" />;
  return <div className="w-align">{str(s.link) ? <SmartLink href={str(s.link)} newTab={bool(s.newTab)}>{img}</SmartLink> : img}</div>;
}

function Spacer({ ctx }: WidgetProps) {
  return ctx.site.edit ? <div className="w-spacer-edit" /> : null;
}

function Divider() {
  return (
    <div className="w-align">
      <hr className="w-el" />
    </div>
  );
}

function embedUrl(url: string, s: Settings): { kind: "iframe" | "video"; src: string } | null {
  const yt = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,20})/.exec(url);
  const auto = bool(s.autoplay);
  if (yt) {
    const p = new URLSearchParams({ rel: "0", ...(auto ? { autoplay: "1", mute: "1" } : {}), ...(bool(s.loop) ? { loop: "1", playlist: yt[1] } : {}), ...(bool(s.controls, true) ? {} : { controls: "0" }) });
    return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${yt[1]}?${p}` };
  }
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url);
  if (vimeo) return { kind: "iframe", src: `https://player.vimeo.com/video/${vimeo[1]}?${auto ? "autoplay=1&muted=1&" : ""}${bool(s.loop) ? "loop=1" : ""}` };
  if (/^https?:\/\/\S+\.(mp4|webm|ogg)(\?\S*)?$/i.test(url)) return { kind: "video", src: url };
  return null;
}

function VideoWidget({ s, ctx }: WidgetProps) {
  const embed = embedUrl(str(s.url), s);
  if (!embed) return ctx.site.edit ? <div className="b-placeholder-img">Paste a YouTube, Vimeo or .mp4 link</div> : null;
  if (embed.kind === "iframe") {
    return <iframe className="w-el w-video" src={embed.src} title="Video" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />;
  }
  const auto = bool(s.autoplay);
  return (
    <video className="w-el w-video" src={embed.src} poster={str(s.poster) || undefined} controls={bool(s.controls, true)} autoPlay={auto} muted={auto} loop={bool(s.loop)} playsInline preload="metadata" />
  );
}

function Cards({ s }: WidgetProps) {
  const items = list(s.items).map((c, i) => {
    const body = (
      <div className="w-card">
        {str(c.image) && <img src={str(c.image)} alt="" loading="lazy" className="w-card-img" />}
        <div className="w-card-body">
          {str(c.title) && <h3 className="w-card-title">{str(c.title)}</h3>}
          {str(c.text) && <p className="w-card-text">{str(c.text)}</p>}
          {str(c.buttonText) && <span className="w-btn w-btn-link w-btn-sm">{str(c.buttonText)}</span>}
        </div>
      </div>
    );
    return str(c.link) ? (
      <SmartLink key={i} href={str(c.link)} className="w-card-link">
        {body}
      </SmartLink>
    ) : (
      <div key={i}>{body}</div>
    );
  });
  return <Collection s={s} items={items} />;
}

function Accordion({ s }: WidgetProps) {
  const items = list(s.items);
  const plus = str(s.icon) === "plus";
  return (
    <div className="w-acc">
      {items.map((item, i) => (
        <details key={i} className={`w-acc-item ${plus ? "w-acc-plus" : ""}`} open={i === 0 && bool(s.firstOpen, true)}>
          <summary className="w-acc-title">{str(item.title)}</summary>
          <div className="w-acc-body">{str(item.content)}</div>
        </details>
      ))}
    </div>
  );
}

function StoreInfo({ s, ctx }: WidgetProps) {
  const store = ctx.site.store;
  return (
    <div className="w-el w-store-info">
      {bool(s.showAddress) && <StoreDescription tenantName={store.name} />}
      {bool(s.showPhone, true) && <StoreContact kind="phone" />}
      {bool(s.showEmail, true) && <StoreContact kind="email" />}
    </div>
  );
}

async function StoreDescription({ tenantName }: { tenantName: string }) {
  const p = await getStoreProfile();
  return p.description ? <p>{p.description}</p> : <p>{tenantName}</p>;
}

async function StoreContact({ kind }: { kind: "phone" | "email" }) {
  const p = await getStoreProfile();
  const value = kind === "phone" ? p.phone : p.email;
  if (!value) return null;
  return (
    <p>
      <a href={kind === "phone" ? `tel:${value.replace(/[^\d+]/g, "")}` : `mailto:${value}`}>{value}</a>
    </p>
  );
}

export const BASIC_RENDERERS = {
  heading: Heading,
  text: Text,
  button: Button,
  image: ImageWidget,
  spacer: Spacer,
  divider: Divider,
  video: VideoWidget,
  cards: Cards,
  accordion: Accordion,
  "store-info": StoreInfo,
};
