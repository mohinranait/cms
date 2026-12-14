"use client";
import type { Dispatch, SetStateAction } from "react";
import type { ComboProduct, ProductDetails } from "@glossyglow/types/product.type";
import type { ComboSelection } from "@glossyglow/types/cart.type";
import type { Translations } from "@glossyglow/types/translation.type";
import { siteConfig } from "@glossyglow/config/site";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface ComboProductsProps {
  product: ProductDetails;
  comboSelections: Record<number, ComboSelection>;
  setComboSelections: Dispatch<SetStateAction<Record<number, ComboSelection>>>;
  translations: Translations;
}

// Items of a combo product, with a variant select for the ones that have variants
const ComboProducts = ({
  product,
  comboSelections,
  setComboSelections,
  translations,
}: ComboProductsProps) => {
  const handleComboVariantSelect = (comboItem: ComboProduct, barcodeId: string) => {
    setComboSelections((prev) => ({
      ...prev,
      [comboItem.id]: {
        included_product_id: comboItem.included_product_id,
        barcode_id: barcodeId ? Number(barcodeId) : null,
      },
    }));
  };

  const comboItems = product.combo_products || [];

  return (
    <div className="mt-5 mb-2 border border-slate-200 rounded-xl p-4">
      <h4 className="text-base lg:text-lg font-bold font-title text-slate-900 mb-3">
        {translations["combo-includes"] || "This Combo Includes"}{" "}
        <span className="text-sm font-normal text-slate-500">
          ({comboItems.length} {translations["items"] || "items"})
        </span>
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {comboItems.map((comboItem) => (
          <div key={comboItem.id}>
            <Link
              href={`/products/${comboItem?.product?.slug}`}
              className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 transition rounded-lg p-2"
            >
              <Image
                src={comboItem?.product?.image || "/assets/images/no-image.png"}
                alt={comboItem?.product?.product_name || "product"}
                height={56}
                width={56}
                className="h-14 w-14 rounded-md object-cover shrink-0 bg-white"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {comboItem?.product?.product_name}
                </p>
                <p className="text-xs text-slate-500">
                  {translations["qty"] || "Qty"}: {comboItem?.combo_qty}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {siteConfig.currency.sign} {comboItem?.price || 0}
                </span>
              </div>
            </Link>
            {comboItem?.available_barcodes?.length ? (
              <select
                className="mt-2 w-full border border-slate-200 rounded-lg px-2 py-1.5 text-sm"
                value={comboSelections[comboItem.id]?.barcode_id || ""}
                onChange={(e) => handleComboVariantSelect(comboItem, e.target.value)}
              >
                <option value="">
                  {translations["select-variant"] || "Select Variant"}
                </option>
                {comboItem.available_barcodes.map((comVariant) => (
                  <option key={comVariant.id} value={comVariant.id}>
                    {comVariant?.size && `Size: ${comVariant.size}`}
                    {comVariant?.color &&
                      `${comVariant?.size ? ", " : ""}Color: ${comVariant.color}`}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ComboProducts;
