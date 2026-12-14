import { getFilteredByKeyValue } from "@glossyglow/utils/filter-items";
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type {
	CartItem,
	CartProduct,
	ComboSelection,
	DiscountCoupon,
} from "@glossyglow/types/cart.type";
import type {
	Barcode,
	PriceBreakDiscount,
	Product,
} from "@glossyglow/types/product.type";
import type { BuyXGetYCampaign, BuyXGetYPick } from "@glossyglow/types/promotion.type";
import type { Settings } from "@glossyglow/types/settings.type";
import type { PromotionFlags } from "@glossyglow/config/promotions";
import { toast } from "react-toastify";
import { getPromotionFlags } from "@glossyglow/config/promotions";
import { getPromotionEligibleTotal } from "@glossyglow/lib/checkout";
import {
	findQualifiedCampaign,
	getCampaignTargetFreeQty,
	isBuyXGetYGift,
	isCampaignQualified,
} from "@glossyglow/lib/promotion";

// Helper function to load cart items from local storage
export const loadCartItemsFromLocalStorage = (): CartItem[] | null => {
	if (typeof window !== "undefined") {
		try {
			const cartItems = localStorage.getItem("cart_items");
			if (cartItems) {
				return JSON.parse(cartItems);
			}
		} catch (error) {
			console.error("Error loading cart items from local storage:", error);
		}
	}
	return null; // Return null if no cart items found or error occurred
};

// ✅ NEW: Helper to load a previously captured affiliate referral code
export const loadAffiliateReferralCodeFromLocalStorage = (): string | null => {
	if (typeof window !== "undefined") {
		try {
			return localStorage.getItem("affiliate_referral_code") || null;
		} catch (error) {
			console.error("Error loading affiliate referral code:", error);
		}
	}
	return null;
};

// Helper function to calculate price break discount
const calculatePriceBreakDiscount = (
	priceBreakDiscounts: PriceBreakDiscount[] | undefined,
	quantity: number
) => {
	if (!Array.isArray(priceBreakDiscounts) || priceBreakDiscounts.length === 0) {
		return 0;
	}

	// Sort by min_qty in descending order to check from highest quantity first
	const sortedDiscounts = [...priceBreakDiscounts].sort(
		(a, b) => parseFloat(String(b.min_qty)) - parseFloat(String(a.min_qty))
	);

	// Find the applicable discount
	for (const discount of sortedDiscounts) {
		const minQty = parseFloat(String(discount.min_qty));
		const maxQty = discount.max_qty ? parseFloat(String(discount.max_qty)) : Infinity;

		if (quantity >= minQty && quantity <= maxQty) {
			return {
				discountValue: parseFloat(String(discount.discount_value)),
				discountType: discount.discount_type, // 'fixed' or 'percentage'
			};
		}
	}

	return 0;
};

// Base (undiscounted) price of a variant, falling back to the product prices
const getBasePrice = (product: CartProduct, barcode: Barcode) =>
	parseFloat(String(barcode?.selling_price)) ||
	parseFloat(String(product?.old_price)) ||
	parseFloat(String(product?.new_price)) ||
	0;

// Helper function to calculate final price with discount
const calculateFinalPrice = (
	product: CartItem,
	quantity: number,
	isPriceBreakOn = true
) => {
	// free gifts are always free, whatever the quantity
	if (product.is_free_gift) {
		return 0;
	}
	// price break discounts are calculated on the base price, so discounts never stack
	const basePrice =
		Number(product.basePrice) || getBasePrice(product, product.selectedBarCode);

	// Check for price break discounts (only while the price break promotion is on)
	const priceBreakDiscount = isPriceBreakOn
		? calculatePriceBreakDiscount(product.price_break_discounts, quantity)
		: 0;
	let finalPrice =
		parseFloat(String(product.selectedBarCode?.discount_selling_price)) ||
		parseFloat(String(product.selectedBarCode?.selling_price)) ||
		parseFloat(String(product?.new_price)) ||
		0; // Default to selling price if no break discount applies

	if (priceBreakDiscount) {
		if (priceBreakDiscount.discountType === "fixed") {
			finalPrice = basePrice - priceBreakDiscount.discountValue;
		} else if (priceBreakDiscount.discountType === "percentage") {
			finalPrice = basePrice * (1 - priceBreakDiscount.discountValue / 100);
		}
	}

	// Ensure price doesn't go below 0
	return Math.max(0, finalPrice) || 0;
};

