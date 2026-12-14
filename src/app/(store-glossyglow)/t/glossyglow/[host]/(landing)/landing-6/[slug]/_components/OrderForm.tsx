"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { ApiError } from "@glossyglow/types/api.type";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { usePlaceAnOrderMutation } from "@glossyglow/store/api/orderAPI";
import styles from "../landing.module.css";
import { maxFor, useOrder } from "./OrderContext";
import WhatsAppLink, { WhatsAppIcon } from "./WhatsAppLink";
import { formatTk, toBn, variantLabel, variantThumb } from "./utils";

type FieldName = "name" | "phone" | "address";

const normalizePhone = (value: string) =>
  value
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)))
    .replace(/[^\d]/g, "")
    .replace(/^88/, "");

const validators: Record<FieldName, (v: string) => string> = {
  name: (v) => (v.trim().length >= 2 ? "" : "আপনার নাম লিখুন।"),
  phone: (v) =>
    /^01[3-9]\d{8}$/.test(normalizePhone(v)) ? "" : "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন, যেমন: 01XXXXXXXXX।",
  address: (v) => (v.trim().length >= 10 ? "" : "সম্পূর্ণ ঠিকানা লিখুন (জেলা, থানা, বাড়ি/এলাকা)।"),
};

interface OrderFormProps {
  phone?: string | null;
  whatsapp: string;
  storeName: string;
}

