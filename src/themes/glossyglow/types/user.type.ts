export interface User {
  id: number;
  name: string;
  first_name?: string;
  email: string | null;
  phone: string;
  alt_phone_no: string | null;
  image: string | null;
  birth_date: string | null;
  gender: string | null;
  address: string | null;
  city: string | null;
  country?: string | null;
}

export interface LoginResponse {
  token: string;
  data: User;
  otp_message?: string;
  message?: string;
}

export interface Country {
  name: string;
  flag: string;
  code: string;
  dial_code: string;
}

export interface ProfileFormValues {
  name: string;
  birth_date: string;
  gender: string;
  email: string;
  alt_phone_no?: string;
  address: string;
  city: string;
  profileImageFile?: File | null;
  phone?: string;
  country?: string;
}
