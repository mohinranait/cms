/** A dynamic page or a blog from the `pages` API */
export interface Page {
  slug: string;
  type: string;
  priority?: number;
  updated_at?: string;
  title: string;
  name?: string;
  description: string;
  short_description: string;
  excerpt?: string;
  image: string | null;
  meta_keyword: string | null;
  meta_title: string | null;
  head_title: string | null;
  meta_description: string | null;
  header_script: string | null;
}
