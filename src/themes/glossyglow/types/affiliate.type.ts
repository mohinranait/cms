/** Affiliate membership of the logged in user (`affiliate/status`) */
export type AffiliateStatusValue = "approved" | "pending" | "rejected" | string;

export interface AffiliateEarnings {
  total_earned?: number;
  total_pending?: number;
  total_received?: number;
  /** balance the affiliate can spend at checkout */
  total_receivable?: number;
}

export interface AffiliateStatus {
  affiliate_status?: AffiliateStatusValue | null;
  referral_code?: string | null;
  earnings?: AffiliateEarnings | null;
}

/** Order stats of the user (`affiliate/dashboard`) */
export interface UserDashboardStats {
  total_order?: number;
  total_paid?: number;
  total_due?: number;
}

/** A product an affiliate can share (`affiliate/products`) */
export interface AffiliateProduct {
  id: number;
  product_name: string;
  image: string | null;
  slug: string;
  price: number | string;
  commission_amount_min: number | string;
  commission_amount_max: number | string;
  commission_value: number | string;
}

/** A commission row (`affiliate/commissions`) */
export interface AffiliateCommission {
  id: number;
  created_at: string;
  customer_name?: string | null;
  product_name?: string | null;
  barcode?: string | null;
  price: number;
  commission_amount: number;
  paid_amount: number;
  due_amount: number;
}

/** An approved affiliate has a referral code */
export const isApprovedAffiliate = (status?: AffiliateStatus | null) =>
  status?.affiliate_status === "approved" && !!status?.referral_code;

export const isPendingAffiliate = (status?: AffiliateStatus | null) =>
  status?.affiliate_status === "pending" && !!status?.referral_code;
