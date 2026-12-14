export interface PaymentMethod {
  status: number;
  key: string;
  icon: string;
  title: string;
}

export type PaymentMethods = Record<string, PaymentMethod>;

export type PaymentOption =
  | "no_payment"
  | "total_payment"
  | "delivery_charge_payment";
