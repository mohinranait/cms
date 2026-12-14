"use client";

import type { Barcode, FreeProduct } from "@glossyglow/types/product.type";
import type { CartItem } from "@glossyglow/types/cart.type";
import Image from "next/image";
import { FiMinus, FiPlus } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import * as cartActions from "@glossyglow/store/slices/cartSlice";
import noImage from "@public/assets/images/no-image.png";
import { Link } from "@/themes/shared/navigation";
import { AiOutlineClose } from "react-icons/ai";
import { siteConfig } from "@glossyglow/config/site";
import { getAppropriatePhoto } from "@glossyglow/lib/cart";
import { BsChevronDown } from "react-icons/bs";
import { getDiscountPercent } from "@glossyglow/utils/percent";
import { getCartItemPrice } from "@glossyglow/lib/checkout";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

const CartCard = ({ item }: { item: CartItem }) => {
	const {
		slug,
		brand,
		product_name,
		quantity,
		// barcodes,
		barcodeId,
		selectedBarCode,
		availableSizes,
		comboSelections,
		// wholesale_price,
		// minimum_wholesale_quantity,
	} = item;
	
	const { settings } = useAppSelector((state) => state.common);
	const dispatch = useAppDispatch();
	const promotions = usePromotionFlags();
	// free gift lines are ৳0 and their quantity/variant is fixed by the promotion
	const isFreeGift = Boolean(item.is_free_gift);
	// price break may lower the unit price below the variant price
	const unitPrice = getCartItemPrice(item);
	const basePrice =
		Number(item.basePrice) || Number(selectedBarCode?.selling_price) || 0;

	return (
		<div className="relative cart-card p-4 bg-white border-b border-slate-200 mb-3">
			<button
				className="absolute right-4 top-4 bg-transparent text-primary"
				onClick={() => dispatch(cartActions.removeFromCart(barcodeId))}
			>
				<AiOutlineClose size={20} />
			</button>
			<div className="flex gap-2">
				<Image
					src={getAppropriatePhoto(item, selectedBarCode?.color) || noImage}
					alt="product"
					height={80}
					width={80}
					className="h-20 w-20"
				/>
				<div className="flex flex-col justify-between">
					<h5 className="text-primary">{brand?.brand_name || "No Brand"}</h5>
					<h2>
						<Link
							href={`/products/${slug}`}
							className="product-title text-base font-semibold text-slate-900 font-body overflow-text"
						>
							{product_name}
						</Link>
					</h2>
					<div className="flex gap-3 products-center items-center">
						{/* {minimum_wholesale_quantity &&
						quantity >= minimum_wholesale_quantity ? (
							<h3 className="">
								{siteConfig.currency.shortForm}
								{wholesale_price} -{" "}
								<span className="text-green-600">(wholesale)</span>
							</h3>
						) : ( */}
						{isFreeGift ? (
							<div className="flex items-center gap-1.5">
								<span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
									Free 🎁
								</span>
								{basePrice > 0 && (
									<del className="text-xs text-slate-400">
										{siteConfig.currency.sign} {basePrice}
									</del>
								)}
							</div>
						) : (
							<>
								<h3 className="text-xl">
									{siteConfig.currency.shortForm}
									{unitPrice}
								</h3>
								{unitPrice < basePrice ? (
									<>
										<del className="text-sm text-slate-300">
											{siteConfig.currency.sign} {basePrice}
										</del>
										<div className="rounded-md px-1 text-xs py-0.5 text-white bg-red-500">
											{getDiscountPercent(basePrice, unitPrice)}% OFF
										</div>
									</>
								) : null}
							</>
						)}
						{/* )} */}
					</div>
				</div>
			</div>
			<div className="flex products-center justify-between text-sm mt-4">
				<div className="flex products-center gap-3">
					{selectedBarCode?.color && (
						<p className="px-2 py-[1px] text-sm h-6 border border-slate-300 rounded-md">
							{selectedBarCode?.color}
						</p>
					)}

					{availableSizes?.length > 1 && !isFreeGift
						? selectedBarCode?.size && (
								<button
									className="px-2 py-[1px] text-sm h-6 border border-slate-300 rounded-md cursor-pointer"
									onClick={() => dispatch(cartActions.addToSizeChange(item))}
								>
									{selectedBarCode?.size}
									<BsChevronDown className="ml-1 text-slate-900" />
								</button>
						  )
						: selectedBarCode?.size && (
								<p className="px-2 py-[1px] text-sm h-6 border border-slate-300 rounded-md">
									{selectedBarCode?.size}
								</p>
						  )}
				</div>
				{!isFreeGift ? (
					<div className="flex items-center products-center gap-3 text-slate-900">
						<button
							disabled={quantity <= 1}
							className={`bg-transparent border ${
								quantity <= 1
									? "border-slate-300 cursor-not-allowed text-slate-300"
									: "border-primary"
							} rounded w-7 h-7`}
							onClick={() => dispatch(cartActions.removeQuantity(barcodeId))}
						>
							<FiMinus size={20} />
						</button>
						<div className="mx-1 font-bold">{quantity || 1}</div>
						<button
							className="bg-transparent border border-primary rounded w-7 h-7"
							onClick={() => dispatch(cartActions.addQuantity({barcodeId , settings}))}
						>
							<FiPlus size={20} />
						</button>
					</div>
				) : (
					<span className="text-xs text-slate-500 font-semibold self-center">
						Qty: {quantity || 1}
					</span>
				)}
			</div>
			{promotions.comboProduct && (item?.combo_products?.length as number) > 0 && (
				<div className="mt-3 pt-3 border-t border-dashed border-slate-200">
					<div className="space-y-2">
						{item.combo_products!.map((comboProduct) => {
							// find the selection made for this specific combo item
							const matchedSelection = comboSelections?.find(
								(selected) =>
									selected.included_product_id ===
									comboProduct.included_product_id
							);

							// resolve the actual barcode object (size/color) from that selection
							const selectedComboBarcode =
								comboProduct?.available_barcodes?.find(
									(barcode) => barcode.id === matchedSelection?.barcode_id
								);

							return (
								<div
									key={comboProduct.id}
									className="flex items-start gap-2 bg-green-50 p-2 rounded-md"
								>
									<Image
										src={comboProduct?.product?.image || noImage}
										alt={comboProduct?.product?.product_name || "product"}
										height={40}
										width={40}
										className="h-10 w-10 rounded border border-gray-200 object-cover shrink-0"
									/>
									<div className="flex-1">
										<p className="text-sm font-medium text-slate-800">
											{comboProduct?.product?.product_name}
										</p>
										<p className="text-xs text-slate-500">
											Qty: {comboProduct?.combo_qty}
										</p>

										{/* show the selected variant, if this combo item had variants */}
										{selectedComboBarcode && (
											<p className="text-[11px] text-green-600 mt-0.5">
												{selectedComboBarcode?.color &&
													`Color: ${selectedComboBarcode.color}`}
												{selectedComboBarcode?.color &&
													selectedComboBarcode?.size &&
													" / "}
												{selectedComboBarcode?.size &&
													`Size: ${selectedComboBarcode.size}`}
											</p>
										)}
									</div>
								</div>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
};

export default CartCard;
