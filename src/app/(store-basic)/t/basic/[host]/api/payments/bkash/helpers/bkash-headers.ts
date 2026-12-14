import { getStorefront } from "@/themes/shared/store-config";
/**
 * The function `getAuthHeaders` returns an object with the necessary headers for authentication,
 * including the "Content-Type", "Accept", and "x-app-key" headers.
 * @returns The function `getAuthHeaders` is returning an object with the following properties:
 */
async function bkashConfig() {
	const bkash = (await getStorefront()).payments.bkash;
	if (!bkash) throw new Error("bKash is not configured for this store");
	return bkash;
}

export const getAuthHeaders = async () => {
	const bkash = await bkashConfig();
	return {
		"Content-Type": "application/json",
		Accept: "application/json",
		"x-app-key": bkash.appKey,
	};
};

/**
 * The function `getTokenHeaders` returns an object with headers for making a request to obtain a
 * token, including the username and password from environment variables.
 * @returns The function `getTokenHeaders` returns an object with the following properties:
 */
export { bkashConfig };

export const getTokenHeaders = async () => {
	const bkash = await bkashConfig();
	return {
		"Content-Type": "application/json",
		Accept: "application/json",
		username: bkash.username,
		password: bkash.password,
	};
};
