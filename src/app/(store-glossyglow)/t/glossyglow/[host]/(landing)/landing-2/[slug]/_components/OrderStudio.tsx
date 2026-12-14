"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { ApiError } from "@glossyglow/types/api.type";
import type { Barcode, ProductDetails } from "@glossyglow/types/product.type";
import type { Settings } from "@glossyglow/types/settings.type";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePlaceAnOrderMutation } from "@glossyglow/store/api/orderAPI";
import { HiMinus, HiPlus, HiXMark, HiCheck, HiArrowRight } from "react-icons/hi2";
import styles from "../landing.module.css";
import { formatTk, getVariants, shadeColor, toBn, variantLabel } from "./utils";

const MAX_PER_ITEM = 10;

type FieldName = "name" | "phone" | "address";

const maxFor = (item?: Barcode | null) =>
  (item?.stock_qty ?? 0) > 0 ? Math.min(MAX_PER_ITEM, item!.stock_qty) : MAX_PER_ITEM;

export default function OrderStudio({
  product,
  settings,
}: {
  product: ProductDetails;
  settings: Partial<Settings>;
}) {
  const [placeAnOrder] = usePlaceAnOrderMutation();
  const router = useRouter();

  const variants = getVariants(product);
  const hasVariants = variants.length > 0;
  const options = hasVariants ? variants : product?.barcodes?.slice(0, 1) || [];

  // { [barcodeId]: quantity } - every entry with quantity > 0 is ordered
  const [cart, setCart] = useState<Record<number, number>>(() => {
    const first = options.find((item) => item.stock_qty > 0) || options[0];
    return first ? { [first.id]: 1 } : {};
  });
  const [bumped, setBumped] = useState<number | null>(null);
  const [shipping, setShipping] = useState<"inside" | "outside">("inside");
  const [formData, setFormData] = useState<Record<FieldName, string>>({
    name: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  const setQty = (item: Barcode, qty: number) => {
    const next = Math.max(0, Math.min(maxFor(item), qty));
    setCart((prev) => {
      const copy = { ...prev };
      if (next === 0) delete copy[item.id];
      else copy[item.id] = next;
      return copy;
    });
    setBumped(item.id);
    setSubmitError("");
  };

  const lines = options
    .filter((item) => cart[item.id] > 0)
    .map((item) => ({ item, qty: cart[item.id] }));

  const totalQty = lines.reduce((sum, { qty }) => sum + qty, 0);
  const subtotal = lines.reduce(
    (sum, { item, qty }) => sum + item.discount_selling_price * qty,
    0,
  );
  const savings = lines.reduce(
    (sum, { item, qty }) =>
      sum + Math.max(0, (item.selling_price || 0) - item.discount_selling_price) * qty,
    0,
  );

  const insideCharge = Number(settings?.inside_dhaka_delivery_charges) || 0;
  const outsideCharge = Number(settings?.outside_dhaka_delivery_charges) || 0;
  const deliveryCharge = shipping === "inside" ? insideCharge : outsideCharge;
  const grandTotal = subtotal + deliveryCharge;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const name = e.target.name as FieldName;
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");

    const phone = formData.phone.replace(/[^\d]/g, "").replace(/^88/, "");
    const nextErrors: Partial<Record<FieldName, string>> = {};
    if (!formData.name.trim()) nextErrors.name = "আপনার নাম লিখুন";
    if (!/^01[3-9]\d{8}$/.test(phone))
      nextErrors.phone = "সঠিক ১১ ডিজিটের মোবাইল নম্বর লিখুন";
    if (formData.address.trim().length < 5)
      nextErrors.address = "সম্পূর্ণ ঠিকানা লিখুন";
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

  const inputClass = (name: FieldName) =>
    `w-full border-0 border-b bg-transparent px-0 py-3 text-base outline-none transition placeholder:text-[color:var(--l2-muted)] focus:border-[color:var(--l2-primary)] focus:ring-0 ${
      errors[name] ? "border-red-500" : "border-[color:var(--l2-line)]"
    }`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14"
    >
      <div className="min-w-0">
        {/* Step 1: shades */}
        <StepHeader
          number="০১"
          title={hasVariants ? "শেড বেছে নিন" : "পরিমাণ ঠিক করুন"}
          note={
            hasVariants
              ? "একাধিক শেড একসাথে নিতে পারবেন, প্রতিটির পরিমাণ আলাদা করে দিন"
              : null
          }
        />

        <ul className="mt-6 border-t border-[color:var(--l2-ink)]">
          {options.map((item, index) => {
            const qty = cart[item.id] || 0;
            const outOfStock = !(item.stock_qty > 0);
            const active = qty > 0;
            return (
              <li
                key={item.id}
                className={`flex items-center gap-4 border-b border-[color:var(--l2-line)] px-2 py-4 transition sm:px-4 ${
                  active ? "bg-[color:var(--l2-soft)]" : ""
                } ${outOfStock ? "opacity-45" : ""}`}
              >
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => setQty(item, active ? 0 : 1)}
                  aria-label={active ? "Remove" : "Select"}
                  className="relative h-11 w-11 shrink-0 rounded-full ring-1 ring-black/10 transition hover:scale-105 disabled:cursor-not-allowed"
                  style={{
                    background: hasVariants
                      ? `radial-gradient(circle at 30% 30%, rgba(255,255,255,.55), transparent 45%), ${shadeColor(item.color, index)}`
                      : undefined,
                  }}
                >
                  {!hasVariants && product?.image && (
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      sizes="44px"
                      className="rounded-full object-cover"
                    />
                  )}
                  {active && (
                    <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[color:var(--l2-dark)] text-[11px] text-[color:var(--l2-on-dark)]">
                      <HiCheck />
                    </span>
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {hasVariants ? variantLabel(item) : product?.product_name}
                  </p>
                  <p className="mt-0.5 text-sm text-[color:var(--l2-muted)]">
                    {formatTk(item.discount_selling_price)}
                    {item.selling_price > item.discount_selling_price && (
                      <span className="ml-2 line-through opacity-70">
                        {formatTk(item.selling_price)}
                      </span>
                    )}
                    {outOfStock ? (
                      <span className="ml-2 font-medium text-red-500">স্টক শেষ</span>
                    ) : item.stock_qty <= 3 ? (
                      <span className="ml-2 font-medium text-[color:var(--l2-primary)]">
                        মাত্র {toBn(item.stock_qty)}টি
                      </span>
                    ) : null}
                  </p>
                </div>

                {outOfStock ? null : active ? (
                  <div className="flex shrink-0 items-center rounded-full bg-[color:var(--l2-paper)] ring-1 ring-[color:var(--l2-line)]">
                    <button
                      type="button"
                      aria-label="Decrease"
                      onClick={() => setQty(item, qty - 1)}
                      className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-[color:var(--l2-soft)]"
                    >
                      <HiMinus />
                    </button>
                    <span
                      key={`${item.id}-${qty}`}
                      className={`${bumped === item.id ? styles.bump : ""} w-6 text-center font-semibold tabular-nums`}
                    >
                      {toBn(qty)}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase"
                      disabled={qty >= maxFor(item)}
                      onClick={() => setQty(item, qty + 1)}
                      className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-[color:var(--l2-soft)] disabled:opacity-30"
                    >
                      <HiPlus />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQty(item, 1)}
                    className="shrink-0 rounded-full border border-[color:var(--l2-ink)] px-4 py-2 text-sm font-semibold transition hover:bg-[color:var(--l2-ink)] hover:text-white"
                  >
                    + যোগ করুন
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {/* Step 2: customer details */}
        <div className="mt-12">
          <StepHeader number="০২" title="ডেলিভারি তথ্য" />
          <div className="mt-4 grid gap-2">
            {([
              ["name", "আপনার নাম *", "text", "name"],
              ["phone", "মোবাইল নম্বর *  (01XXXXXXXXX)", "tel", "tel"],
              ["address", "সম্পূর্ণ ঠিকানা *  (বাসা, এলাকা, থানা, জেলা)", "text", "street-address"],
            ] as Array<[FieldName, string, string, string]>).map(([name, placeholder, type, autoComplete]) => (
              <div key={name}>
                <input
                  name={name}
                  type={type}
                  autoComplete={autoComplete}
                  inputMode={name === "phone" ? "numeric" : undefined}
                  aria-label={placeholder}
                  placeholder={placeholder}
                  value={formData[name]}
                  onChange={handleChange}
                  className={inputClass(name)}
                />
                {errors[name] && (
                  <p className="mt-1 text-sm text-red-500">{errors[name]}</p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {([
              ["inside", "ঢাকার ভিতরে", insideCharge],
              ["outside", "ঢাকার বাইরে", outsideCharge],
            ] as const).map(([value, label, charge]) => (
              <button
                type="button"
                key={value}
                onClick={() => setShipping(value)}
                className={`rounded-2xl border px-4 py-3 text-left transition ${
                  shipping === value
                    ? "border-[color:var(--l2-ink)] bg-[color:var(--l2-dark)] text-[color:var(--l2-on-dark)]"
                    : "border-[color:var(--l2-line)] bg-[color:var(--l2-paper)]"
                }`}
              >
                <span className="block text-sm font-semibold">{label}</span>
                <span className="text-xs opacity-70">ডেলিভারি {formatTk(charge)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary */}
      <aside className="min-w-0 lg:sticky lg:top-8 lg:self-start">
        <div className="rounded-[1.75rem] bg-[color:var(--l2-dark)] p-6 text-[color:var(--l2-on-dark)] sm:p-8">
          <div className="flex items-baseline justify-between">
            <h3 className={`${styles.serif} text-2xl`}>অর্ডার সামারি</h3>
            <span className="text-sm opacity-60">
              {toBn(lines.length)}টি শেড · {toBn(totalQty)}টি পণ্য
            </span>
          </div>

          <ul className="mt-6 space-y-3">
            {lines.length === 0 && (
              <li className="rounded-xl border border-dashed border-white/20 px-4 py-6 text-center text-sm opacity-70">
                এখনো কোনো শেড সিলেক্ট করা হয়নি
              </li>
            )}
            {lines.map(({ item, qty }) => (
              <li key={item.id} className="flex items-center gap-3">
                <span
                  className="h-7 w-7 shrink-0 rounded-full ring-2 ring-white/20"
                  style={{
                    background: shadeColor(
                      item.color,
                      options.findIndex((o) => o.id === item.id),
                    ),
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {hasVariants ? variantLabel(item) : product?.product_name}
                  </p>
                  <p className="text-xs opacity-60">
                    {toBn(qty)} × {formatTk(item.discount_selling_price)}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  {formatTk(item.discount_selling_price * qty)}
                </span>
                <button
                  type="button"
                  aria-label="Remove"
                  onClick={() => setQty(item, 0)}
                  className="grid h-7 w-7 place-items-center rounded-full opacity-50 transition hover:bg-white/10 hover:opacity-100"
                >
                  <HiXMark />
                </button>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="opacity-70">সাবটোটাল</dt>
              <dd>{formatTk(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="opacity-70">ডেলিভারি</dt>
              <dd>{formatTk(deliveryCharge)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-emerald-300">
                <dt>আপনার সাশ্রয়</dt>
                <dd>− {formatTk(savings)}</dd>
              </div>
            )}
          </dl>

          <div className="mt-5 flex items-end justify-between border-t border-white/15 pt-5">
            <span className="opacity-70">সর্বমোট</span>
            <span className={`${styles.serif} text-4xl`}>{formatTk(grandTotal)}</span>
          </div>

          {submitError && (
            <p className="mt-5 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`${styles.btnPrimary} mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-lg font-semibold disabled:cursor-wait disabled:opacity-80`}
          >
            {loading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                অর্ডার হচ্ছে...
              </>
            ) : (
              <>
                অর্ডার কনফার্ম করুন <HiArrowRight />
              </>
            )}
          </button>
          <p className="mt-4 text-center text-xs opacity-60">
            ক্যাশ অন ডেলিভারি · পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন
          </p>
        </div>
      </aside>
    </form>
  );
}

function StepHeader({
  number,
  title,
  note,
}: {
  number: string;
  title: string;
  note?: string | null;
}) {
  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span className="text-sm font-bold text-[color:var(--l2-primary)]">{number}</span>
        <h3 className={`${styles.serif} text-2xl sm:text-3xl`}>{title}</h3>
      </div>
      {note && <p className="mt-2 text-sm text-[color:var(--l2-muted)]">{note}</p>}
    </div>
  );
}
