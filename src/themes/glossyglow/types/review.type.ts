import type { Barcode } from "./product.type";

export interface ReviewCustomer {
  name: string;
  image: string | null;
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  images: string[];
  customer: ReviewCustomer;
  product_variant: Pick<Barcode, "color" | "size"> | null;
  likes_count: number;
  dislikes_count: number;
  is_liked: boolean;
  is_disliked: boolean;
}

export interface ReviewSummary {
  totalReview: number;
  totalRating: number;
  averageRating: number | null;
  five: number;
  four: number;
  three: number;
  two: number;
  one: number;
}