// A product handed to the cart from an order value gift promotion
const isOrderValueGiftProduct = (product: CartProduct) =>
	Number(product?.min_order_value) > 0 && Boolean(product?.promotion_id);

// Builds a new cart line; quantity and price are set by the caller
const createCartItem = (
	product: CartProduct,
	selectedBarCode: Barcode,
	barcodeId: number | string
): CartItem => {
	const newCartItem = { ...product } as CartItem; //creating new item for each variant
	newCartItem.barcodeId = barcodeId;
	newCartItem.selectedBarCode = selectedBarCode;
	//filtering available sizes for selected color
	newCartItem.availableSizes = getFilteredByKeyValue(
		product.barcodes || [],
		"color",
		selectedBarCode.color
	);
	newCartItem.quantity = 1;
	newCartItem.basePrice = getBasePrice(product, selectedBarCode);
	return newCartItem;
};

// A bundle line never goes above the stock of its variant (the line already in the cart counts too)
const capQuantityAtStock = (item: CartItem, settings: Settings | null | undefined) => {
	const stockQty = Number(item.selectedBarCode?.stock_qty);
	if (
		settings?.allow_stock_out_product_add_to_cart === 0 &&
		stockQty > 0 &&
		item.quantity > stockQty
	) {
		item.quantity = stockQty;
		toast.info(`Only ${stockQty} available in stock for this variant`);
	}
};

// Cart key of a combo: the same combo with other variant choices is a separate line
const getComboCartKey = (
	barcodeId: number | string,
	comboSelections: ComboSelection[]
) => {
	const signature = [...comboSelections]
		.map((sel) => `${sel.included_product_id}:${sel.barcode_id ?? ""}`)
		.sort()
		.join("|");
	return `combo_${barcodeId}_${signature}`;
};

// Gift for total shopping amount: drop gifts whose minimum order value is no longer reached
export const filterEligibleOrderValueGifts = (cart: CartItem[]) => {
	const remainingCart = cart.filter((item) => {
		if (!(item.is_free_gift && item.promotion_type === "order_value_gift")) {
			return true;
		}
		const minOrderValue = Number(item.min_order_value);
		// Keep only if the promotion's products (or the whole cart when none are listed) reach the minimum order value
		const eligibleTotal = getPromotionEligibleTotal(cart, item.eligible_products);
		return eligibleTotal > 0 && minOrderValue <= eligibleTotal;
	});

	if (remainingCart.length < cart.length && typeof window !== "undefined") {
		toast.info("Minimum order value not reached. Free gift removed from cart.");
	}
	return remainingCart;
};

// Filter out buy_x_get_y free gifts from cart if requirements are no longer met
export const filterEligibleBuyXGetYGifts = (
	cart: CartItem[],
	promotions: BuyXGetYCampaign[] = []
) => {
	// promotions not loaded yet: nothing to check against
	if (!Array.isArray(promotions) || promotions.length === 0) {
		return cart;
	}
	if (!cart.some(isBuyXGetYGift)) return cart;

	const eligiblePromoIds = new Set(
		promotions
			.filter((campaign) => isCampaignQualified(cart, campaign))
			.map((campaign) => String(campaign.id))
	);

	const remainingCart = cart.filter(
		(item) => !isBuyXGetYGift(item) || eligiblePromoIds.has(String(item.promotion_id))
	);

	if (remainingCart.length < cart.length && typeof window !== "undefined") {
		toast.info("Offer requirement not met. Free gift removed from cart.");
	}
	return remainingCart;
};

// Check if any campaign is eligible and automatically open the modal
const checkAndOpenEligibleBuyXGetY = (state: CartState) => {
	if (!state.promotionFlags.buyXGetY) return;
	const qualified = findQualifiedCampaign(state.cart, state.buyXGetYPromotions, {
		unclaimedOnly: true,
	});
	if (qualified) {
		state.isBuyXGetYModalOpen = true;
		state.activeBuyXGetYCampaign = qualified.campaign;
		state.isCartOpen = false;
	}
};