export default function OrderForm({ phone, whatsapp, storeName }: OrderFormProps) {
  const [placeAnOrder] = usePlaceAnOrderMutation();
  const router = useRouter();
  const {
    product,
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
    minQty,
  } = useOrder();

  const [form, setForm] = useState<Record<FieldName, string>>({ name: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const refs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name as FieldName;
    const { value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");

    const nextErrors = Object.fromEntries(
      (Object.entries(validators) as Array<[FieldName, (v: string) => string]>).map(([key, check]) => [
        key,
        check(form[key]),
      ]),
    ) as Record<FieldName, string>;
    setErrors(nextErrors);
    const firstBad = (Object.keys(validators) as FieldName[]).find((key) => nextErrors[key]);
    if (firstBad) {
      refs.current[firstBad]?.focus();
      refs.current[firstBad]?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!lines.length) {
      setSubmitError("অন্তত একটি ভ্যারিয়েন্ট সিলেক্ট করুন।");
      return;
    }

    const newOrder = {
      name: form.name.trim(),
      phone: normalizePhone(form.phone),
      address: form.address.trim(),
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
      setSubmitError(
        (error as ApiError)?.data?.message || "অর্ডার পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোয়াটসঅ্যাপে অর্ডার করুন।",
      );
      setLoading(false);
    }
  };

  const zones: Array<["inside" | "outside", string]> = [
    ["inside", "ঢাকার ভেতরে"],
    ["outside", "ঢাকার বাইরে"],
  ];

  return (
    <div className={styles.formsec} id="orderForm">
      <div className={styles.form}>
        <span className={styles.chip2}>১-স্টেপ সহজ অর্ডার</span>
        <h2 className={styles.h2}>অর্ডার করতে ফর্মটি পূরণ করুন</h2>
        <p className={styles.fsub}>পণ্য হাতে পেয়ে মূল্য পরিশোধ করার সুযোগ রয়েছে</p>

        {/* Selected variants, editable here as well */}
        {lines.length ? (
          <div className={styles.linesBox}>
            <div className={styles.linesHead}>
              <span>নির্বাচিত পণ্য ({toBn(totalQty)}টি)</span>
              {hasVariants && <a href="#variants">+ আরও যোগ করুন</a>}
            </div>
            {lines.map(({ item, qty }) => {
              const thumb = variantThumb(product, item);
              return (
                <div key={item.id} className={styles.line}>
                  <span className={styles.lthumb}>
                    {thumb && <Image src={thumb} alt="" fill sizes="44px" className="object-cover" />}
                  </span>
                  <span className={styles.linfo}>
                    <span className={styles.ltop}>
                      <span className={styles.lname}>{hasVariants ? variantLabel(item) : product?.product_name}</span>
                      {hasVariants && (
                        <button type="button" className={styles.remove} aria-label="বাদ দিন" onClick={() => setQty(item, 0)}>
                          ×
                        </button>
                      )}
                    </span>
                    <span className={styles.lbot}>
                      <span className={`${styles.stepper} ${styles.mini}`}>
                        <button
                          type="button"
                          aria-label="পরিমাণ কমান"
                          disabled={qty <= minQty}
                          onClick={() => setQty(item, qty - 1)}
                        >
                          −
                        </button>
                        <output>{toBn(qty)}</output>
                        <button
                          type="button"
                          aria-label="পরিমাণ বাড়ান"
                          disabled={qty >= maxFor(item)}
                          onClick={() => setQty(item, qty + 1)}
                        >
                          +
                        </button>
                      </span>
                      <span className={styles.lunit}>× {formatTk(item.discount_selling_price)}</span>
                      <span className={styles.lineTotal}>{formatTk(item.discount_selling_price * qty)}</span>
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className={styles.emptySel}>
            কোনো ভ্যারিয়েন্ট সিলেক্ট করা হয়নি · <a href="#variants">এখানে সিলেক্ট করুন</a>
          </p>
        )}

        <form onSubmit={onSubmit} noValidate>
          <label className={styles.label} htmlFor="l6-name">
            আপনার নাম <i>*</i>
          </label>
          <input
            ref={(el) => {
              refs.current.name = el;
            }}
            id="l6-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="উদাহরণ: মোছা. শারমিন আক্তার"
            value={form.name}
            onChange={onChange}
            className={`${styles.in} ${errors.name ? styles.bad : ""}`}
          />
          {errors.name && <div className={styles.err}>{errors.name}</div>}

          <label className={styles.label} htmlFor="l6-phone">
            মোবাইল নম্বর <i>*</i>
          </label>
          <input
            ref={(el) => {
              refs.current.phone = el;
            }}
            id="l6-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={14}
            placeholder="01XXXXXXXXX (১১ ডিজিট)"
            value={form.phone}
            onChange={onChange}
            className={`${styles.in} ${errors.phone ? styles.bad : ""}`}
          />
          {errors.phone && <div className={styles.err}>{errors.phone}</div>}

          <label className={styles.label} htmlFor="l6-address">
            সম্পূর্ণ ঠিকানা <i>*</i>
          </label>
          <textarea
            ref={(el) => {
              refs.current.address = el;
            }}
            id="l6-address"
            name="address"
            autoComplete="street-address"
            placeholder="জেলা, থানা, বাড়ি নম্বর বা এলাকার নাম লিখুন..."
            value={form.address}
            onChange={onChange}
            className={`${styles.in} ${errors.address ? styles.bad : ""}`}
          />
          {errors.address && <div className={styles.err}>{errors.address}</div>}

          <span className={styles.label}>
            ডেলিভারি এলাকা নির্বাচন করুন <i>*</i>
          </span>
          <div className={styles.zones} role="radiogroup">
            {zones.map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={shipping === value}
                className={`${styles.zone} ${shipping === value ? styles.sel : ""}`}
                onClick={() => setShipping(value)}
              >
                <span className={styles.radio} />
                <span>
                  <b>{label}</b>
                  <small>চার্জ: {formatTk(charges[value])}</small>
                </span>
              </button>
            ))}
          </div>

          <div className={styles.paybox}>
            <b>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--pink)" }} aria-hidden="true">
                <rect x="2" y="6" width="20" height="12" rx="2" />
                <circle cx="12" cy="12" r="2.5" />
              </svg>
              পেমেন্ট পদ্ধতি: ক্যাশ অন ডেলিভারি
            </b>
            <span>পণ্য হাতে পেয়ে চেক করে ডেলিভারি ম্যানকে টাকা পরিশোধ করবেন।</span>
          </div>

          <div className={styles.sum} aria-live="polite">
            <div>
              <span>পণ্যের দাম:{totalQty > 1 && ` (${toBn(totalQty)}টি)`}</span>
              <span>{formatTk(subtotal)}</span>
            </div>
            {savings > 0 && (
              <div className={styles.saveRow}>
                <span>আপনার সাশ্রয়:</span>
                <span>− {formatTk(savings)}</span>
              </div>
            )}
            <div>
              <span>ডেলিভারি চার্জ:</span>
              <span>{formatTk(deliveryCharge)}</span>
            </div>
            <div className={styles.tot}>
              <span>সর্বমোট মূল্য:</span>
              <b>{formatTk(grandTotal)}</b>
            </div>
          </div>

          {submitError && (
            <p role="alert" className={styles.submitErr}>
              {submitError}
            </p>
          )}

          <button className={`${styles.submit}`} type="submit" disabled={loading}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="currentColor" />
              <path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="var(--pink)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {loading ? "অর্ডার পাঠানো হচ্ছে..." : "অর্ডার করুন (ক্যাশ অন ডেলিভারি)"}
          </button>
        </form>

        <div className={styles.alt}>
          <WhatsAppLink number={whatsapp} storeName={storeName} className={styles.dm}>
            <WhatsAppIcon size={20} />
            Order On WhatsApp
          </WhatsAppLink>
          {phone && (
            <a href={`tel:${phone}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
              </svg>
              কল করে অর্ডার করুন
            </a>
          )}
        </div>
        <p className={styles.secure}>🔒 আপনার তথ্য শুধু অর্ডার ডেলিভারির কাজে ব্যবহৃত হবে।</p>
      </div>
    </div>
  );
}
