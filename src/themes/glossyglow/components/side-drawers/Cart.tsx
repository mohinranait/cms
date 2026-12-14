"use client";
import React from "react";
import CartCard from "../cards/CartCard";
import { siteConfig } from "@glossyglow/config/site";
import { getCartTotal } from "@glossyglow/lib/checkout";
import DrawerRight from "@glossyglow/components/elements/DrawerRight";
import { openBuyXGetYModal, toggleCart } from "@glossyglow/store/slices/cartSlice";
import { HiArrowLongRight } from "react-icons/hi2";
import { FiGift } from "react-icons/fi";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import useSelectURLQuery from "@glossyglow/hooks/useSelectURLQuery";
import { setLoginModalOpen } from "@glossyglow/store/slices/authSlice";
import { useRouter } from "next/navigation";
import OrderValueGift from "../OrderValueGift";
import { findQualifiedCampaign } from "@glossyglow/lib/promotion";
import usePromotionFlags from "@glossyglow/hooks/usePromotionFlags";

const Cart = () => {
	const { isCartOpen, cart, buyXGetYPromotions } = useAppSelector(
		(state) => state.cart
	);
	const { settings, translations } = useAppSelector((state) => state.common);
	// const { user } = useAppSelector((state) => state.auth);
	const { handleSelectChange } = useSelectURLQuery();
	const router = useRouter();
	// console.log(settings);
	const dispatch = useAppDispatch();
	const promotions = usePromotionFlags();

	// buy x get y campaign the cart qualifies for, claimed or not
	const eligibleCampaign = promotions.buyXGetY
		? findQualifiedCampaign(cart, buyXGetYPromotions)
		: null;

	const closeCart = () => {
		dispatch(toggleCart());
	};

	const handleCheckoutNavigate = () => {
			router.push("/checkout");
			closeCart();
		// if ( settings?.guest_checkout === 1) {
		// 	router.push("/checkout");
		// 	closeCart();
		// 	return;
		// }
		// closeCart();
		// dispatch(setLoginModalOpen(true));
		// handleSelectChange("redirect", "/checkout");
	};

	return (
		<DrawerRight
			title={`${translations["cart"] || "Cart"}: (${cart.length} ${
				translations["item"] || "item"
			})`}
			show={isCartOpen}
			setShow={closeCart}
		>
			<div className="flex h-[calc(100dvh-49px)] min-h-0 flex-col overflow-hidden">
				{(settings?.free_delivery_charges_limit as number) > 0 ? (
					<div
						className="shrink-0 p-4 shadow-sm"
						style={{
							backgroundColor: settings?.colors?.primary,
							color: settings?.colors?.primary_text,
						}}
					>
						Orders over {settings?.free_delivery_charges_limit} taka
						{promotions.quantityFreeDelivery &&
						(settings?.free_delivery_charges_qty_limit as number) > 0
							? ` or ${settings?.free_delivery_charges_qty_limit}+ items`
							: ""}{" "}
						free delivery charge!
					</div>
				) : null}

				{/* Cart items: only this part scrolls */}
				<div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 lg:p-8">
					{eligibleCampaign && (
						<div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-2 shadow-sm mb-3">
							<div className="flex items-center gap-2.5">
								<div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
									<FiGift size={16} />
								</div>
								<div>
									<p className="text-xs font-bold text-slate-800">
										{eligibleCampaign.isFullyClaimed
											? `Free Gifts Claimed (${eligibleCampaign.currentFreeInCart}/${eligibleCampaign.totalTargetFree}) 🎁`
											: "You Unlocked Free Gifts! 🎁"}
									</p>
									<p className="text-[11px] text-emerald-700 line-clamp-1">
										{eligibleCampaign.campaign.name}
									</p>
								</div>
							</div>
							<button
								type="button"
								onClick={() =>
									dispatch(openBuyXGetYModal(eligibleCampaign.campaign))
								}
								className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 transition-colors shadow-sm"
							>
								{eligibleCampaign.isFullyClaimed ? "Change" : "Claim Now"}
							</button>
						</div>
					)}
					{cart.map((item) => (
						<CartCard key={item.barcodeId} item={item} />
					))}
				</div>

				{/* Cart footer: does not scroll */}
				<div className="shrink-0 p-4 bg-slate-50 border-t border-slate-200">
					{promotions.orderValueGift && <OrderValueGift />}

					<div className="flex gap-12 justify-between items-center">
						<div className="text-center">
							<p className="">{translations["total"] || "Total"}:</p>
							<h3 className="text-slate-900 font-bold">
								{`${siteConfig.currency.shortForm}${getCartTotal(cart)}`}
							</h3>
						</div>
						<button
							onClick={handleCheckoutNavigate}
							className="py-3 px-3 md:px-6 w-full md:w-[276px] text-center active:scale-95 rounded-lg"
							style={{
								backgroundColor: settings?.colors?.primary,
								color: settings?.colors?.primary_text,
								border: `1px solid ${settings?.colors?.primary_text}`,
							}}
						>
							<span className="mr-2">
								{translations["checkout-now"] || "Checkout Now"}
							</span>
							<HiArrowLongRight size={20} />
						</button>
					</div>
				</div>
			</div>
		</DrawerRight>
	);
};

export default Cart;