// After items are removed or decreased, drop the gifts that are no longer earned
const removeIneligibleGifts = (state: CartState) => {
	state.cart = filterEligibleOrderValueGifts(state.cart);
	state.cart = filterEligibleBuyXGetYGifts(state.cart, state.buyXGetYPromotions);
};

/**
 * Whether the free gifts picked for a promotion may go to the cart: the cart
 * qualifies and the gifts stay within the promotion's quota. A promotion that
 * is not loaded yet is checked by filterEligibleBuyXGetYGifts once it loads.
 */
const canClaimBuyXGetYGifts = (
	state: CartState,
	promotionId: number,
	freeItems: BuyXGetYPick[] = []
) => {
	const campaign = state.buyXGetYPromotions.find(
		(item) => String(item.id) === String(promotionId)
	);
	if (!campaign) return true;

	if (!isCampaignQualified(state.cart, campaign)) {
		toast.error("Add the required products first to claim the free gifts");
		return false;
	}
	const pickedQty = freeItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
	if (pickedQty > getCampaignTargetFreeQty(campaign)) {
		toast.error("You picked more free gifts than this offer gives");
		return false;
	}
	return true;
};

// Adds free gift lines of a buy_x_get_y promotion, replacing the ones it already has
const replaceBuyXGetYGifts = (
	state: CartState,
	freeItems: BuyXGetYPick[] = [],
	promotionId: number,
	promotionName: string
) => {
	state.cart = state.cart.filter(
		(item) =>
			!(isBuyXGetYGift(item) && String(item.promotion_id) === String(promotionId))
	);

	freeItems.forEach(({ product, selectedBarCode, quantity }) => {
		const barcodeKey = `free_${promotionId}_${selectedBarCode.id}`;
		const newCartItem = createCartItem(product, selectedBarCode, barcodeKey);
		newCartItem.quantity = quantity || 1;
		newCartItem.promotion_type = "buy_x_get_y";
		newCartItem.promotion_id = promotionId;
		newCartItem.promotion_name = promotionName;
		newCartItem.is_free_gift = true;
		newCartItem.basePrice =
			parseFloat(
				String(selectedBarCode.selling_price || selectedBarCode.discount_selling_price)
			) || 0;
		newCartItem.finalPrice = 0;
		state.cart.push(newCartItem);
	});
};

export interface CartState {
	isCartOpen: boolean;
	selectedProduct: CartProduct | null;
	sizeChangeProduct: CartItem | null;
	cart: CartItem[];
	discountCoupon: DiscountCoupon | null;
	/** referral code of the affiliate whose link brought the customer */
	affiliateReferralCode: string | null;
	buyXGetYPromotions: BuyXGetYCampaign[];
	isBuyXGetYModalOpen: boolean;
	activeBuyXGetYCampaign: BuyXGetYCampaign | null;
	/** promotion features on for this business; kept in sync by PromotionSync */
	promotionFlags: PromotionFlags;
	/** True once the saved cart was loaded from localStorage (after the first render) */
	isCartHydrated: boolean;
}

const initialState: CartState = {
	isCartOpen: false,
	selectedProduct: null,
	sizeChangeProduct: null,
	// Filled from localStorage after the first render (hydrateCart), so the
	// server HTML and the first browser render match.
	cart: [],
	discountCoupon: null,
	affiliateReferralCode: null,
	buyXGetYPromotions: [],
	isBuyXGetYModalOpen: false,
	activeBuyXGetYCampaign: null,
	// promotion features on for this business; kept in sync by PromotionSync
	promotionFlags: getPromotionFlags(),
	isCartHydrated: false,
};

