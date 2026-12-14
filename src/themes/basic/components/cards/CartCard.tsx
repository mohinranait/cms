"use client";

import Image from "next/image";
import { FiMinus, FiPlus } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@basic/store/hooks";
import * as cartActions from "@basic/store/slices/cartSlice";
import noImage from "@public/assets/images/no-image.png";
import { Link } from "@/themes/shared/navigation";
import { AiOutlineClose } from "react-icons/ai";
import { siteConfig } from "@basic/config/site";
import { getAppropriatePhoto } from "@basic/lib/cart";
import { BsChevronDown } from "react-icons/bs";
import { getDiscountPercent } from "@basic/utils/percent";

import type { CartItem } from "@basic/types";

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
		// wholesale_price,
		// minimum_wholesale_quantity,
	} = item;
	
	const { settings } = useAppSelector((state) => state.common);
	const dispatch = useAppDispatch();

	return (
		<div className="relative cart-card p-4 bg-white border-b border-slate-200 mb-3">
			<button
				aria-label="Remove from cart"
				className="absolute right-4 top-4 bg-transparent text-primary"
				onClick={() => dispatch(cartActions.removeFromCart(barcodeId))}
			>
				<AiOutlineClose size={20} />
			</button>
			<div className="flex gap-2">
				<Image
					src={getAppropriatePhoto(item, selectedBarCode.color) || noImage}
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
						<>
							<h3 className="text-xl">
								{siteConfig.currency.shortForm}
								{selectedBarCode.discount_selling_price}
							</h3>
							{selectedBarCode.discount_selling_price <
							selectedBarCode.selling_price ? (
								<>
									<del className="text-sm text-slate-300">
										{siteConfig.currency.sign} {selectedBarCode.selling_price}
									</del>
									<div className="rounded-md px-1 text-xs py-0.5 text-white bg-red-500">
										{getDiscountPercent(
											selectedBarCode.selling_price,
											selectedBarCode.discount_selling_price
										)}
										% OFF
									</div>
								</>
							) : null}
						</>
						{/* )} */}
					</div>
				</div>
			</div>
			<div className="flex products-center justify-between text-sm mt-4">
				<div className="flex products-center gap-3">
					{selectedBarCode.color && (
						<p className="px-2 py-[1px] text-sm h-6 border border-slate-300 rounded-md">
							{selectedBarCode?.color}
						</p>
					)}

					{availableSizes?.length > 1
						? selectedBarCode.size && (
								<button
									className="px-2 py-[1px] text-sm h-6 border border-slate-300 rounded-md cursor-pointer"
									onClick={() => dispatch(cartActions.addToSizeChange(item))}
								>
									{selectedBarCode?.size}
									<BsChevronDown className="ml-1 text-slate-900" />
								</button>
						  )
						: selectedBarCode.size && (
								<p className="px-2 py-[1px] text-sm h-6 border border-slate-300 rounded-md">
									{selectedBarCode?.size}
								</p>
						  )}
				</div>
				<div className="flex items-center products-center gap-3 text-slate-900">
					<button
						aria-label="Decrease quantity"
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
						aria-label="Increase quantity"
						className="bg-transparent border border-primary rounded w-7 h-7"
						onClick={() => dispatch(cartActions.addQuantity({barcodeId , settings}))}
					>
						<FiPlus size={20} />
					</button>
				</div>
			</div>
		</div>
	);
};

export default CartCard;
