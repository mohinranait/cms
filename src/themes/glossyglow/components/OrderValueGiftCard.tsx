"use client";
import Image from "next/image";
import React from "react";
import noImage from "@public/assets/images/no-image.png";
import { FiPlus } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import useCart from "@glossyglow/hooks/useCart";
import { toggleCart } from "@glossyglow/store/slices/cartSlice";
import type { CartProduct } from "@glossyglow/types/cart.type";

const OrderValueGiftCard = ({ prod }: { prod: CartProduct }) => {
    const dispatch = useAppDispatch();
    const { cart } = useAppSelector((state) => state.cart);
    const { settings } = useAppSelector((state) => state.common);
    const { handleAddToCart } = useCart();
    // a gift can be claimed once
    const alreadyExistsInCart = cart?.some((item) => item.is_free_gift &&
        item.promotion_type === "order_value_gift" &&
        String(item.id) === String(prod?.id));

    return (<div className="grid grid-cols-3  border p-3 rounded-md bg-white">
      <div>
        <Image src={prod?.image || noImage} width={80} height={80} alt={prod?.product_name || "Product image"} className="max-h-20 rounded object-fill"/>
      </div>
      <div className="col-span-2">
        <p className="text-xs">{prod?.product_name}</p>
        <p className="text-[10px] text-gray-800">Free</p>
        <div>
          <button disabled={alreadyExistsInCart} onClick={() => {
            // a gift with variants opens the variant picker, so the cart steps aside
            const isAdded = handleAddToCart(prod, null, true);
            if (!isAdded)
                dispatch(toggleCart());
        }} type="button" className="flex gap-1 items-center rounded-full py-1 px-2  text-[10px] disabled:cursor-not-allowed disabled:opacity-50  " style={{
            backgroundColor: settings?.colors?.primary,
            color: settings?.colors?.primary_text,
        }}>
            {" "}
            <FiPlus size={12} className="flex"/> Add
          </button>
        </div>
      </div>
    </div>);
};

export default OrderValueGiftCard;
