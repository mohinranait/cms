import { z } from "zod";

/** Result of a form Server Action, consumed with useActionState. */
export interface FormState {
  /** Form-level message */
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Submitted values, echoed back so inputs keep them after an error */
  values?: Record<string, string>;
}

export const initialFormState: FormState = {};

/** Plain string values of a FormData, for echoing back into the form. */
export function formValues(formData: FormData, omit: string[] = []) {
  const values: Record<string, string> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v === "string" && !omit.includes(k)) values[k] = v;
  }
  return values;
}

/** Turns a failed zod parse into a FormState. */
export function zodFormError(
  error: z.ZodError,
  formData: FormData,
  omit: string[] = [],
): FormState {
  return {
    fieldErrors: z.flattenError(error).fieldErrors as FormState["fieldErrors"],
    values: formValues(formData, omit),
  };
}
