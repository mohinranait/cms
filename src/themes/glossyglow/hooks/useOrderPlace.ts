import { toast } from "react-toastify";
import type { ToastOptions } from "react-toastify";

import getToken from "@glossyglow/utils/token";
import { useAppDispatch, useAppSelector } from "@glossyglow/store/hooks";
import { useRouter } from "next/navigation";
import { clearCart, clearDiscountInfo, clearAffiliateReferralCode } from "@glossyglow/store/slices/cartSlice";
import { setGlobalLoader } from "@glossyglow/store/slices/commonSlice";
import { usePlaceAnOrderMutation } from "@glossyglow/store/api/orderAPI";
import { getPaymentUriByTitle } from "@glossyglow/lib/order-pay";
import type { ApiError } from "@glossyglow/types/api.type";
import type { NewOrder } from "@glossyglow/types/order.type";
// import * as pixel from "@glossyglow/lib/fpixel";

const useOrderPlace = () => {
	const [placeAnOrder] = usePlaceAnOrderMutation();
	const { settings } = useAppSelector((state) => state.common);
	const { cart } = useAppSelector((state) => state.cart);

	const isGuestCheckout = !!settings?.guest_checkout;
	const dispatch = useAppDispatch();
	const router = useRouter();

	const handleOrderPlace = async (newOrder: NewOrder) => {
		dispatch(setGlobalLoader(true));
		if (newOrder.paymentOption !== "no_payment") {
			newOrder.payment_type = "Online"; //forcing to use payment type Online
			const paymentUri = getPaymentUriByTitle(newOrder.payment_method?.title) as string;
			let isDeliveryChargePayment =
				newOrder?.paymentOption === "delivery_charge_payment" &&
				newOrder?.delivery_charge
					? true
					: false;
			delete newOrder.payment_method;
			delete newOrder.paymentOption;
			try {
				const res = await fetch(paymentUri, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						authorization: getToken(),
					},
					body: JSON.stringify({
						newOrder,
						isGuestCheckout,
						isDeliveryChargePayment,
					}),
				});
				const data = await res.json();
				dispatch(setGlobalLoader(false));
				if (data?.GatewayPageURL) {
					toast.success("Online payment is processing please wait");
					dispatch(clearDiscountInfo());
					dispatch(clearCart());
					dispatch(clearAffiliateReferralCode()); // ✅ NEW
					window.location.replace(data.GatewayPageURL);
				} else {
					toast.error(data.message ||"Something went wrong");
				}
			} catch (error: unknown) {
				dispatch(setGlobalLoader(false));
				console.log(error, "hei hei")
				toast.error(
					(error as { data: ApiError["data"] }).data?.message || "Something went wrong...",
					error as ToastOptions
				);
			}
		} else {
			newOrder.payment_type = "COD"; //forcing to use payment type COD
			delete newOrder.payment_method;
			placeAnOrder({ newOrder, isGuestCheckout })
				.unwrap()
				.then((response) => {
					dispatch(clearDiscountInfo());
					dispatch(setGlobalLoader(false));
					toast.success("Order successful");
					const { sale } = response || {};
					dispatch(clearCart());
					dispatch(clearAffiliateReferralCode()); // ✅ NEW
					router.push(`checkout/success/${sale?.id}`);
				})
				.catch((error) => {
					dispatch(setGlobalLoader(false));
					toast.error(error.data?.message || "Failed to place an order, something went wrong, please try again");
				});
		}
	};
	return {
		handleOrderPlace,
	};
};

export default useOrderPlace;