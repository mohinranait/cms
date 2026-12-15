/* eslint-disable @next/next/no-img-element -- the logo may come from any host */
import Link from "next/link";
import { bool, str } from "../../fields";
import { getMenu } from "../../server/site";
import { CartIcon, ContactForm, MenuNav, NewsletterForm, SearchBox } from "../../client/site";
import { EditorHint } from "../doc";
import type { WidgetProps } from "./types";

function Logo({ s, ctx }: WidgetProps) {
  const src = str(s.image) || ctx.site.values.logo;
  return (
    <div className="w-align">
      <Link href="/" className="w-logo" aria-label={`${ctx.site.store.name} home`}>
        {src ? <img src={src} alt={ctx.site.store.name} /> : <span className="w-el w-logo-text">{ctx.site.store.name}</span>}
      </Link>
    </div>
  );
}

async function Menu({ s, ctx }: WidgetProps) {
  const ref = str(s.menu);
  const items = ref ? await getMenu(ref) : [];
  if (!items.length) return ctx.site.edit ? <EditorHint>{ref ? "This menu is empty. Add links under Menus." : "Choose a menu in the Menu settings."}</EditorHint> : null;
  return (
    <div className="w-align">
      <MenuNav items={items} direction={str(s.direction, "horizontal")} collapse={str(s.collapse, "tablet")} />
    </div>
  );
}

function Search({ s }: WidgetProps) {
  return (
    <div className="w-align">
      <SearchBox placeholder={str(s.placeholder, "Search products…")} iconOnly={str(s.style) === "icon"} />
    </div>
  );
}

function Cart({ s }: WidgetProps) {
  return (
    <div className="w-align">
      <CartIcon label={str(s.label)} showCount={bool(s.showCount, true)} showTotal={bool(s.showTotal)} />
    </div>
  );
}

function Account({ s }: WidgetProps) {
  return (
    <div className="w-align">
      <Link href="/account" className="w-icon-link" aria-label="My account">
        <span className="w-icon">
          <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        </span>
        {str(s.label) && <span className="w-icon-label">{str(s.label)}</span>}
      </Link>
    </div>
  );
}

const btnClass = (s: WidgetProps["s"]) => `w-btn w-btn-${str(s.variant, "solid")} w-btn-${str(s.size, "md")}`;

function Newsletter({ s }: WidgetProps) {
  return <NewsletterForm placeholder={str(s.placeholder, "Your email address")} buttonText={str(s.buttonText, "Subscribe")} successText={str(s.successText, "Thanks for subscribing!")} buttonClass={btnClass(s)} />;
}

function Contact({ s }: WidgetProps) {
  return <ContactForm buttonText={str(s.buttonText, "Send message")} successText={str(s.successText, "Thanks!")} buttonClass={btnClass(s)} />;
}

export const SITE_RENDERERS = { logo: Logo, menu: Menu, search: Search, cart: Cart, account: Account, newsletter: Newsletter, "contact-form": Contact };
