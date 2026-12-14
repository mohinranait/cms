"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { IconType } from "react-icons";
import type { ApiError } from "@glossyglow/types/api.type";
import type { Barcode, ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePlaceAnOrderMutation } from "@glossyglow/store/api/orderAPI";
import {
  HiOutlineUser,
  HiOutlinePhone,
  HiOutlineMapPin,
  HiMinus,
  HiPlus,
  HiCheck,
  HiOutlineShieldCheck,
  HiOutlineBanknotes,
} from "react-icons/hi2";
import styles from "../landing.module.css";
import { formatTk, getVariants, toBn } from "./utils";

const MAX_QTY = 10;

type FieldName = "name" | "phone" | "address";

export default function LandingCheckout({
  product,
  settings,
}: {
  product: ProductDetails;
  settings: Partial<Settings>;
}) {
  const [placeAnOrder] = usePlaceAnOrderMutation();
  const router = useRouter();

  const variants = getVariants(product);
  const options = variants.length ? variants : product?.barcodes || [];

  const firstAvailable =
    options.find((item) => item.stock_qty > 0) || options[0] || null;

  const [selectedId, setSelectedId] = useState<number | null>(firstAvailable?.id || null);
  const [quantity, setQuantity] = useState(1);
  const [shipping, setShipping] = useState<"inside" | "outside">("inside");
  const [formData, setFormData] = useState<Record<FieldName, string>>({
    name: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  const selected = options.find((item) => item.id === selectedId);
  const unitPrice = selected?.discount_selling_price || 0;
  const maxQty = Math.min(
    MAX_QTY,
    (selected?.stock_qty ?? 0) > 0 ? (selected?.stock_qty ?? MAX_QTY) : MAX_QTY,
  );

  const insideCharge = Number(settings?.inside_dhaka_delivery_charges) || 0;
  const outsideCharge = Number(settings?.outside_dhaka_delivery_charges) || 0;
  const deliveryCharge = shipping === "inside" ? insideCharge : outsideCharge;

  const subtotal = unitPrice * quantity;
  const savings = Math.max(
    0,
    ((selected?.selling_price || 0) - unitPrice) * quantity,
  );
  const grandTotal = subtotal + deliveryCharge;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const name = e.target.name as FieldName;
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const selectVariant = (item: Barcode) => {
    setSelectedId(item.id);
    if (item.stock_qty > 0 && quantity > item.stock_qty) {
      setQuantity(Math.min(MAX_QTY, item.stock_qty));
    }
  };

  const validate = () => {
    const next: Partial<Record<FieldName, string>> = {};
    const phone = formData.phone.replace(/[^\d]/g, "").replace(/^88/, "");
    if (!formData.name.trim()) next.name = "আপনার নাম লিখুন";
    if (!/^01[3-9]\d{8}$/.test(phone))
      next.phone = "সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন";
    if (formData.address.trim().length < 5)
      next.address = "সম্পূর্ণ ঠিকানা লিখুন";
    setErrors(next);
    return { ok: Object.keys(next).length === 0, phone };
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");

    const { ok, phone } = validate();
    if (!ok) return;

    if (!selected || subtotal <= 0) {
      setSubmitError("পণ্য সিলেক্ট করুন");
      return;
    }

    const newOrder = {
      name: formData.name.trim(),
      phone,
      address: formData.address.trim(),
      order_items: [
        {
          barcode_id: selected.id,
          price: unitPrice,
          quantity,
        },
      ],
      payment_type: "COD",
      delivery_type: shipping === "inside" ? "inside dhaka" : "outside dhaka",
      delivery_charge: deliveryCharge,
      subtotal,
      grand_total: grandTotal,
    };

    try {
      setLoading(true);
      const response = await placeAnOrder({
        newOrder,
        isGuestCheckout: true,
      }).unwrap();
      router.push(`/checkout/success/${response.sale?.id}?template=true`);
    } catch (error) {
      console.error(error);
      setSubmitError(
        (error as ApiError)?.data?.message || "অর্ডার সম্পন্ন হয়নি, আবার চেষ্টা করুন।",
      );
      setLoading(false);
    }
  };

  const inputWrap =
    "flex items-center gap-3 rounded-2xl border bg-white px-4 transition focus-within:border-[color:var(--lp-primary)] focus-within:ring-4 focus-within:ring-[color:var(--lp-tint)]";

  const fields: Array<{
    name: FieldName;
    label: string;
    placeholder: string;
    icon: IconType;
    type: string;
    autoComplete: string;
    inputMode?: "numeric";
  }> = [
    {
      name: "name",
      label: "আপনার নাম",
      placeholder: "সম্পূর্ণ নাম লিখুন",
      icon: HiOutlineUser,
      type: "text",
      autoComplete: "name",
    },
    {
      name: "phone",
      label: "মোবাইল নম্বর",
      placeholder: "01XXXXXXXXX",
      icon: HiOutlinePhone,
      type: "tel",
      autoComplete: "tel",
      inputMode: "numeric",
    },
    {
      name: "address",
      label: "সম্পূর্ণ ঠিকানা",
      placeholder: "বাসা/রোড, এলাকা, থানা, জেলা",
      icon: HiOutlineMapPin,
      type: "text",
      autoComplete: "street-address",
    },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-8"
    >
      {/* Customer details */}
      <div className="rounded-[2rem] bg-white p-5 shadow-[0_20px_60px_-30px_rgba(80,10,50,0.25)] ring-1 ring-black/5 sm:p-8">
        <StepTitle step="১" title="ডেলিভারি তথ্য দিন" />

        <div className="mt-5 grid gap-4">
          {fields.map(({ icon: Icon, label, name, ...rest }) => (
            <div key={name}>
              <label
                htmlFor={`lp-${name}`}
                className="mb-1.5 block text-sm font-medium"
              >
                {label} <span className="text-[color:var(--lp-primary)]">*</span>
              </label>
              <div
                className={`${inputWrap} ${
                  errors[name] ? "border-red-400" : "border-[color:var(--lp-line)]"
                }`}
              >
                <Icon className="shrink-0 text-xl text-[color:var(--lp-muted)]" />
                <input
                  id={`lp-${name}`}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  className="w-full bg-transparent py-3.5 text-base outline-none placeholder:text-slate-400"
                  {...rest}
                />
              </div>
              {errors[name] && (
                <p className="mt-1.5 text-sm text-red-500">{errors[name]}</p>
              )}
            </div>
          ))}
        </div>

        {variants.length > 0 && (
          <div className="mt-8">
            <StepTitle step="২" title="শেড / ভ্যারিয়েন্ট বাছাই করুন" />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {variants.map((item) => {
                const isActive = item.id === selectedId;
                const outOfStock = !(item.stock_qty > 0);
                return (
                  <button
                    type="button"
                    key={item.id}
                    disabled={outOfStock}
                    onClick={() => selectVariant(item)}
                    className={`relative rounded-2xl border-2 px-3 py-3 text-left transition ${
                      isActive
                        ? "border-[color:var(--lp-primary)] bg-[color:var(--lp-soft)]"
                        : "border-[color:var(--lp-line)] bg-white hover:border-[color:var(--lp-primary)]"
                    } ${outOfStock ? "cursor-not-allowed opacity-45" : ""}`}
                  >
                    {isActive && (
                      <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-[color:var(--lp-primary)] text-xs text-white">
                        <HiCheck />
                      </span>
                    )}
                    <span className="block pr-5 text-sm font-semibold leading-snug">
                      {[item.color, item.size].filter(Boolean).join(" · ")}
                    </span>
                    <span className="mt-1 block text-xs text-[color:var(--lp-muted)]">
                      {outOfStock
                        ? "স্টক শেষ"
                        : item.stock_qty <= 3
                          ? `মাত্র ${toBn(item.stock_qty)}টি বাকি`
                          : formatTk(item.discount_selling_price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8">
          <StepTitle
            step={variants.length > 0 ? "৩" : "২"}
            title="ডেলিভারি এরিয়া"
          />
          <div className="mt-4 grid grid-cols-2 gap-3">
            {([
              ["inside", "ঢাকার ভিতরে", insideCharge],
              ["outside", "ঢাকার বাইরে", outsideCharge],
            ] as const).map(([value, label, charge]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 transition ${
                  shipping === value
                    ? "border-[color:var(--lp-primary)] bg-[color:var(--lp-soft)]"
                    : "border-[color:var(--lp-line)] bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="shipping"
                  value={value}
                  checked={shipping === value}
                  onChange={() => setShipping(value)}
                  className="h-4 w-4 accent-[color:var(--lp-primary)]"
                />
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="text-xs text-[color:var(--lp-muted)]">
                    {formatTk(charge)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Order summary */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_-30px_rgba(80,10,50,0.25)] ring-1 ring-black/5">
          <div className="bg-[color:var(--lp-dark)] px-6 py-4 text-white">
            <h3 className="text-lg font-semibold">আপনার অর্ডার</h3>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[color:var(--lp-soft)] ring-1 ring-black/5">
                {product?.image && (
                  <Image
                    src={product.image}
                    alt={product?.product_name || ""}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold leading-snug">
                  {product?.product_name}
                </p>
                {selected && (selected.color || selected.size) && (
                  <p className="mt-1 text-xs text-[color:var(--lp-muted)]">
                    {[selected.color, selected.size].filter(Boolean).join(" · ")}
                  </p>
                )}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="flex items-center rounded-full border border-[color:var(--lp-line)]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-[color:var(--lp-soft)]"
                    >
                      <HiMinus />
                    </button>
                    <span className="w-7 text-center text-sm font-semibold">
                      {toBn(quantity)}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-[color:var(--lp-soft)]"
                    >
                      <HiPlus />
                    </button>
                  </div>
                  <span className="font-semibold">{formatTk(subtotal)}</span>
                </div>
              </div>
            </div>

            <dl className="mt-6 space-y-3 border-t border-dashed border-[color:var(--lp-line)] pt-5 text-sm">
              <Row label="সাবটোটাল" value={formatTk(subtotal)} />
              <Row label="ডেলিভারি চার্জ" value={formatTk(deliveryCharge)} />
              {savings > 0 && (
                <Row
                  label="আপনি সাশ্রয় করছেন"
                  value={`− ${formatTk(savings)}`}
                  highlight
                />
              )}
            </dl>

            <div className="mt-4 flex items-end justify-between rounded-2xl bg-[color:var(--lp-soft)] px-4 py-3">
              <span className="font-medium">সর্বমোট</span>
              <span className="text-2xl font-bold text-[color:var(--lp-primary)]">
                {formatTk(grandTotal)}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[color:var(--lp-line)] px-4 py-3">
              <HiOutlineBanknotes className="shrink-0 text-2xl text-[color:var(--lp-primary)]" />
              <div className="text-sm">
                <p className="font-semibold">ক্যাশ অন ডেলিভারি</p>
                <p className="text-[color:var(--lp-muted)]">
                  পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন
                </p>
              </div>
            </div>

            {submitError && (
              <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`${styles.cta} mt-5 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-lg font-semibold disabled:cursor-wait disabled:opacity-80`}
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  অর্ডার হচ্ছে...
                </>
              ) : (
                <>অর্ডার কনফার্ম করুন · {formatTk(grandTotal)}</>
              )}
            </button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[color:var(--lp-muted)]">
              <HiOutlineShieldCheck className="text-base" />
              আপনার তথ্য সম্পূর্ণ সুরক্ষিত
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

function StepTitle({ step, title }: { step: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[color:var(--lp-tint)] text-sm font-bold text-[color:var(--lp-primary)]">
        {step}
      </span>
      <h3 className="text-lg font-semibold">{title}</h3>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between">
      <dt className="text-[color:var(--lp-muted)]">{label}</dt>
      <dd
        className={`font-medium ${
          highlight ? "text-emerald-600" : "text-[color:var(--lp-ink)]"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
