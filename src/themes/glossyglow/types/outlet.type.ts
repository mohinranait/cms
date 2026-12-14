export interface Outlet {
  id: number;
  image: string | null;
  image_alt?: string | null;
  title: string;
  short_description: string;
  address: string;
  phone: string;
  email?: string | null;
  open_close_time: string;
  location: string;
  map_location_link: string | null;
  status: number;
}