const cartSlice = createSlice({
	name: "cart",
	initialState,
	reducers: {
		hydrateCart: (
			state,
			action: { payload: { cart: CartItem[] | null; affiliateReferralCode: string | null } }
		) => {
			state.cart = action.payload.cart || [];
			// A code captured from the URL (?ref=) during this page load wins.
			state.affiliateReferralCode = state.affiliateReferralCode ?? action.payload.affiliateReferralCode;
			state.isCartHydrated = true;
		},
		toggleCart: (state) => {
			state.isCartOpen = !state.isCartOpen;
		},
		// Opens the cart after adding a product, unless a buy x get y offer opened over it
		openCartAfterAdd: (state) => {
			if (state.isBuyXGetYModalOpen) return;
			state.isCartOpen = true;
		},
		addToSelected: (state, action: PayloadAction<CartProduct>) => {
			state.selectedProduct = action.payload;
		},
		removeFromSelected: (state) => {
			state.selectedProduct = null;
		},
		addToSizeChange: (state, action: PayloadAction<CartItem>) => {
			state.sizeChangeProduct = action.payload;
		},
		removeFromSizeChange: (state) => {
			state.sizeChangeProduct = null;
		},

		//Adding new item to the cart
		addToCart: (
			state,
			action: PayloadAction<{
				product: CartProduct;
				selectedBarCode: Barcode;
				settings: Settings | null;
				comboSelections?: ComboSelection[];
			}>
		) => {
			const { product, selectedBarCode, settings } = action.payload;
			// combo variant choices only matter while combo products are on
			const comboSelections = state.promotionFlags.comboProduct
				? action.payload.comboSelections || []
				: [];

			// Order value gift: one free line per gift, only while the order value is reached
			if (isOrderValueGiftProduct(product)) {
				if (!state.promotionFlags.orderValueGift) {
					toast.error("This offer is not available");
					return;
				}
				const alreadyAdded = state.cart.some(
					(item) =>
						item.is_free_gift &&
						item.promotion_type === "order_value_gift" &&
						String(item.promotion_id) === String(product.promotion_id) &&
						String(item.id) === String(product.id)
				);
				if (alreadyAdded) {
					toast.info("This gift is already in your cart");
					return;
				}

				const eligibleTotal = getPromotionEligibleTotal(
					state.cart,
					product.eligible_products
				);
				if (!(eligibleTotal > 0 && eligibleTotal >= Number(product.min_order_value))) {
					toast.error("Shop a little more to unlock this gift");
					return;
				}

				if (
					Number(selectedBarCode?.stock_qty) <= 0 &&
					settings?.allow_stock_out_product_add_to_cart === 0
				) {
					toast.error("This gift is out of stock");
					return;
				}

				const giftItem = createCartItem(
					product,
					selectedBarCode,
					`gift_${product.promotion_id}_${selectedBarCode.id}`
				);
				giftItem.quantity = Number(product.get_qty) || 1;
				giftItem.promotion_type = "order_value_gift";
				giftItem.promotion_id = product.promotion_id;
				giftItem.is_free_gift = true;
				giftItem.finalPrice = 0;
				state.cart.push(giftItem);
				toast.success("Free gift added");
				return;
			}

			const cartKey = comboSelections.length
				? getComboCartKey(selectedBarCode.id, comboSelections)
				: selectedBarCode.id;
			const index = state.cart.map((item) => item.barcodeId).indexOf(cartKey);

			if (index === -1) {
				const newCartItem = createCartItem(product, selectedBarCode, cartKey);
				newCartItem.comboSelections = comboSelections;
				newCartItem.finalPrice = calculateFinalPrice(
					newCartItem,
					newCartItem.quantity,
					state.promotionFlags.priceBreak
				);
				state.cart.push(newCartItem);
				toast.success("Product added");
				checkAndOpenEligibleBuyXGetY(state);
			} else {
				const existingProduct = state.cart[index];

				//checking available stock
				if (
					existingProduct.quantity >= existingProduct?.selectedBarCode?.stock_qty &&
					settings?.allow_stock_out_product_add_to_cart === 0
				) {
					const { color, size } = existingProduct.selectedBarCode;
					let message =
						color || size ? `No more stock for ${color} ${size}` : "No more stock";
					toast.error(message);
					return;
				}

				//Incrementing quantity for existing items
				existingProduct.quantity++;
				// price break may change with the quantity
				existingProduct.finalPrice = calculateFinalPrice(
					existingProduct,
					existingProduct.quantity,
					state.promotionFlags.priceBreak
				);
				state.cart.splice(index, 1, existingProduct);
				toast.success("Product added");
				checkAndOpenEligibleBuyXGetY(state);
			}
		},

		// Increasing Item Quantity
		addQuantity: (
			state,
			action: PayloadAction<{ barcodeId: number | string; settings: Settings | null }>
		) => {
			const { barcodeId, settings } = action.payload;
			const index = state.cart.map((item) => item.barcodeId).indexOf(barcodeId);
			const item = state.cart[index];
			// quantity of a free gift is fixed by its promotion
			if (!item || item.is_free_gift) return;

			//checking available stock
			if (
				item.quantity >= item?.selectedBarCode?.stock_qty &&
				settings?.allow_stock_out_product_add_to_cart === 0
			) {
				toast.error("No more stock");
				return;
			}

			//Updating item
			item.quantity++;
			item.finalPrice = calculateFinalPrice(
				item,
				item.quantity,
				state.promotionFlags.priceBreak
			);
			state.cart.splice(index, 1, item);
			checkAndOpenEligibleBuyXGetY(state);
		},

		// Decreasing Item Quantity
		removeQuantity: (state, action: PayloadAction<number | string>) => {
			const barcodeId = action.payload;
			const index = state.cart.map((item) => item.barcodeId).indexOf(barcodeId);
			const item = state.cart[index];
			if (!item) return;

			//Updating item
			if (item.quantity > 1) {
				item.quantity--;
				item.finalPrice = calculateFinalPrice(
					item,
					item.quantity,
					state.promotionFlags.priceBreak
				);
				state.cart.splice(index, 1, item);
			} else {
				state.cart.splice(index, 1);
			}
			removeIneligibleGifts(state);
		},

		//Removing item from cart
		removeFromCart: (state, action: PayloadAction<number | string>) => {
			const barcodeId = action.payload;
			const index = state.cart.map((item) => item.barcodeId).indexOf(barcodeId);
			if (index === -1) return;
			state.cart.splice(index, 1);
			removeIneligibleGifts(state);
		},

		// Clear all items from cart
		clearCart: (state) => {
			state.cart = [];
		},

		// Add coupon discount
		addDiscountInfo: (state, action: PayloadAction<DiscountCoupon>) => {
			const discount = action.payload;
			state.discountCoupon = discount;
		},

		// Clear coupon discount
		clearDiscountInfo: (state, action: PayloadAction<DiscountCoupon | null | undefined>) => {
			state.discountCoupon = action.payload ?? null;
		},

		// ✅ NEW: Sets/overwrites the affiliate referral code (a fresh ?ref= always wins)
		setAffiliateReferralCode: (state, action: PayloadAction<string>) => {
			// a referral link means nothing while the affiliate program is off
			if (!state.promotionFlags.affiliate) return;
			state.affiliateReferralCode = action.payload;
		},

		// ✅ NEW: Clears the referral code (called right after an order is successfully placed)
		clearAffiliateReferralCode: (state) => {
			state.affiliateReferralCode = null;
		},

		// Recalculates every cart line price (e.g. after the price break promotion changes)
		recalculateCartPrices: (state) => {
			state.cart.forEach((item) => {
				item.finalPrice = calculateFinalPrice(
					item,
					item.quantity,
					state.promotionFlags.priceBreak
				);
			});
		},

		// Applies the promotion features of the business: drops gifts of turned off
		// promotions and reprices the cart (price break may have changed)
		setPromotionFlags: (state, action: PayloadAction<PromotionFlags>) => {
			const flags = action.payload;
			state.promotionFlags = flags;
			state.cart = state.cart.filter(
				(item) =>
					!(
						item.is_free_gift &&
						((item.promotion_type === "buy_x_get_y" && !flags.buyXGetY) ||
							(item.promotion_type === "order_value_gift" && !flags.orderValueGift))
					)
			);
			// a referral link means nothing while the affiliate program is off
			if (!flags.affiliate) {
				state.affiliateReferralCode = null;
			}
			if (!flags.buyXGetY) {
				state.buyXGetYPromotions = [];
				state.isBuyXGetYModalOpen = false;
				state.activeBuyXGetYCampaign = null;
			}
			state.cart.forEach((item) => {
				item.finalPrice = calculateFinalPrice(item, item.quantity, flags.priceBreak);
			});
		},

		setBuyXGetYPromotions: (state, action: PayloadAction<BuyXGetYCampaign[]>) => {
			if (!state.promotionFlags.buyXGetY) return;
			state.buyXGetYPromotions = action.payload || [];
			state.cart = filterEligibleBuyXGetYGifts(state.cart, state.buyXGetYPromotions);
			checkAndOpenEligibleBuyXGetY(state);
		},

		openBuyXGetYModal: (state, action: PayloadAction<BuyXGetYCampaign | null | undefined>) => {
			if (!state.promotionFlags.buyXGetY) return;
			state.isBuyXGetYModalOpen = true;
			state.activeBuyXGetYCampaign = action.payload || null;
		},

		closeBuyXGetYModal: (state) => {
			state.isBuyXGetYModalOpen = false;
			state.activeBuyXGetYCampaign = null;
		},

		cleanIneligibleBuyXGetYGifts: (state) => {
			state.cart = filterEligibleBuyXGetYGifts(state.cart, state.buyXGetYPromotions);
		},

		// Free gifts picked for a promotion the cart already qualifies for
		// payload: { freeItems: [{ product, selectedBarCode, quantity }], promotionId, promotionName }
		addFreeGiftsToCart: (
			state,
			action: PayloadAction<{
				freeItems: BuyXGetYPick[];
				promotionId: number;
				promotionName: string;
			}>
		) => {
			if (!state.promotionFlags.buyXGetY) return;
			const { freeItems, promotionId, promotionName } = action.payload;
			if (!canClaimBuyXGetYGifts(state, promotionId, freeItems)) return;
			// Remove any previous free gifts from this promotion to avoid duplicate accumulation
			replaceBuyXGetYGifts(state, freeItems, promotionId, promotionName);
			toast.success("Free gifts added to cart! 🎁");
		},

		// Paid products and free gifts of a buy_x_get_y campaign, added together
		// payload: { buyItems, freeItems, promotionId, promotionName, settings }
		addBuyXGetYBundle: (
			state,
			action: PayloadAction<{
				buyItems: BuyXGetYPick[];
				freeItems: BuyXGetYPick[];
				promotionId: number;
				promotionName: string;
				settings?: Settings | null;
			}>
		) => {
			if (!state.promotionFlags.buyXGetY) return;
			const { buyItems, freeItems, promotionId, promotionName, settings } =
				action.payload;

			// Add/update paid items
			buyItems?.forEach(({ product, selectedBarCode, quantity }) => {
				const barcodeKey = selectedBarCode.id;
				const index = state.cart.map((c) => c.barcodeId).indexOf(barcodeKey);
				if (index === -1) {
					const newCartItem = createCartItem(product, selectedBarCode, barcodeKey);
					newCartItem.quantity = quantity || 1;
					newCartItem.promotion_type = "buy_x_get_y";
					newCartItem.promotion_id = promotionId;
					newCartItem.promotion_name = promotionName;
					capQuantityAtStock(newCartItem, settings);
					newCartItem.finalPrice = calculateFinalPrice(
						newCartItem,
						newCartItem.quantity,
						state.promotionFlags.priceBreak
					);
					state.cart.push(newCartItem);
				} else {
					const existingProduct = state.cart[index];
					existingProduct.quantity += quantity || 1;
					capQuantityAtStock(existingProduct, settings);
					existingProduct.finalPrice = calculateFinalPrice(
						existingProduct,
						existingProduct.quantity,
						state.promotionFlags.priceBreak
					);
					state.cart.splice(index, 1, existingProduct);
				}
			});

			// Free items replace the gifts this promotion already had, so they never exceed its quota
			if (!canClaimBuyXGetYGifts(state, promotionId, freeItems)) return;
			replaceBuyXGetYGifts(state, freeItems, promotionId, promotionName);

			toast.success("Offer bundle added to cart! 🎉");
		},
	},
});

export const {
	hydrateCart,
	toggleCart,
	openCartAfterAdd,
	addToSelected,
	removeFromSelected,
	addToSizeChange,
	removeFromSizeChange,
	addToCart,
	addQuantity,
	removeQuantity,
	removeFromCart,
	clearCart,
	addDiscountInfo,
	clearDiscountInfo,
	setAffiliateReferralCode, // ✅ NEW
	clearAffiliateReferralCode, // ✅ NEW
	recalculateCartPrices,
	setPromotionFlags,
	setBuyXGetYPromotions,
	openBuyXGetYModal,
	closeBuyXGetYModal,
	cleanIneligibleBuyXGetYGifts,
	addFreeGiftsToCart,
	addBuyXGetYBundle,
} = cartSlice.actions;

export default cartSlice.reducer;
