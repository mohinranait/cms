export interface Banner {
  id: number;
  title: string;
  title_2: string | null;
  url: string;
  image: string;
  image_alt?: string | null;
  show_on_hero: number;
  offer_text: string | null;
}
