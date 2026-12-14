"use client";
/* eslint-disable react-hooks/exhaustive-deps */

import type { ShippingFormValues } from "@glossyglow/types/order.type";
import type { PaymentMethod, PaymentOption } from "@glossyglow/types/payment.type";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";

import {
  getAutoSelectedPaymentOption,
  getCheckoutSummary,
  getOrderValueDiscountEligibleTotal,
  getDefaultFormValues,
  getFreeDelivery,
  getOrderFormattedCartItems,
} from "@glossyglow/lib/checkout";

//components
import CartCard from "@glossyglow/components/cards/CartCard";
import CustomRadio from "@glossyglow/components/elements/CustomRadio";
import CouponModal from "@glossyglow/components/modals/CouponModal";
import RequireAuth from "@glossyglow/components/hoks/RequireAuth";
import * as pixel from "@glossyglow/lib/fpixel";

//Icons
import { FiPlus } from "react-icons/fi";
import { AiOutlinePlus } from "react-icons/ai";
import { FaTruckFast } from "react-icons/fa6";

import { useGetPaymentMethodsQuery } from "@glossyglow/store/api/paymentMethodsAPI";
import { siteConfig } from "@glossyglow/config/site";
import useOrderPlace from "@glossyglow/hooks/useOrderPlace";
import ShippingForm from "./ShippingForm";
import { useMediaQuery } from "@glossyglow/hooks/useMediaQuery";
import { toast } from "react-toastify";
import { cn } from "@glossyglow/utils";
import { useAddToTrackingMutation } from "@glossyglow/store/api/serverSideTrackingAPI";
import { generateUniqueId } from "@glossyglow/utils/get-unique";
import { Cookies } from "@glossyglow/utils/cookies";
import DeliveryIcon from "@public/assets/icons/customIcon/DeliveryIcon";
import { getGTMFormattedCartItems } from "@glossyglow/lib/gtm-data-formatter";
import { sendGTMEvent } from "@next/third-parties/google";
import { usePlaceIncompleteOrderMutation } from "@glossyglow/store/api/orderAPI";
import { pushFbEvent } from "@glossyglow/lib/fb-datalayer";
import { useGetAffiliateStatusQuery } from "@glossyglow/store/api/affiliate";
import { HiOutlineBanknotes } from "react-icons/hi2";
import { setLoginModalOpen } from "@glossyglow/store/slices/authSlice";
import { useGetOrderValueDiscountsQuery } from "@glossyglow/store/api/order-value-discounts";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";


