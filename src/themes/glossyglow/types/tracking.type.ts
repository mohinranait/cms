export interface TrackingPayload {
  event_id: string | number;
  event_name: string;
  url?: string;
  fbp?: string | null;
  fbc?: string | null;
  client_ip_address?: string;
  product_ids?: number[];
  products?: unknown[];
  [key: string]: unknown;
}

export interface PixelEventOptions {
  eventID?: string | number;
  page_url?: string;
  fn?: string;
  ph?: string;
  em?: string;
  ln?: string;
  [key: string]: unknown;
}
