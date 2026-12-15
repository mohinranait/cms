import type { FormState } from "@/lib/form-state";

/** Returned by owner-only Server Actions when a staff member calls them. */
export const OWNER_ONLY: FormState = { error: "Only the store owner can change this." };