const CheckoutCompo = () => {
  const dispatch = useAppDispatch();
  // Dynamic delivery charges
  const { settings, translations, isFbPixelInitialized } = useAppSelector(
    (state) => state.common,
  );

  // console.log(settings);
  const deliveryAreas = [
    {
      key: `inside dhaka`,
      title: `Inside ${settings?.delivery_region || "Dhaka"}`,
      charges: settings?.inside_dhaka_delivery_charges,
      icon: <FaTruckFast className="w-6 h-6" />,
    },
    // {
    // 	key: "sub dhaka",
    // 	title: `Sub ${settings?.delivery_region || "Dhaka"}`,
    // 	charges: settings?.sub_dhaka_delivery_charges,
    // },
    {
      key: "outside dhaka",
      title: `Outside ${settings?.delivery_region || "Dhaka"}`,
      charges: settings?.outside_dhaka_delivery_charges,
      icon: <DeliveryIcon className="w-6 h-6" />,
    },
  ];

  const [deliveryArea, setDeliveryArea] = useState(deliveryAreas[1]); // default delivery area removed
  const [isDeliveryChargeRequired, setIsDeliveryChargeRequired] =
    useState(false);
  const [activePaymentMethods, setActivePaymentMethods] = useState<PaymentMethod[] | null>(null);
  const [selectedPayMethod, setSelectedPayMethod] = useState<PaymentMethod | null>(null);
  const [selectedPaymentOption, setSelectedPaymentOption] = useState<PaymentOption | null>(null);
  const [orderCollapsed, setOrderCollapsed] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isTermChecked, setIsTermChecked] = useState(false);
  const [payWithAffiliate, setPayWithAffiliate] = useState(0);
  const { cart, discountCoupon, affiliateReferralCode } = useAppSelector(
    (state) => state.cart,
  );
  const { user, isLoading } = useAppSelector((state) => state.auth);
  const { handleOrderPlace } = useOrderPlace(); //custom hook for separating order place business logics
  const isMobile = useMediaQuery("(max-width: 768px)"); // checking for mobile

  const { data: paymentMethodsData } = useGetPaymentMethodsQuery();
  const [placeIncompleteOrder] = usePlaceIncompleteOrderMutation();

  const promotions = usePromotionFlags();
  // only a logged in affiliate has a balance to spend
  const { data: statusData, isLoading: statusLoading } =
    useGetAffiliateStatusQuery(undefined, {
      skip: !user || !promotions.affiliate,
    });
  const affiliateStatus = promotions.affiliate ? statusData?.data : null;

  const isApprovedAffiliate =
    affiliateStatus?.affiliate_status === "approved" &&
    !!affiliateStatus?.referral_code;

  const affiliateBalance =
    Number(affiliateStatus?.earnings?.total_receivable) || 0;

  // order value discount tiers (only while the promotion is on)
  const { data: orderValueDiscountsData } = useGetOrderValueDiscountsQuery(
    undefined,
    { skip: !promotions.orderValueDiscount },
  );
  const orderValueDiscounts = useMemo(
    () =>
      promotions.orderValueDiscount ? orderValueDiscountsData?.data || [] : [],
    [promotions.orderValueDiscount, orderValueDiscountsData],
  );
  // Sorted ascending (lowest tier first) — used to render the offers list in a natural order
  const sortedOrderValueDiscounts = useMemo(
    () =>
      Array.isArray(orderValueDiscounts)
        ? [...orderValueDiscounts].sort(
            (a, b) =>
              parseFloat(String(a.min_order_value)) -
              parseFloat(String(b.min_order_value)),
          )
        : [],
    [orderValueDiscounts],
  );

  const paymentMethods = useMemo(
    () => paymentMethodsData?.data || {},
    [paymentMethodsData],
  );

  //slicing cart items based on orderCollapsed
  const cartItems = orderCollapsed ? cart : cart.slice(0, 3);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ShippingFormValues>({
    defaultValues: getDefaultFormValues(),
  });
  //----watch values----
  const phoneValue = watch("phone");
  const nameValue = watch("name");
  const addressValue = watch("address");
  const cityValue = watch("city");

  useEffect(() => {
    reset();
  }, [user, reset]);
  const freeDelivery = getFreeDelivery(cart);
  // every amount of the checkout comes from one tested function
  const {
    total,
    couponDiscount: discountedPrice,
    orderValueDiscount,
    totalWithDiscount,
    deliveryCharge,
    grandTotal,
    maxAffiliateUsable,
    affiliatePaid,
    payable: grandTotalWithAffiliate,
  } = getCheckoutSummary({
    cart,
    discountCoupon,
    orderValueDiscounts,
    freeDeliveryAmountLimit: settings?.free_delivery_charges_limit,
    freeDeliveryQtyLimit: settings?.free_delivery_charges_qty_limit,
    deliveryAreaCharge: deliveryArea?.charges,
    flags: promotions,
    affiliateBalance,
    payWithAffiliate,
  });

  //Handling delivery area and delivery charge Required
  const updateDeliveryChargeRequirement = (areaKey?: string) => {
    switch (areaKey) {
      case "inside dhaka":
        setIsDeliveryChargeRequired(
          !!settings?.is_delivery_charge_required_for_inside,
        );
        break;
      case "sub dhaka":
        setIsDeliveryChargeRequired(
          !!settings?.is_delivery_charge_required_for_sub_region,
        );
        break;
      case "outside dhaka":
        setIsDeliveryChargeRequired(
          !!settings?.is_delivery_charge_required_for_outside,
        );
        break;
      default:
        setIsDeliveryChargeRequired(false);
    }
  };

  useEffect(() => {
    updateDeliveryChargeRequirement(deliveryArea?.key);
  }, [deliveryArea?.key, settings]);

  const handleDeliveryAreaChange = (area: typeof deliveryArea) => {
    setDeliveryArea(area);
    updateDeliveryChargeRequirement(area?.key);

    //auto select payment option
    const autoSelectedPaymentOption =
      getAutoSelectedPaymentOption(activePaymentMethods);
    if (autoSelectedPaymentOption)
      setSelectedPaymentOption(autoSelectedPaymentOption);
  };

  //auto select payment method
  useEffect(() => {
    if (Object.keys(paymentMethods).length > 0) {
      let activePayments = Object.values(paymentMethods).filter(
        (payMethod) => payMethod?.status === 1,
      );

      if (activePayments?.length > 1 && activePayments[0].key === "COD") {
        setSelectedPayMethod(activePayments[1]);
      } else {
        setSelectedPayMethod(activePayments[0]);
      }
      setActivePaymentMethods(activePayments);
    }
  }, [paymentMethods]);

  const isCodPayEnabled =
    (activePaymentMethods?.length ?? 0) > 0 &&
    activePaymentMethods?.find((payMethod) => payMethod?.key === "COD")
      ?.status === 1;

  const paymentOptions: Array<{ key: PaymentOption; title: string; value: number | undefined }> = ([
    isCodPayEnabled &&
    (!isDeliveryChargeRequired ||
      activePaymentMethods?.length == 1 ||
      payWithAffiliate)
      ? {
          key: "no_payment" as const,
          title: `Cash on delivery`,
          value: grandTotalWithAffiliate,
        }
      : null,
    (activePaymentMethods?.length ?? 0) > 1 &&
    isDeliveryChargeRequired &&
    isCodPayEnabled &&
    !payWithAffiliate
      ? {
          key: "delivery_charge_payment" as const,
          title: `Pay delivery charge only`,
          value: deliveryArea.charges,
        }
      : null,
    (activePaymentMethods?.length === 1 &&
      activePaymentMethods[0].key === "COD") ||
    activePaymentMethods?.length === 0 ||
    grandTotalWithAffiliate === 0
      ? null
      : {
          key: "total_payment" as const,
          title: `Pay total amount`,
          value: grandTotalWithAffiliate,
        },
  ] as Array<{ key: PaymentOption; title: string; value: number | undefined } | null>).filter(
    (option): option is { key: PaymentOption; title: string; value: number | undefined } =>
      option !== null,
  );

  // logs for debugging
  // console.log(deliveryArea, "deliveryArea");
  // console.log(paymentOptions, "paymentOptions");
  // console.log(activePaymentMethods, "activePaymentMethods");

  // Auto select payment option
  useEffect(() => {
    const autoSelectedPaymentOption =
      getAutoSelectedPaymentOption(activePaymentMethods);
    if (autoSelectedPaymentOption)
      setSelectedPaymentOption(autoSelectedPaymentOption);
  }, [activePaymentMethods]);

  useEffect(() => {
    let incompleteId = localStorage.getItem("incomplete_unique_id");
    if (!incompleteId) {
      const newId = generateUniqueId();
      localStorage.setItem("incomplete_unique_id", newId);
    }
  }, []);

  // The affiliate amount never goes above the balance or the order total
  useEffect(() => {
    if (payWithAffiliate > maxAffiliateUsable) {
      setPayWithAffiliate(maxAffiliateUsable);
    }
  }, [payWithAffiliate, maxAffiliateUsable]);

  const isDisabled = !!(!cart?.length || settings?.agreement_links?.length
    ? !isTermChecked
    : false);

  const handleCheckoutSubmit = async (data: ShippingFormValues) => {
    let phone = data?.phone;
    // console.log(user);
    if (!user && !settings?.guest_checkout) {
      dispatch(setLoginModalOpen(phone));
      return;
    }

    const incompleteId = localStorage.getItem("incomplete_unique_id");

    if (!deliveryArea) {
      document.getElementById("deliveryAreaError")?.classList.remove("hidden");
      toast.error("Please select delivery area");
      return;
    }
    if (activePaymentMethods?.length === 0) {
      toast.error(
        "Checkout is not available now, please contact us for more info",
      );
      return;
    }
    if (!selectedPaymentOption) {
      document.getElementById("paymentOptionError")?.classList.remove("hidden");
      toast.error("Please select payment option");
      return;
    }

    let alt_phone: string | null | undefined = data?.phone;
    let fullAddress = data.address + ", " + data.city;

    //for authorized u
    if (!settings?.guest_checkout) {
      alt_phone =
        siteConfig.phone.countryCode + user?.phone || user?.alt_phone_no;
    }
    const newOrder = {
      name: data.name,
      alt_name: data.name,
      phone: phone,
      alt_phone: alt_phone,
      address: fullAddress,
      alt_address: fullAddress,
      order_items: getOrderFormattedCartItems(cart),
      payment_method: selectedPayMethod,
      delivery_type: deliveryCharge ? deliveryArea.key : "free delivery",
      delivery_charge: deliveryCharge,
      coupon: discountCoupon?.code || null,
      coupon_discount: discountedPrice,
      order_value_discount: orderValueDiscount,
      subtotal: total,
      after_discount: totalWithDiscount,
      grand_total: grandTotal,
      paymentOption: selectedPaymentOption,
      note: data?.note || "",
      fbp: Cookies.get("_fbp"), // Get Facebook Pixel cookie,
      fbc: Cookies.get("_fbc"), // Get Facebook Click ID cookie
      incomplete_unique_id: incompleteId,
      affiliate_referral_code:
        (promotions.affiliate && affiliateReferralCode) || null, // ✅ NEW
      pay_with_affiliate: affiliatePaid, // ✅ NEW
    };
    // console.log(newOrder);
    handleOrderPlace(newOrder);

    localStorage.removeItem("incomplete_unique_id"); // remove incomplete unique id
  };

  const [AddToConversionAPI] = useAddToTrackingMutation();
  const flag = useRef(true);
  const flag2 = useRef(true);

  // Facebook Pixel Initiate Checkout Event
  useEffect(() => {
    if (cart.length === 0) return;

    const eventID = generateUniqueId();
    // Check if product ID exists to avoid errors
    if (isFbPixelInitialized && flag.current) {
      pixel.event(
        "InitiateCheckout",
        pixel.getInitiateCheckoutPixelData(cart, total),
        {
          eventID: eventID,
        },
      );
      flag.current = false;
    }

    //For conversion API
    if (pixel.isServerTrackingEnabled(settings) && flag2.current) {
      AddToConversionAPI({
        event_id: eventID,
        event_name: "InitiateCheckout",
        products: pixel.contentItems(cart),
        fbp: Cookies.get("_fbp"), // Get Facebook Pixel cookie,
        fbc: Cookies.get("_fbc"), // Get Facebook Click ID cookie
      });
      flag2.current = false;
    }
  }, [cart, total, isFbPixelInitialized, settings, AddToConversionAPI]);

  // Google Tag Manager
  const gtmFlag = useRef(true);
  useEffect(() => {
    if (cart.length === 0) return;
    const eventID = generateUniqueId();
    const formattedItems = getGTMFormattedCartItems(cart);
    const payload = {
      event: "begin_checkout",
      event_id: eventID,
      ecommerce: {
        currency: "BDT", // Change to your store's currency
        value: total, // Total value of the added item(s)
        fbp: Cookies.get("_fbp"), // Get Facebook Pixel cookie,
        fbc: Cookies.get("_fbc"), // Get Facebook Click ID cookie
        items: formattedItems,
      },
    };

    if (settings?.gtm_id && gtmFlag.current) {
      sendGTMEvent({ ecommerce: null, facebook: null }); // reset
      sendGTMEvent(payload);
      pushFbEvent("InitiateCheckout", {
        eventId: eventID,
        items: formattedItems,
        currency: "BDT",
        value: total,
      });
      gtmFlag.current = false;
      console.log("gtm begin_checkout occurred");
    }
  }, [cart, total, settings]);

  //------------------ checkout on valid phone handler----------------
  const handleIncompleteOrder = async (data: ShippingFormValues) => {
    const incompleteId = localStorage.getItem("incomplete_unique_id");
    let phone = data?.phone;
    let alt_phone: string | null | undefined = data?.phone;
    let fullAddress = data?.address + ", " + data?.city;
    const newOrder = {
      name: data?.name,
      alt_name: data?.name,
      phone: phone,
      alt_phone: alt_phone,
      address: fullAddress,
      alt_address: fullAddress,
      order_items: getOrderFormattedCartItems(cart),
      payment_method: selectedPayMethod,
      delivery_type: deliveryCharge ? deliveryArea.key : "free delivery",
      delivery_charge: deliveryCharge,
      coupon: discountCoupon?.code || null,
      coupon_discount: discountedPrice,
      order_value_discount: orderValueDiscount,
      subtotal: total,
      after_discount: totalWithDiscount,
      grand_total: grandTotal,
      paymentOption: selectedPaymentOption,
      incomplete_unique_id: incompleteId,
      // note: "",
    };

    try {
      await placeIncompleteOrder(newOrder).unwrap();
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    localStorage.setItem("name", nameValue);
    localStorage.setItem("address", addressValue);
    localStorage.setItem("phone", phoneValue);
    localStorage.setItem("city", cityValue);
    const phonePattern = siteConfig.phone.pattern;
    if (phoneValue && phonePattern.test(phoneValue)) {
      const formValues = watch();

      handleIncompleteOrder(formValues);
    }
  }, [phoneValue, nameValue, addressValue, cityValue, watch]);

  return (
    <section className="container pb-8">
      <div className="breadcrumb breadcrumb-2 py-5">
        <div className="">
          <div>
            <Link
              href={`/`}
              className="text-base text-slate-600 hover:text-secondary"
            >
              {translations["home"] || "Home"}
            </Link>
            <Link
              href={`/checkout`}
              className="text-base text-slate-600 hover:text-secondary"
            >
              {translations["checkout"] || "Checkout"}
            </Link>
          </div>
        </div>
      </div>
      {/* Shipping Address are for mobile  */}
      {isMobile && (
        <ShippingForm
          handleSubmit={handleSubmit}
          errors={errors}
          register={register}
          isLoading={isLoading}
          handleCheckoutSubmit={handleCheckoutSubmit}
          user={user}
          translations={translations}
        />
      )}
      <div className="grid lg:grid-cols-2 mb-8 gap-14">
        <div
          id="checkout-left"
          className="border border-slate-200 grid grid-cols-1"
        >
          {/* Delivery Options  */}
          {!freeDelivery && (
            <div className="lg:order-2 px-3 lg:px-9 py-4">
              <h4 className="text-slate-700 font-bold">
                {translations["select-delivery-area"] || "Select Delivery Area"}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3">
                {deliveryAreas.map((area) => (
                  <button
                    key={area.key}
                    className="flex gap-2 items-center border border-slate-200 p-3"
                    onClick={() => handleDeliveryAreaChange(area)}
                  >
                    <CustomRadio
                      isChecked={deliveryArea?.key === area.key}
                      icon={area.icon}
                      label={area.title}
                      // onClick={() => setDeliveryArea(area)}
                    />

                    <p
                      className={cn(
                        `font-semibold`,
                        !deliveryCharge && deliveryArea && "line-through",
                      )}
                    >
                      {siteConfig.currency.sign}
                      {area.charges}
                    </p>
                  </button>
                ))}
              </div>
              {!deliveryArea && (
                <p id="deliveryAreaError" className="hidden errorMsg">
                  You must select delivery area
                </p>
              )}
            </div>
          )}

          {/* Cart Items  */}
          <div className="lg:order-1">
            <div className="border-b border-slate-200 text-left p-3 lg:p-5">
              <h3 className="text-xl">
                {cart.length}{" "}
                {translations["item-in-your-bag"] || "item in your bag"}
              </h3>
            </div>
            <div className="border-b border-slate-200 p-3 lg:p-5">
              <div className="">
                {cartItems.map((item, index) =>
                  index == 2 && !orderCollapsed ? (
                    <div key={index} className="relative">
                      <CartCard item={item} />
                      <div className="w-full h-full rounded absolute left-0 top-0 flex-center backdrop-blur-sm">
                        <button
                          className="text-btn mt-20 font-bold"
                          onClick={() => setOrderCollapsed(true)}
                        >
                          <FiPlus />
                          {cart.length - 2}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <CartCard key={index} item={item} />
                  ),
                )}
              </div>
            </div>
          </div>

          {/* Order Value Offers — shows only when discount tiers exist */}
          {sortedOrderValueDiscounts.length > 0 && (
            <div className="lg:order-3 bg-white border border-slate-100 rounded-xl shadow-sm p-4 lg:p-5 mx-3 lg:mx-9 mt-3">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5.586a1 1 0 01.707.293l6.414 6.414a1 1 0 010 1.414l-7.586 7.586a1 1 0 01-1.414 0L4.293 12.293A1 1 0 014 11.586V6a3 3 0 013-3z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">
                    {translations["order-value-offers"] || "Order Value Offers"}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {translations["spend-more-save-more"] || "Spend more, save more"}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {sortedOrderValueDiscounts.map((tier) => {
                  const minValue = parseFloat(String(tier.min_order_value)) || 0;
                  const tierProducts = Array.isArray(tier.products) ? tier.products : [];
                  // a tier limited to some products only counts those products
                  const eligibleTotal = getOrderValueDiscountEligibleTotal(tier, cart);
                  const isUnlocked = eligibleTotal > 0 && eligibleTotal >= minValue;
                  const remaining = Math.max(minValue - eligibleTotal, 0);
                  const label =
                    tier.discount_type === "percentage"
                      ? `${tier.discount_value}% ${translations["off"] || "OFF"}`
                      : `${siteConfig.currency.shortForm}${tier.discount_value} ${translations["off"] || "OFF"}`;

                  return (
                    <div
                      key={tier.id}
                      className={cn(
                        "flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors",
                        isUnlocked
                          ? "border-green-200 bg-green-50"
                          : "border-slate-200 bg-slate-50",
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0",
                            isUnlocked ? "bg-green-500" : "bg-slate-300",
                          )}
                        >
                          {isUnlocked ? (
                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <span className="text-[10px] text-white font-bold">%</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "text-sm font-semibold truncate",
                              isUnlocked ? "text-green-700" : "text-slate-700",
                            )}
                          >
                            {label}
                          </p>
                          <p className="text-xs text-slate-400">
                            {translations["on-order-above"] || "On order above"}{" "}
                            {siteConfig.currency.shortForm}
                            {minValue}
                          </p>
                          {tierProducts.length > 0 && (
                            <p className="text-xs text-slate-500 mt-0.5">
                              {translations["only-on"] || "Only on"}{" "}
                              {tierProducts.map((product, index) => (
                                <React.Fragment key={product.id}>
                                  {index > 0 && ", "}
                                  <Link
                                    href={`/products/${product.slug}`}
                                    className="font-medium text-slate-700 hover:underline"
                                  >
                                    {product.product_name}
                                  </Link>
                                </React.Fragment>
                              ))}
                            </p>
                          )}
                        </div>
                      </div>

                      {isUnlocked ? (
                        <span className="text-xs font-semibold text-green-600 whitespace-nowrap flex-shrink-0">
                          {translations["applied"] || "Applied"}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-500 whitespace-nowrap flex-shrink-0">
                          +{siteConfig.currency.shortForm}
                          {remaining.toFixed(0)} {translations["to-unlock"] || "to unlock"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Summery  */}
          <div className="lg:order-3 text-slate-700 px-3 lg:px-9 py-4 bg-white my-3">
            <div className="flex-between my-2">
              <p>{translations["total"] || "Total"}</p>
              <p>
                {siteConfig.currency.shortForm}
                {total}
              </p>
            </div>
            <div className="flex-between my-2">
              <p>{translations["discount-amount"] || "Discount Amount"}</p>
              <p className="">
                -{siteConfig.currency.shortForm}
                {discountedPrice}
              </p>
            </div>
            <div className="flex-between my-2">
              <p>{translations["coupon-discount"] || "Coupon Discount"}</p>
              {discountCoupon ? (
                <span className="text-primary">{discountCoupon.code}</span>
              ) : (
                <button
                  className="text-btn underline"
                  onClick={() => setShowModal(true)}
                >
                  <AiOutlinePlus size={24} />
                </button>
              )}
            </div>
            {orderValueDiscount > 0 && (
              <div className="flex-between my-2">
                <p>
                  {translations["order-value-discount"] ||
                    "Order Value Discount"}
                </p>
                <p className="text-green-600">
                  -{siteConfig.currency.shortForm}
                  {orderValueDiscount}
                </p>
              </div>
            )}
            <div className="border-b border-slate-300 my-2"></div>
            <div className="flex-between my-2">
              <p>
                {translations["total-with-discount"] || "Total with discount"}
              </p>
              <p>
                {siteConfig.currency.shortForm}
                {totalWithDiscount}
              </p>
            </div>
            {deliveryArea && (
              <div className="flex-between my-2">
                <p>
                  {translations["delivery-charge"] || "Delivery Charge"}{" "}
                  {!deliveryCharge && (
                    <span className="bg-green-100 px-2 text-green-500">
                      Free
                    </span>
                  )}
                </p>
                <p>
                  {siteConfig.currency.shortForm}
                  {deliveryCharge}
                </p>
              </div>
            )}
            <div className="border-b border-slate-900 my-2"></div>
            <div className="flex-between my-2 font-bold">
              <p>{translations["grand-total"] || "Grand Total"}</p>
              <p>
                {siteConfig.currency.shortForm}
                {grandTotal}
              </p>
            </div>
            {affiliateBalance ? (
              <div className="border border-slate-200 rounded-xl p-4 mb-3 bg-gradient-to-br from-slate-50 to-white mt-5">
                {/* Header row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: `${settings?.colors?.primary || "#222"}1A`,
                        color: settings?.colors?.primary || "#222",
                      }}
                    >
                      <HiOutlineBanknotes size={20} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">
                        Affiliate Balance
                      </p>
                      <p className="font-bold text-slate-900">
                        {siteConfig.currency.shortForm}
                        {affiliateBalance.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Toggle switch */}
                  <button
                    type="button"
                    onClick={() => {
                      if (payWithAffiliate > 0) {
                        setPayWithAffiliate(0);
                      } else {
                        setPayWithAffiliate(
                          maxAffiliateUsable,
                        );
                      }
                    }}
                    className="relative w-12 h-7 rounded-full transition-colors shrink-0 shadow-inner"
                    style={{
                      backgroundColor:
                        payWithAffiliate > 0
                          ? settings?.colors?.primary || "#222"
                          : "#CBD5E1",
                    }}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-6 w-6 bg-white rounded-full shadow transition-transform duration-200 ${
                        payWithAffiliate > 0 ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Expanded control area, only when toggled on */}
                {payWithAffiliate > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">
                        Using from balance
                      </span>
                      <span className="font-semibold text-slate-900">
                        {siteConfig.currency.shortForm}
                        {payWithAffiliate.toLocaleString()}
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={maxAffiliateUsable}
                      step={1}
                      value={payWithAffiliate}
                      onChange={(e) =>
                        setPayWithAffiliate(Number(e.target.value))
                      }
                      className="w-full accent-current"
                      style={{ color: settings?.colors?.primary || "#222" }}
                    />

                    {/* Quick select chips */}
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {[25, 50, 75, 100].map((pct) => {
                        const chipValue = Math.floor(
                          (maxAffiliateUsable * pct) / 100,
                        );
                        const isActive = payWithAffiliate === chipValue;
                        return (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setPayWithAffiliate(chipValue)}
                            className="px-3 py-1 text-xs rounded-full border transition"
                            style={
                              isActive
                                ? {
                                    backgroundColor:
                                      settings?.colors?.primary || "#222",
                                    borderColor:
                                      settings?.colors?.primary || "#222",
                                    color:
                                      settings?.colors?.primary_text || "#fff",
                                  }
                                : {
                                    borderColor: "#CBD5E1",
                                    color: "#475569",
                                  }
                            }
                          >
                            {pct === 100 ? "Max" : `${pct}%`}
                          </button>
                        );
                      })}
                    </div>

                    {/* Live summary */}
                    <div className="flex items-center justify-between mt-4 bg-white rounded-lg border border-slate-200 px-3 py-2">
                      <span className="text-sm text-slate-500">
                        You&apos;ll pay
                      </span>
                      <span
                        className="text-lg font-bold"
                        style={{ color: settings?.colors?.primary }}
                      >
                        {siteConfig.currency.shortForm}
                        {grandTotalWithAffiliate.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
        <div id="checkout-right">
          {/* Shipping Address Area for web*/}
          {!isMobile && (
            <ShippingForm
              handleSubmit={handleSubmit}
              errors={errors}
              register={register}
              isLoading={isLoading}
              handleCheckoutSubmit={handleCheckoutSubmit}
              user={user}
              translations={translations}
            />
          )}
          {/* Payment Area  */}
          <div>
            {/* Payment Options Area */}
            {deliveryArea ? (
              <div className="form-control">
                <h4 className="text-slate-700 font-bold">
                  {translations["payment-options"] || "Payment Options"}
                </h4>
                <div className="flex flex-col gap-3 pt-3">
                  {paymentOptions.map((payOption) => (
                    <button
                      key={payOption.key}
                      type="button"
                      className="flex gap-2 items-center border border-slate-200 p-3"
                      onClick={() => setSelectedPaymentOption(payOption.key)}
                    >
                      <CustomRadio
                        isChecked={payOption.key === selectedPaymentOption}
                        label={payOption.title}
                        // onClick={() => setDeliveryArea(pt)}
                      />
                      <p>
                        {siteConfig.currency.sign}
                        {payOption.value}
                      </p>
                    </button>
                  ))}
                </div>
                {!selectedPaymentOption && (
                  <p id="paymentOptionError" className="hidden errorMsg">
                    You must select a payment option
                  </p>
                )}
              </div>
            ) : null}
            {/* Payment Methods Area */}
            {(selectedPaymentOption === "delivery_charge_payment" ||
              selectedPaymentOption === "total_payment") && (
              <div className="form-control mt-4">
                <h4 className="text-slate-700 font-bold">
                  {translations["payment-method"] || "Payment Method"}
                </h4>
                <div className="flex flex-col gap-3 mt-3">
                  {Object.keys(paymentMethods).map((method, index) =>
                    paymentMethods[method].status === 1 &&
                    !(paymentMethods[method].key === "COD") ? (
                      <div
                        key={index}
                        onClick={() =>
                          setSelectedPayMethod(paymentMethods[method])
                        }
                        className="flex items-center justify-between border border-slate-200 p-3 cursor-pointer"
                      >
                        <CustomRadio
                          isChecked={
                            paymentMethods[method].title ===
                            selectedPayMethod?.title
                          }
                          label={paymentMethods[method].title}
                        />
                        <div className="">
                          <Image
                            src={paymentMethods[method].icon}
                            height={32}
                            width={150}
                            alt={paymentMethods[method].title || "icon"}
                            className="h-8 w-fit max-w-[150px]"
                          />
                        </div>
                      </div>
                    ) : null,
                  )}
                </div>
              </div>
            )}
          </div>
          {/* Order Now Button  */}
          <div className="form-control mt-7">
            {settings?.agreement_links?.length ? (
              <div className="grid grid-cols-[20px_1fr] items-start  mb-4">
                <div className="flex items-center h-5 w-5">
                  <input
                    id="shipping-2"
                    aria-describedby="shipping-2"
                    type="checkbox"
                    className="bg-gray-50 border-gray-300 focus:ring-3 focus:ring-blue-300 h-4 w-4 rounded"
                    checked={isTermChecked}
                    onChange={(e) => setIsTermChecked(e.target.checked)}
                  />
                </div>
                <div className="text-sm ml-3">
                  <label
                    htmlFor="shipping-2"
                    className="font-medium text-gray-900"
                  >
                    I have read and agree to the website
                    {settings.agreement_links.map((item, index) => (
                      <span key={index}>
                        <Link
                          href={item?.link}
                          target="_blank"
                          className="ml-1 text-blue-500 hover:underline"
                        >
                          {item?.link_type}
                        </Link>
                        {index < settings.agreement_links.length - 1 && ","}
                      </span>
                    ))}
                  </label>
                  <div className="text-gray-500">
                    <span className="font-normal text-xs">
                      {settings?.agreement_text ??
                        "Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our privacy policy."}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}

            <button
              disabled={isDisabled}
              // type="submit"
              onClick={() => handleSubmit(handleCheckoutSubmit)()}
              className="primary-btn w-full disabled:bg-slate-300 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isDisabled
                  ? "#cccccc"
                  : settings?.colors?.primary,
                color: settings?.colors?.primary_text,
                border: `1px solid ${settings?.colors?.primary_text}`,
                opacity: isDisabled ? 0.5 : 1,
              }}
            >
              {translations["order-now"] || "Order Now"}
            </button>
          </div>
        </div>
      </div>
      <CouponModal
        showModal={showModal}
        setShowModal={setShowModal}
        // total={total} //cart items total
      />
    </section>
  );
};

// export default RequireAuth(Checkout);

export default CheckoutCompo;
