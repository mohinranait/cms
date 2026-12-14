"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormMessage } from "@/components/forms/form-message";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { FieldGroup } from "@/components/ui/field";
import { initialFormState } from "@/lib/form-state";
import { loginAction } from "../server/actions";

export function LoginForm() {
  const [state, action] = useActionState(loginAction, initialFormState);

  return (
    <form action={action} noValidate>
      <FieldGroup>
        <FormMessage state={state} />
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
          autoComplete="current-password"
          errors={state.fieldErrors?.password}
          required
        />
        <SubmitButton className="w-full">Log in</SubmitButton>
        <p className="text-center text-sm text-muted-foreground">
          No account?{" "}
          <Link href="/register" className="text-foreground underline underline-offset-4">
            Create one
          </Link>
        </p>
      </FieldGroup>
    </form>
  );
}
