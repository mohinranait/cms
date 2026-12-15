"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import { resetPasswordAction } from "../server/actions";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, initialFormState);

  return (
    <form action={action} noValidate>
      <input type="hidden" name="token" value={token} />
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="password"
          type="password"
          label="New password"
          autoComplete="new-password"
          description="At least 8 characters"
          errors={state.fieldErrors?.password}
          required
        />
        <TextField
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          errors={state.fieldErrors?.confirmPassword}
          required
        />
        <SubmitButton className="w-full">Set new password</SubmitButton>
      </FieldGroup>
    </form>
  );
}
