"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { ApiError } from "@glossyglow/types/api.type";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePlaceAnOrderMutation } from "@glossyglow/store/api/orderAPI";
import {
  HiXMark,
  HiOutlineTruck,
  HiOutlineBanknotes,
  HiOutlineLockClosed,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";
import styles from "../landing.module.css";
import { useOrder } from "./OrderContext";
import ShadePicker from "./ShadePicker";
import { formatTk, swatchStyle, toBn, variantLabel } from "./utils";

const DRAFT_KEY = "landing3-checkout-draft";

type FieldName = "name" | "phone" | "address";

const normalizePhone = (value: string) => value.replace(/[^\d]/g, "").replace(/^88/, "");

const validators: Record<FieldName, (v: string) => string> = {
  name: (v) => (v.trim().length >= 2 ? "" : "আপনার নাম লিখুন"),
  phone: (v) =>
    /^01[3-9]\d{8}$/.test(normalizePhone(v)) ? "" : "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01XXXXXXXXX)",
  address: (v) => (v.trim().length >= 8 ? "" : "বাসা/রোড, এলাকা, থানা ও জেলা লিখুন"),
};

export default function Checkout() {
  const [placeAnOrder] = usePlaceAnOrderMutation();
  const router = useRouter();
  const {
    product,
    options,
    hasVariants,
    lines,
    totalQty,
    subtotal,
    savings,
    setQty,
    shipping,
    setShipping,
    charges,
    deliveryCharge,
    grandTotal,
  } = useOrder();

  const [formData, setFormData] = useState<Record<FieldName, string>>({ name: "", phone: "", address: "" });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const fieldRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  // Restore an unsent draft so a refresh doesn't lose what the customer typed
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (saved) setFormData((prev) => ({ ...prev, ...saved }));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const errors = Object.fromEntries(
    (Object.entries(validators) as Array<[FieldName, (v: string) => string]>).map(([key, fn]) => [
      key,
      fn(formData[key]),
    ]),
  ) as Record<FieldName, string>;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name as FieldName;
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setTouched((prev) => ({ ...prev, [e.target.name as FieldName]: true }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");
    setTouched({ name: true, phone: true, address: true });

    if (!lines.length) {
      setSubmitError("অন্তত একটি শেড সিলেক্ট করুন");
      return;
    }
    const firstInvalid = (Object.keys(validators) as FieldName[]).find((key) => errors[key]);
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    const newOrder = {
      name: formData.name.trim(),
      phone: normalizePhone(formData.phone),
      address: formData.address.trim(),
      order_items: lines.map(({ item, qty }) => ({
        barcode_id: item.id,
        price: item.discount_selling_price,
        quantity: qty,
      })),
      payment_type: "COD",
      delivery_type: shipping === "inside" ? "inside dhaka" : "outside dhaka",
      delivery_charge: deliveryCharge,
      subtotal,
      grand_total: grandTotal,
    };

    try {
      setLoading(true);
      const response = await placeAnOrder({ newOrder, isGuestCheckout: true }).unwrap();
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      router.push(`/checkout/success/${response.sale?.id}?template=true`);
    } catch (error) {
      console.error(error);
      setSubmitError((error as ApiError)?.data?.message || "অর্ডার সম্পন্ন হয়নি, আবার চেষ্টা করুন।");
      setLoading(false);
    }
  };

  const fields: Array<{
    name: FieldName;
    label: string;
    type?: string;
    textarea?: boolean;
    autoComplete: string;
    inputMode?: "tel";
  }> = [
    { name: "name", label: "আপনার নাম", type: "text", autoComplete: "name" },
    { name: "phone", label: "মোবাইল নম্বর", type: "tel", autoComplete: "tel", inputMode: "tel" },
    { name: "address", label: "সম্পূর্ণ ঠিকানা (বাসা, এলাকা, থানা, জেলা)", textarea: true, autoComplete: "street-address" },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
    >
      <div className="space-y-5">
        {/* Shades */}
        <div className={`${styles.card} p-5 sm:p-7`}>
          <Step n="১" title={hasVariants ? "শেড ও পরিমাণ" : "পরিমাণ"} hint={hasVariants ? "একাধিক শেড সিলেক্ট করা যাবে" : null} />
          <div className="mt-5">
            <ShadePicker />
          </div>
        </div>

        {/* Address */}
        <div className={`${styles.card} p-5 sm:p-7`}>
          <Step n="২" title="ডেলিভারি তথ্য" />
          <div className="mt-5 space-y-3">
            {fields.map(({ name, label, textarea, ...rest }) => {
              const showError = touched[name] && errors[name];
              return (
                <div key={name}>
                  <div className={`${styles.field} ${showError ? styles.fieldError : ""}`}>
                    {textarea ? (
                      <textarea
                        id={`l3-${name}`}
                        ref={(el) => {
                          fieldRefs.current[name] = el;
                        }}
                        name={name}
                        value={formData[name]}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder=" "
                        rows={2}
                        aria-invalid={Boolean(showError)}
                        aria-describedby={showError ? `l3-${name}-error` : undefined}
                        {...rest}
                      />
                    ) : (
                      <input
                        id={`l3-${name}`}
                        ref={(el) => {
                          fieldRefs.current[name] = el;
                        }}
                        name={name}
                        value={formData[name]}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder=" "
                        aria-invalid={Boolean(showError)}
                        aria-describedby={showError ? `l3-${name}-error` : undefined}
                        {...rest}
                      />
                    )}
                    <label htmlFor={`l3-${name}`}>{label}</label>
                  </div>
                  {showError && (
                    <p id={`l3-${name}-error`} className="mt-1.5 flex items-center gap-1 text-sm text-red-500">
                      <HiOutlineExclamationCircle className="shrink-0" /> {errors[name]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mb-3 mt-6 text-sm font-bold">ডেলিভারি এরিয়া</p>
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[color:var(--l3-bg)] p-1" role="radiogroup">
            {([
              ["inside", "ঢাকার ভিতরে"],
              ["outside", "ঢাকার বাইরে"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={shipping === value}
                onClick={() => setShipping(value)}
                className={`${styles.focusRing} rounded-xl px-3 py-2.5 text-center transition ${
                  shipping === value ? "bg-[color:var(--l3-card)] shadow-sm" : "text-[color:var(--l3-muted)]"
                }`}
              >
                <span className="block text-sm font-bold">{label}</span>
                <span className="text-xs">{formatTk(charges[value])}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className={`${styles.card} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-[color:var(--l3-line)] px-5 py-4 sm:px-7">
            <h3 className="text-lg font-extrabold">অর্ডার সামারি</h3>
            <span className="rounded-full bg-[color:var(--l3-soft)] px-3 py-1 text-xs font-bold text-[color:var(--l3-primary)]">
              {toBn(totalQty)}টি পণ্য
            </span>
          </div>

          <ul className="max-h-64 space-y-3 overflow-y-auto px-5 py-4 sm:px-7">
            {lines.length === 0 && (
              <li className="rounded-2xl border-2 border-dashed border-[color:var(--l3-line)] p-5 text-center text-sm text-[color:var(--l3-muted)]">
                কোনো শেড সিলেক্ট করা হয়নি
              </li>
            )}
            {lines.map(({ item, qty }) => (
              <li key={item.id} className="flex items-center gap-3">
                <span
                  className="h-9 w-9 shrink-0 rounded-full ring-1 ring-black/10"
                  style={hasVariants ? swatchStyle(item.color, options.indexOf(item)) : { background: "var(--l3-tint)" }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">
                    {hasVariants ? variantLabel(item) : product?.product_name}
                  </p>
                  <p className="text-xs text-[color:var(--l3-muted)]">
                    {toBn(qty)} × {formatTk(item.discount_selling_price)}
                  </p>
                </div>
                <span className="text-sm font-bold">{formatTk(item.discount_selling_price * qty)}</span>
                <button
                  type="button"
                  aria-label="বাদ দিন"
                  onClick={() => setQty(item, 0)}
                  className={`${styles.focusRing} grid h-7 w-7 place-items-center rounded-full text-[color:var(--l3-muted)] hover:bg-[color:var(--l3-bg)] hover:text-[color:var(--l3-ink)]`}
                >
                  <HiXMark />
                </button>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-[color:var(--l3-line)] px-5 py-4 text-sm sm:px-7">
            <Row label="সাবটোটাল" value={formatTk(subtotal)} />
            <Row label="ডেলিভারি চার্জ" value={formatTk(deliveryCharge)} />
            {savings > 0 && <Row label="আপনার সাশ্রয়" value={`− ${formatTk(savings)}`} accent />}
          </div>

          <div className="bg-[color:var(--l3-dark)] px-5 py-5 text-[color:var(--l3-on-dark)] sm:px-7">
            <div className="flex items-end justify-between" aria-live="polite">
              <span className="text-sm opacity-70">সর্বমোট (ক্যাশ অন ডেলিভারি)</span>
              <span className="text-3xl font-extrabold">{formatTk(grandTotal)}</span>
            </div>

            {submitError && (
              <p role="alert" className="mt-4 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`${styles.btn} mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-lg font-extrabold disabled:cursor-wait disabled:opacity-80`}
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  অর্ডার হচ্ছে...
                </>
              ) : (
                <>অর্ডার কনফার্ম করুন</>
              )}
            </button>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] opacity-70">
              <span className="flex flex-col items-center gap-1">
                <HiOutlineBanknotes className="text-lg" /> পরে পেমেন্ট
              </span>
              <span className="flex flex-col items-center gap-1">
                <HiOutlineTruck className="text-lg" /> হোম ডেলিভারি
              </span>
              <span className="flex flex-col items-center gap-1">
                <HiOutlineLockClosed className="text-lg" /> নিরাপদ তথ্য
              </span>
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}

function Step({ n, title, hint }: { n: string; title: string; hint?: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`${styles.gradientCard} grid h-9 w-9 place-items-center rounded-xl text-sm font-extrabold`}>{n}</span>
      <div>
        <h3 className="text-lg font-extrabold leading-tight">{title}</h3>
        {hint && <p className="text-xs text-[color:var(--l3-muted)]">{hint}</p>}
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-[color:var(--l3-muted)]">{label}</span>
      <span className={`font-bold ${accent ? "text-emerald-600" : ""}`}>{value}</span>
    </div>
  );
}
