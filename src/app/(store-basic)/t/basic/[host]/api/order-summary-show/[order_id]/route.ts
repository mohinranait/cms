import { getStorefront } from "@/themes/shared/store-config";
import { NextResponse } from "next/server";

import type { OrderDetails, OrderSummary, RouteContext } from "@basic/types";

export async function GET(
  request: Request,
  { params }: RouteContext<{ order_id: string }>,
) {
	const store = await getStorefront();
  const { order_id } = await params;

  try {
    // getting order detail using id
    const res = await fetch(`${store.ams.baseUrl}/sale/details/${order_id}`, {
      headers: {
        // AmsPublickey: store.ams.publicKey, //will be removed
        AmsPrivateKey: store.ams.privateKey ?? "",
      },
      cache: "no-store", //this is important
    });
    const order: OrderDetails & { status?: boolean } = await res.json();
    // console.log(order);

    if (order?.status === false || res.status !== 200) {
      // console.log(order, "Could not found the order");
      // The old arguments were ignored: NextResponse.error() always sends a network error
      return NextResponse.error();
    }

    const { sale } = order || {};

    //creating order summary
    const orderSummary: OrderSummary = {
      id: sale?.id,
      invoice_no: sale?.invoice_no,
      status: sale?.status,
      sub_total: sale?.sub_total,
      total_amount: sale?.total_amount,
      due_amount: sale?.due_amount,
      paid_amount: sale?.paid_amount,
      ordered_items: order?.saleProducts,
      shipping: {
        delivery_charge: sale?.shipping?.delivery_charge,
      },
      customer: sale?.customer,
      sale_date: sale?.sale_date,
      invoice_url: sale?.invoice_url,
    };

    return NextResponse.json(orderSummary, { status: 200 });
  } catch (error) {
    console.error("An error occurred:", error);
    // The old arguments were ignored: NextResponse.error() always sends a network error
    return NextResponse.error();
  }
}
