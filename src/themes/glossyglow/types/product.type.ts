import type { PaginatedResponse } from "./api.type";
import type { ProductBrand } from "./brand.type";
import type { DiscountCoupon } from "./cart.type";
import type { AttributeCategory, ProductCategory } from "./category.type";

/** A sellable variant (color + size) of a product */
export interface Barcode {
  id: number;
  barcode: string;
  selling_price: number;
  wholesale_price: number;
  discount_type: string;
  discount_value: number;
  discount_selling_price: number;
  stock_qty: number;
  size: string;
  color: string;
  sorting_index: number;
  batch_number: string | null;
  price_break_discounts?: PriceBreakDiscount[];
}

export interface ProductPhoto {
  image: string;
  thumbnail_image: string;
  video_link: string | null;
  color_name: string | null;
  color_code: string | null;
  is_default: number;
  alt?: string | null;
  image_alt?: string | null;
}

export interface ProductUnit {
  id: number;
  name: string;
}

export interface PriceBreakDiscount {
  min_qty: number | string;
  max_qty: number | string | null;
  discount_value: number | string;
  discount_type: "fixed" | "percentage";
}

export interface FreeProductVariant extends Barcode {
  stock_qty: number;
}

/** A free product of a `buy_x_get_y` promotion */
export interface FreeProduct {
  id: number;
  slug: string;
  product_name: string;
  image: string | null;
  selling_price: number;
  get_qty: number | string;
  is_variant?: boolean | number;
  /** free products are offered in groups; each group has its own get_qty */
  group?: number | string;
  variants: FreeProductVariant[];
  barcodes: FreeProductVariant[];
  freeQuantity?: number;
}

/** A product that qualifies for a `buy_x_get_y` promotion */
export interface BuyXGetYBuyProduct {
  id: number;
  slug: string;
  product_name: string;
  image: string | null;
}

export interface BuyXGetY {
  id: number;
  promotion_name: string;
  buy_qty: number | string;
  get_products: FreeProduct[];
  buy_products?: BuyXGetYBuyProduct[];
}

export interface ProductFaq {
  id?: number;
  question: string;
  answer: string;
}

export interface Product {
  id: number;
  product_name: string;
  slug: string;
  sku: string | null;
  old_price: number;
  new_price: number;
  wholesale_price: number;
  minimum_wholesale_quantity: number;
  discount_percentage: number;
  alert_quantity: number;
  image: string | null;
  hover_image?: string | null;
  image_alt?: string | null;
  photos: ProductPhoto[];
  status: number;
  unit: ProductUnit;
  category: ProductCategory | null;
  sub_category?: ProductCategory | null;
  child_category?: ProductCategory | null;
  attribute_category?: AttributeCategory | null;
  brand: ProductBrand | null;
  barcodes: Barcode[];
  buy_x_get_y: BuyXGetY | null;
  price_break_discounts: PriceBreakDiscount[];
  combo_products?: ComboProduct[];
  average_rating: number | string | null;
  reviews_count: number | null;
  stock_qty: number;
  total_sale_qty: number;
  total_rating: number;
  total_question_answer: number;
  in_wishlist: boolean;
  created_at: string;
  is_free_delivery: number;
  is_global: number;
  product_type: string;
  batch_number: string | null;
  measurement_video: string | null;
  short_video_link: string | null;
  review_video_iframe?: string | null;
  short_descriptio?: string | null;
  /** Misspelled by the card component; the API does not send it at the moment */
  averate_rating?: number | string | null;
}

export interface SizeChart {
  image: string;
}

export interface IncludedProduct {
  image: string;
  name?: string;
}

export interface ComboProduct {
  id: number;
  included_product_id: number;
  combo_qty: number;
  price?: number;
  /** variants the customer has to choose from; empty when the item has no variant */
  available_barcodes?: Barcode[];
  product: Pick<Product, "slug" | "image" | "product_name">;
}

/** Extra fields returned only by `products/{slug}` */
export interface ProductDetails extends Product {
  product_description: string | null;
  specification: string | null;
  product_short_description: string | null;
  delivery_return: string | null;
  disclaimer: string | null;
  faqs: ProductFaq[];
  size_chart: SizeChart | null;
  details: string | null;
  warranty: string | null;
  video_link: string | null;
  review_video: string | null;
  review_video_link?: string | null;
  vat_group: string | null;
  coupons: DiscountCoupon[];
  includedProducts: IncludedProduct[];
  flashSale: FlashSale | null;
  product_review_sses: Array<{ id?: number; image?: string | null; [key: string]: unknown }>;
  meta_keyword: string | null;
  meta_keywords?: string | null;
  meta_title: string | null;
  head_title: string | null;
  meta_description: string | null;
  header_script: string | null;
}

export interface FlashSale {
  id?: number;
  title: string;
  banner_image?: string | null;
  expire_time: string;
  flash_sale_note?: string | null;
}

export interface FlashSaleResponse extends PaginatedResponse<Product> {
  flashSale: FlashSale;
}

export interface FeaturedProductInfo {
  id?: number;
  name: string;
  image: string | null;
}

export interface FeaturedProductResponse extends PaginatedResponse<Product> {
  featuredProduct: FeaturedProductInfo;
}

/** Values of `search-summary`, the options of the product filter */
export interface FilterOptions {
  brands: Array<{
    id: number;
    brand_name: string;
    brand_image: string | null;
    description: string | null;
  }>;
  min_price: number;
  max_price: number;
  sizes: Array<{ name: string }>;
  colors: Array<{ name: string; code: string }>;
}
