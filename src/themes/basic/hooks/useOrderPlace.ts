import { toast } from "react-toastify";

import getToken from "@basic/utils/token";
import { useAppDispatch, useAppSelector } from "@basic/store/hooks";
import { useRouter } from "next/navigation";
import { clearCart, clearDiscountInfo } from "@basic/store/slices/cartSlice";
import { setGlobalLoader } from "@basic/store/slices/commonSlice";
import { usePlaceAnOrderMutation } from "@basic/store/api/orderAPI";
import { getPaymentUriByTitle } from "@basic/lib/order-pay";
import type { ApiError, NewOrder, PaymentGatewayResponse } from "@basic/types";
// import * as pixel from "@basic/lib/fpixel";

const useOrderPlace = () => {
	const [placeAnOrder] = usePlaceAnOrderMutation();
	const { settings } = useAppSelector((state) => state.common);
	const { cart } = useAppSelector((state) => state.cart);

	const isGuestCheckout = !!settings?.guest_checkout;
	const dispatch = useAppDispatch();
	const router = useRouter();

	const handleOrderPlace = async (newOrder: NewOrder) => {
		// console.log(newOrder);
		// if (newOrder.payment_method?.key !== "COD" && isGuestCheckout) {
		// 	toast.error("Guest Payment Option is not available yet");
		// 	return;
		// }

		dispatch(setGlobalLoader(true));
		if (newOrder.paymentOption !== "no_payment") {
			newOrder.payment_type = "Online"; //forcing to use payment type Online
			let paymentUri = getPaymentUriByTitle(newOrder.payment_method?.title);
			let isDeliveryChargePayment =
				newOrder?.paymentOption === "delivery_charge_payment" &&
				newOrder?.delivery_charge
					? true
					: false;
			delete newOrder.payment_method;
			delete newOrder.paymentOption;
			// console.log(newOrder);
			// console.log(isDeliveryChargePayment);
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
				const data: PaymentGatewayResponse = await res.json();
				dispatch(setGlobalLoader(false));
				// console.log(data);
				if (data?.GatewayPageURL) {
					//for fb pixel purchase event
					// pixel.event(
					// 	"Purchase",
					// 	pixel.getInitiateCheckoutPixelData(cart, newOrder.subtotal)
					// );

					toast.success("Online payment is processing please wait");
					dispatch(clearDiscountInfo(undefined));
					dispatch(clearCart());
					window.location.replace(data.GatewayPageURL);
				} else {
					toast.error(data.message ||"Something went wrong");
				}
			} catch (error) {
				dispatch(setGlobalLoader(false));
				console.log(error, "hei hei")
				toast.error((error as ApiError).data.message || "Something went wrong...", error);
			}
		} else {
			newOrder.payment_type = "COD"; //forcing to use payment type COD
			delete newOrder.payment_method;
			placeAnOrder({ newOrder, isGuestCheckout })
				.unwrap()
				.then((response) => {
					// Handle the successful response if necessary
					// console.log(response);

					//for fb pixel purchase event
					// pixel.event(
					// 	"Purchase",
					// 	pixel.getInitiateCheckoutPixelData(cart, newOrder.subtotal)
					// );

					dispatch(clearDiscountInfo(undefined));
					dispatch(setGlobalLoader(false));
					toast.success("Order successful");
					const { sale } = response || {};
					dispatch(clearCart());
					router.push(`checkout/success/${sale?.id}`);
				})
				.catch((error: ApiError) => {
					// Handle the error if necessary
					dispatch(setGlobalLoader(false));
					toast.error(error.data.message || "Failed to place an order, something went wrong, please try again");
				});
		}
	};
	return {
		handleOrderPlace,
	};
};

export default useOrderPlace;
