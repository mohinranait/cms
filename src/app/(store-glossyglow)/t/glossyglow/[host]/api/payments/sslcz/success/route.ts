import { getStorefront } from "@/themes/shared/store-config";
import type { NextRequest } from "next/server";
import { postData } from "@glossyglow/lib/post-data";
// import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export async function POST(request: NextRequest) {
	const store = await getStorefront();
	// This is to handle req from localhost on custom server
	const { origin: baseUrlFromRequest } = new URL(request.url);
    const nextBaseUrl = store.siteUrl;

const formData = await request.formData();
console.log({formData});
  const orderId = formData.get("value_a");

	// const successUrl = new URL(`/checkout/success/${orderId}`, request.url);
	return NextResponse.redirect(`${nextBaseUrl}/checkout/success/${orderId}`, {
		status: 301,
	});

	// redirect(`/checkout/success/${orderId}`);
	// return NextResponse.redirect(successUrl.href, {
	//   status: 301,
	// });
}
