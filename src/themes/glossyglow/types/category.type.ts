import type { Brand } from "./brand.type";
import type { Product } from "./product.type";

export interface Category {
  id: number;
  parent_id: number | null;
  slug: string;
  mega_menu_url_one: string | null;
  mega_menu_url_two: string | null;
  category_name: string;
  description: string | null;
  icon: string | null;
  image: string | null;
  image_alt?: string | null;
  mega_menu_image_one: string | null;
  mega_menu_image_two: string | null;
  parent_name: string | null;
  parent_slug: string | null;
  child_categories: Category[];
  brands?: Brand[];
  meta_keyword: string | null;
  meta_title: string | null;
  head_title: string | null;
  meta_description: string | null;
  header_script: string | null;
  priority?: number;
  updated_at?: string;
}

/** Short category object nested inside a product */
export interface ProductCategory {
  id: number;
  slug: string;
  category_name: string;
  icon: string | null;
}

export interface AttributeCategory {
  id: number;
  name: string;
}

/** A row of `homepage-category` */
export interface HomeCategory {
  id?: number;
  category: ProductCategory;
  products: Product[];
  images: string[];
  video_file: string | null;
  video_link: string | null;
  tab_view: number;
}
