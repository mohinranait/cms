export interface Brand {
  id: number;
  brand_name: string;
  brand_image: string | null;
  brand_image_alt?: string | null;
  description: string | null;
  /** Not sent by the API at the moment */
  title?: string;
}

/** Short brand object nested inside a product */
export interface ProductBrand {
  id: number;
  brand_name: string;
  brand_slug?: string;
  logo: string | null;
}
