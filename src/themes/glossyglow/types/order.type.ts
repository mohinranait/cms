import type { Barcode, Product } from "./product.type";
import type { PaymentMethod, PaymentOption } from "./payment.type";

export interface OrderCustomer {
  id?: number;
  name: string;
  mobile: string;
  email: string | null;
  address?: string | null;
  country?: string | null;
}

export interface OrderShipping {
  name: string;
  phone: string;
  address: string;
  alt_address?: string | null;
  delivery_charge: number;
}

export interface Sale {
  id: number;
  invoice_no: string;
  status: string;
  sub_total: number;
  discount_amount: number;
  total_amount: number;
  due_amount: number;
  paid_amount: number;
  payment_type: string;
  sale_date: string;
  invoice_url: string;
  customer: OrderCustomer;
  shipping: OrderShipping;
}

export interface SaleProduct {
  id?: number;
  qty: number;
  return_qty?: number;
  final_qty?: number;
  price: number;
  total_price?: number;
  batch_number?: string | null;
  barcode: Barcode;
  product: Product;
}

/** Response of `order/show/{id}` and `sale/details/{id}` */
export interface SaleStatusStep {
  created_at: string;
  courier_name?: string | null;
}

/** Timeline of the order: status name -> when it happened */
export type SaleStatus = Record<string, SaleStatusStep | undefined>;

export interface OrderDetailsResponse {
  sale: Sale;
  saleProducts: SaleProduct[];
  saleStatus?: SaleStatus;
  status?: boolean;
  message?: string;
}

/** Response of the local `/api/order-summary-show/{id}` route */
export interface OrderSummary {
  id: number;
  invoice_no: string;
  status: string;
  sub_total: number;
  total_amount: number;
  due_amount: number;
  paid_amount: number;
  ordered_items: SaleProduct[];
  shipping: Pick<OrderShipping, "delivery_charge">;
  customer: OrderCustomer;
  sale_date: string;
  invoice_url: string;
}

export interface OrderItemPayload {
  product_id?: number;
  barcode_id: number | null;
  quantity: number;
  price: number;
  promotion_type?: string;
  promotion_id?: number;
  combo_selections?: Array<{
    included_product_id: number;
    barcode_id: number | null;
  }>;
}

export interface NewOrder {
  order_items: OrderItemPayload[];
  payment_method?: PaymentMethod | null;
  paymentOption?: PaymentOption | null;
  payment_type?: string;
  delivery_charge?: number | null;
  subtotal?: number;
  [key: string]: unknown;
}

export interface ShippingFormValues {
  name: string;
  address: string;
  phone: string;
  city: string;
  email: string;
  note?: string;
}
