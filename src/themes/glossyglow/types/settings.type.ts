export interface PageLink {
  name: string;
  path: string;
}

export interface AgreementLink {
  link_type: string;
  link: string;
}

export interface SiteColors {
  primary: string;
  primary_text: string;
  tertiary: string;
  tertiary_text: string;
  secondary: string;
  secondary_text: string;
  default_text: string;
}

export interface SiteSeo {
  meta_title: string | null;
  meta_description: string | null;
  meta_keyword: string | null;
  meta_image: string | null;
}

export interface SitePopup {
  popup_image: string;
  popup_url: string | null;
  show_website_popup: number;
}

export interface Settings {
  name: string;
  email: string[];
  phone: string[];
  motto: string;
  offer_massage: string;
  short_description: string;
  trade_licence_no: string;
  guest_checkout: number;
  otp_verify_checkout: number;
  address: string;
  addresses: string[];
  cart_auto_open: number;
  product_search_placeholders: string[];
  logo: string;
  favicon: string;
  footer_logo: string;
  agreement_text: string;
  agreement_links: AgreementLink[];
  footer_page: PageLink[];
  header_page: PageLink[];
  help_page: PageLink[];
  colors: SiteColors;
  seo: SiteSeo;
  cookies: {
    cookies_agreement_text: string | null;
    show_cookies_agreement: number;
  };
  popup: SitePopup | null;
  custom_script: {
    header_custom_script: string | null;
    footer_custom_script: string | null;
  };
  facebook_link: string;
  linkedin_link: string;
  twitter_link: string;
  youtube_link: string;
  whatsapp_link: string;
  instagram_link: string;
  tiktok_link: string;
  pinterest_link: string;
  google_map_link: string;
  fb_pixel_id: string | null;
  test_event_code: string | null;
  ms_clarity_id: string | null;
  google_adsense_verification: string | null;
  /** glossyglow: script loaded by the Selfeb widget */
  selfeb_script_url?: string | null;
  google_site_verification: string | null;
  fb_access_token: string | null;
  fb_domain_verification: string | null;
  gtm_id: string | null;
  ga_api_secret_4: string | null;
  gmt_server_domain: string | null;
  ga_measurement_id_4: string | null;
  sale_processing_tracking: number;
  store_incomplete_order: number;
  is_delivery_charge_required: number;
  delivery_region: string;
  inside_dhaka_delivery_charges: number;
  outside_dhaka_delivery_charges: number;
  sub_dhaka_delivery_charges: number;
  global_delivery_charges: number;
  free_delivery_charges_limit: number;
  free_delivery_charges_qty_limit: number;
  is_delivery_charge_required_for_inside: number;
  is_delivery_charge_required_for_outside: number;
  is_delivery_charge_required_for_sub_region: number;
  home_review_banner: string | null;
  review_video_file: string | null;
  review_video_link: string | null;
  website_link: string;
  terms_and_condition_link: string;
  android_app_link: string | null;
  ios_app_link: string | null;
  all_product_banner: string | null;
  flash_sale_banner: string | null;
  slider_bg_image: string | null;
  profile_banner_image: string | null;
  category_banner_image: string | null;
  product_details_banner_image: string | null;
  slider_section: number;
  slider_bottom_section: number;
  appointment_section: number;
  discount_product_section: number;
  discount_circular: number;
  category_section: number;
  best_selling_section: number;
  banner_section: number;
  newsletter_section: number;
  shop_section: number;
  review_section: number;
  brand_section: number;
  video_section: number;
  featured_products_section: number;
  featured_category_section: number;
  outlet_address_section: number;
  gallery_section: number;
  footer_branding_section: number;
  show_stock_status_on_ecommerce: number;
  allow_stock_out_product_add_to_cart: number;
  enable_affiliate_marketing: number;
  affiliate_setting_active: boolean;
  addons: {
    buy_x_get_y: number;
    combo_discount: number;
    price_break_discount: number;
    order_value_gift: number;
    order_value_discount: number;
    enable_affiliate_marketing: number;
  }
}

/** Settings as used in UI code: empty until (or if) the API responds */
export type PartialSettings = Partial<Settings>;
