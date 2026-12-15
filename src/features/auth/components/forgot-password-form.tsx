"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import { forgotPasswordAction } from "../server/actions";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialFormState);

  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state} />
        {!state.success && (
          <>
            <TextField
              name="email"
              type="email"
              label="Email"
              autoComplete="email"
              defaultValue={state.values?.email}
              errors={state.fieldErrors?.email}
              required
            />
            <SubmitButton className="w-full">Send reset link</SubmitButton>
          </>
        )}
        <p className="text-center text-sm text-muted-foreground">
          Remembered it?{" "}
          <Link href="/login" className="text-foreground underline underline-offset-4">
            Back to log in
          </Link>
        </p>
      </FieldGroup>
    </form>
  );
}
