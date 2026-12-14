import { getStorefront } from "@/themes/shared/store-config";
import type { NextRequest } from "next/server";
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

  // const failUrl = new URL(`/checkout/fail/${orderId}`, request.url);
  return NextResponse.redirect(`${nextBaseUrl}/checkout/fail/${orderId}`, {
    status: 301,
  });
}
