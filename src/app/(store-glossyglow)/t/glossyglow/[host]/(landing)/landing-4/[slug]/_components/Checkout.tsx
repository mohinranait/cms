"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { ApiError } from "@glossyglow/types/api.type";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePlaceAnOrderMutation } from "@glossyglow/store/api/orderAPI";
import { HiMinus, HiPlus, HiOutlineShieldCheck, HiOutlineBanknotes } from "react-icons/hi2";
import styles from "../landing.module.css";
import { maxFor, useOrder } from "./OrderContext";
import { formatTk, toBn, variantLabel } from "./utils";

type FieldName = "name" | "phone" | "address";

const normalizePhone = (value: string) => value.replace(/[^\d]/g, "").replace(/^88/, "");

export default function Checkout() {
  const [placeAnOrder] = usePlaceAnOrderMutation();
  const router = useRouter();
  const {
    product,
    options,
    hasVariants,
    cart,
    setQty,
    lines,
    totalQty,
    subtotal,
    savings,
    shipping,
    setShipping,
    charges,
    deliveryCharge,
    grandTotal,
  } = useOrder();

  const [formData, setFormData] = useState<Record<FieldName, string>>({ name: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const name = e.target.name as FieldName;
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");

    const phone = normalizePhone(formData.phone);
    const nextErrors: Partial<Record<FieldName, string>> = {};
    if (!formData.name.trim()) nextErrors.name = "নাম লিখুন";
    if (!/^01[3-9]\d{8}$/.test(phone)) nextErrors.phone = "সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন";
    if (formData.address.trim().length < 5) nextErrors.address = "সম্পূর্ণ ঠিকানা লিখুন";
    setErrors(nextErrors);

    if (!lines.length) {
      setSubmitError("অন্তত একটি শেড সিলেক্ট করুন");
      return;
    }
    if (Object.keys(nextErrors).length) return;

    const newOrder = {
      name: formData.name.trim(),
      phone,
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
      router.push(`/checkout/success/${response.sale?.id}?template=true`);
    } catch (error) {
      console.error(error);
      setSubmitError((error as ApiError)?.data?.message || "অর্ডার সম্পন্ন হয়নি, আবার চেষ্টা করুন।");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
    >
      <div className={`${styles.card} p-5 sm:p-7`}>
        <h3 className="text-lg font-semibold">বিলিং ও ডেলিভারি তথ্য</h3>
        <p className="mt-1 text-sm text-[color:var(--l4-muted)]">
          সঠিক তথ্য দিন, ডেলিভারির আগে আমরা কল করে কনফার্ম করব
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {([
            ["name", "আপনার নাম", "text", "name", "পূর্ণ নাম লিখুন", ""],
            ["phone", "মোবাইল নম্বর", "tel", "tel", "01XXXXXXXXX", ""],
            ["address", "সম্পূর্ণ ঠিকানা", "text", "street-address", "বাসা/রোড, এলাকা, থানা, জেলা", "sm:col-span-2"],
          ] as Array<[FieldName, string, string, string, string, string]>).map(([name, label, type, autoComplete, placeholder, span]) => (
            <div key={name} className={span}>
              <label htmlFor={`l4-${name}`} className="mb-1.5 block text-sm font-medium">
                {label} <span className="text-red-500">*</span>
              </label>
              <input
                id={`l4-${name}`}
                name={name}
                type={type}
                autoComplete={autoComplete}
                placeholder={placeholder}
                value={formData[name]}
                onChange={handleChange}
                className={`${styles.input} ${errors[name] ? styles.inputError : ""}`}
              />
              {errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name]}</p>}
            </div>
          ))}
        </div>

        <p className="mb-2 mt-6 text-sm font-medium">ডেলিভারি এরিয়া</p>
        <div className="grid grid-cols-2 gap-3">
          {([
            ["inside", "ঢাকার ভিতরে", "১-২ দিন"],
            ["outside", "ঢাকার বাইরে", "২-৩ দিন"],
          ] as const).map(([value, label, eta]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                shipping === value
                  ? "border-[color:var(--l4-accent)] bg-[color:var(--l4-soft)]"
                  : "border-[color:var(--l4-line)]"
              }`}
            >
              <input
                type="radio"
                name="shipping"
                value={value}
                checked={shipping === value}
                onChange={() => setShipping(value)}
                className="mt-1 accent-[color:var(--l4-accent)]"
              />
              <span className="text-sm">
                <span className="block font-semibold">{label}</span>
                <span className="text-[color:var(--l4-muted)]">
                  {formatTk(charges[value])} · {eta}
                </span>
              </span>
            </label>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-xl bg-[color:var(--l4-subtle)] p-4">
          <HiOutlineBanknotes className="shrink-0 text-2xl" />
          <div className="text-sm">
            <p className="font-semibold">ক্যাশ অন ডেলিভারি</p>
            <p className="text-[color:var(--l4-muted)]">পণ্য হাতে পেয়ে দেখে মূল্য পরিশোধ করুন</p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className={`${styles.card} ${styles.shadow} overflow-hidden`}>
          <div className="flex items-center justify-between border-b border-[color:var(--l4-line)] px-5 py-4">
            <h3 className="font-semibold">অর্ডার সামারি</h3>
            <span className="text-sm text-[color:var(--l4-muted)]">{toBn(totalQty)}টি পণ্য</span>
          </div>

          <ul className="max-h-72 divide-y divide-[color:var(--l4-line)] overflow-y-auto px-5">
            {options.map((item) => {
              const qty = cart[item.id] || 0;
              if (!qty) return null;
              return (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[color:var(--l4-subtle)]">
                    {product?.image && (
                      <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {hasVariants ? variantLabel(item) : product?.product_name}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="কমান"
                        onClick={() => setQty(item, qty - 1)}
                        className="grid h-6 w-6 place-items-center rounded border border-[color:var(--l4-line)] text-xs"
                      >
                        <HiMinus />
                      </button>
                      <span className="text-sm tabular-nums">{toBn(qty)}</span>
                      <button
                        type="button"
                        aria-label="বাড়ান"
                        disabled={qty >= maxFor(item)}
                        onClick={() => setQty(item, qty + 1)}
                        className="grid h-6 w-6 place-items-center rounded border border-[color:var(--l4-line)] text-xs disabled:opacity-30"
                      >
                        <HiPlus />
                      </button>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatTk(item.discount_selling_price * qty)}
                  </span>
                </li>
              );
            })}
            {lines.length === 0 && (
              <li className="py-6 text-center text-sm text-[color:var(--l4-muted)]">
                কোনো শেড সিলেক্ট করা হয়নি ·{" "}
                <a href="#buy-panel" className="font-semibold text-[color:var(--l4-accent)] underline">
                  সিলেক্ট করুন
                </a>
              </li>
            )}
          </ul>

          <dl className="space-y-2.5 border-t border-[color:var(--l4-line)] px-5 py-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[color:var(--l4-muted)]">সাবটোটাল</dt>
              <dd>{formatTk(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[color:var(--l4-muted)]">ডেলিভারি চার্জ</dt>
              <dd>{formatTk(deliveryCharge)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-emerald-600">
                <dt>ডিসকাউন্ট</dt>
                <dd>− {formatTk(savings)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-[color:var(--l4-line)] pt-3">
              <dt className="font-semibold">সর্বমোট</dt>
              <dd className="text-2xl font-bold">{formatTk(grandTotal)}</dd>
            </div>
          </dl>

          <div className="px-5 pb-5">
            {submitError && (
              <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600">
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className={`${styles.btn} flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-base font-semibold disabled:cursor-wait disabled:opacity-70`}
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {loading ? "অর্ডার হচ্ছে..." : `অর্ডার কনফার্ম করুন · ${formatTk(grandTotal)}`}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[color:var(--l4-muted)]">
              <HiOutlineShieldCheck className="text-sm" /> আপনার তথ্য নিরাপদে সংরক্ষিত থাকবে
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}
