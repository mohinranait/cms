"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import { registerAction } from "../server/actions";

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, initialFormState);

  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state} />
        <TextField
          name="name"
          label="Your name"
          autoComplete="name"
          defaultValue={state.values?.name}
          errors={state.fieldErrors?.name}
          required
        />
        <TextField
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          defaultValue={state.values?.email}
          errors={state.fieldErrors?.email}
          required
        />
        <TextField
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          description="At least 8 characters"
          errors={state.fieldErrors?.password}
          required
        />
        <SubmitButton className="w-full">Create account</SubmitButton>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-foreground underline underline-offset-4">
            Log in
          </Link>
        </p>
      </FieldGroup>
    </form>
  );
}
