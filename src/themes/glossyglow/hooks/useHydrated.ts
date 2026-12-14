import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns `false` on the server and during hydration, `true` afterwards.
 * Use it for UI built from browser-only data (e.g. the cart from localStorage)
 * so the first browser render matches the server HTML.
 */
export default function useHydrated() {
	return useSyncExternalStore(
		subscribe,
		() => true,
		() => false
	);
}
